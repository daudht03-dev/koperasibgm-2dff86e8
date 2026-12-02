import { useEffect, useMemo, useState } from "react";
import { Tables } from "@/integrations/supabase/types";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, Download, Search, ClipboardCheck, Plus, Pencil } from "lucide-react";

type Farmer = Tables<"petani">;
type Land = Tables<"lahan">;
type Photo = { petani_id: string | null; lahan_id: string | null; tipe: string };

async function fetchAll<T>(table: "petani" | "lahan" | "foto_lahan", cols: string): Promise<T[]> {
  const out: T[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await supabase.from(table).select(cols).order("id").range(from, from + size - 1);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < size) break;
  }
  return out;
}

type Check = { label: string; ok: boolean };
type Row = { farmer: Farmer; lands: { land: Land; hasPhoto: boolean; hasCoord: boolean }[]; checks: Check[]; missing: string[]; score: number };

type AFLCompletenessReportProps = {
  preview?: boolean;
  refreshToken?: number;
  onAddFarmer?: () => void;
  onEditFarmer?: (farmer: Farmer) => void;
  onAddLand?: (farmerId?: string) => void;
  onEditLand?: (land: Land) => void;
};

export function AFLCompletenessReport({
  preview = false,
  refreshToken = 0,
  onAddFarmer,
  onEditFarmer,
  onAddLand,
  onEditLand,
}: AFLCompletenessReportProps) {
  const [refresh, setRefresh] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "complete" | "incomplete">("all");

  // Auto-refresh when photos, farmers, lands or the AFL master change, and when the tab regains focus
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const bump = () => { clearTimeout(t); t = setTimeout(() => setRefresh((n) => n + 1), 800); };
    const ch = supabase.channel(`afl-report-${preview ? "p" : "c"}`);
    (["foto_lahan", "petani", "lahan", "afl_master"] as const).forEach((table) =>
      ch.on("postgres_changes", { event: "*", schema: "public", table }, bump));
    ch.subscribe();
    const onVis = () => { if (document.visibilityState === "visible") bump(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", bump);
    return () => {
      clearTimeout(t);
      supabase.removeChannel(ch);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", bump);
    };
  }, [preview]);

  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  useEffect(() => {
    supabase.from("afl_master").select("synced_at").order("synced_at", { ascending: false }).limit(1)
      .then(({ data }) => setSyncedAt(data?.[0]?.synced_at ?? null));
  }, [refresh]);

  useEffect(() => {
    (async () => {
      try {
        setLoading((prev) => prev && rows.length === 0); setError(null);
        const [farmers, lands, photos] = await Promise.all([
          fetchAll<Farmer>("petani", "*"),
          fetchAll<Land>("lahan", "*"),
          fetchAll<Photo>("foto_lahan", "petani_id,lahan_id,tipe"),
        ]);
        const landPhoto = new Set(photos.filter((p) => p.tipe === "lahan" && p.lahan_id).map((p) => p.lahan_id));
        const byFarmer = (tipe: string) => new Set(photos.filter((p) => p.tipe === tipe && p.petani_id).map((p) => p.petani_id));
        const rumah = byFarmer("rumah"), ktp = byFarmer("ktp"), pel = byFarmer("pelatihan");
        const built = farmers.map((f) => {
          const fl = lands
            .filter((l) => l.petani_id === f.id)
            .sort((a, b) => a.nama_lahan.localeCompare(b.nama_lahan, undefined, { numeric: true }))
            .map((land) => ({ land, hasPhoto: landPhoto.has(land.id), hasCoord: !!land.koordinat?.trim() }));
          const checks: Check[] = [
            { label: "Alamat", ok: !!f.alamat?.trim() },
            { label: "Estimasi hasil panen (kg)", ok: f.estimasi_panen_kg != null },
            { label: "Jumlah pohon dideres", ok: f.jumlah_pohon_dideres != null },
            { label: "Koordinat rumah", ok: f.koordinat_lat != null && f.koordinat_lng != null },
            { label: "Rata-rata panen", ok: f.rata_rata_panen != null },
            { label: "Foto KTP", ok: ktp.has(f.id) },
            { label: "Foto pelatihan", ok: pel.has(f.id) },
            { label: "Foto rumah", ok: rumah.has(f.id) },
            { label: "Data lahan", ok: fl.length > 0 },
          ];
          fl.forEach((x, i) => {
            checks.push({ label: `Nama pemilik lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: !!x.land.nama_pemilik_lahan?.trim() });
            checks.push({ label: `Jumlah pohon kelapa lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: x.land.jumlah_pohon_kelapa != null });
            checks.push({ label: `Jumlah pohon dideres lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: x.land.jumlah_pohon_dideres != null });
            checks.push({ label: `Estimasi hasil panen lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: x.land.estimasi_panen_kg != null });
            checks.push({ label: `Foto lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: x.hasPhoto });
            checks.push({ label: `Koordinat lahan ke-${i + 1} (${x.land.nama_lahan})`, ok: x.hasCoord });
          });
          const missing = checks.filter((c) => !c.ok).map((c) => c.label);
          return { farmer: f, lands: fl, checks, missing, score: Math.round(((checks.length - missing.length) / checks.length) * 100) };
        });
        built.sort((a, b) => a.farmer.kode_petani.localeCompare(b.farmer.kode_petani, undefined, { numeric: true }));
        setRows(built);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    })();
  }, [refresh, refreshToken]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) =>
      (!s || r.farmer.kode_petani.toLowerCase().includes(s) || r.farmer.nama.toLowerCase().includes(s)) &&
      (filter === "all" || (filter === "complete" ? r.missing.length === 0 : r.missing.length > 0)));
  }, [rows, q, filter]);

  const complete = rows.filter((r) => r.missing.length === 0).length;

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const head = preview
      ? ["Kode Petani", "Nama Petani", "Alamat", "Alamat Rumah", "Status Petani", "Organik Petani", "Regulasi", "Latitude Rumah", "Longitude Rumah", "Rata-rata Panen (kg)", "Estimasi Panen Petani (kg)", "Pohon Dideres Petani", "Tanggal Bergabung", "Kode Lahan", "Pemilik Lahan", "Pohon Kelapa", "Pohon Dideres Lahan", "Estimasi Panen Lahan (kg)", "Luas (ha)", "Koordinat Lahan", "Jenis Tanah", "Status Lahan", "Organik Lahan", "Status Kelengkapan", "Kekurangan"]
      : ["Kode", "Nama", "Estimasi Panen Petani (kg)", "Pohon Dideres Petani", "Jumlah Lahan", "Kelengkapan (%)", "Status AFL", "Kekurangan"];
    const lines = preview
      ? shown.flatMap((r) => (r.lands.length ? r.lands.map((x) => x.land) : [null]).map((l) => [r.farmer.kode_petani, r.farmer.nama, r.farmer.alamat ?? "", r.farmer.alamat_rumah ?? "", r.farmer.status ?? "", r.farmer.is_organic ? "Organik" : "Konvensional", r.farmer.regulasi ?? "", r.farmer.koordinat_lat ?? "", r.farmer.koordinat_lng ?? "", r.farmer.rata_rata_panen ?? "", r.farmer.estimasi_panen_kg ?? "", r.farmer.jumlah_pohon_dideres ?? "", r.farmer.tanggal_bergabung ?? "", l?.nama_lahan ?? "", l?.nama_pemilik_lahan ?? "", l?.jumlah_pohon_kelapa ?? "", l?.jumlah_pohon_dideres ?? "", l?.estimasi_panen_kg ?? "", l?.luas ?? "", l?.koordinat ?? "", l?.jenis_tanah ?? "", l?.status ?? "", l ? ((l.is_organic ?? r.farmer.is_organic) ? "Organik" : "Konvensional") : "", r.missing.length ? "Belum lengkap" : "Siap AFL", r.missing.join("; ")].map(esc).join(",")))
      : shown.map((r) => [r.farmer.kode_petani, r.farmer.nama, r.farmer.estimasi_panen_kg ?? "", r.farmer.jumlah_pohon_dideres ?? "", r.lands.length, r.score, r.missing.length ? "Belum lengkap" : "Siap AFL", r.missing.join("; ")].map(esc).join(","));
    const blob = new Blob(["\uFEFF" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${preview ? "preview-afl" : "kelengkapan-afl"}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="space-y-4">
      <header className="space-y-1">
        <CardTitle className="flex items-center gap-2"><ClipboardCheck className="h-5 w-5" /> {preview ? "Preview Data AFL" : "Kelengkapan Data AFL"}</CardTitle>
        <CardDescription>Approved Farmer List • tersinkron otomatis ke database master setiap petani, lahan, atau foto disimpan{syncedAt ? ` (terakhir ${new Date(syncedAt).toLocaleString("id-ID")})` : ""}</CardDescription>
      </header>
      {preview && (onAddFarmer || onAddLand) && (
        <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="font-semibold">Input Data AFL</h3>
            <p className="text-sm text-muted-foreground">Isi atau lengkapi data petani dan lahan tanpa berpindah tab.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onAddFarmer && <Button onClick={onAddFarmer}><Plus className="mr-2 h-4 w-4" />Tambah Petani</Button>}
            {onAddLand && <Button variant="outline" onClick={() => onAddLand()}><Plus className="mr-2 h-4 w-4" />Tambah Lahan</Button>}
          </div>
        </div>
      )}
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Total petani</p><p className="text-2xl font-bold">{rows.length}</p></div>
          <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Siap AFL</p><p className="text-2xl font-bold text-primary">{complete}</p></div>
          <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">Belum lengkap</p><p className="text-2xl font-bold text-destructive">{rows.length - complete}</p></div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-8" placeholder="Cari kode atau nama petani..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua</SelectItem>
              <SelectItem value="incomplete">Belum lengkap</SelectItem>
              <SelectItem value="complete">Siap AFL</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => setRefresh((n) => n + 1)} disabled={loading}>Perbarui Data</Button>
          <Button variant="outline" onClick={exportCsv} disabled={!shown.length}><Download className="mr-2 h-4 w-4" />Unduh CSV</Button>
        </div>
        {loading && <p className="text-sm text-muted-foreground">Memuat data...</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="space-y-3">
          {shown.map((r) => (
            <details key={r.farmer.id} className="rounded-lg border bg-card">
              <summary className="flex cursor-pointer flex-wrap items-center gap-2 p-3">
                <span className="font-semibold">{r.farmer.kode_petani}</span>
                <span className="text-muted-foreground">{r.farmer.nama}</span>
                <span className="text-xs text-muted-foreground">• {r.lands.length} lahan</span>
                <span className="ml-auto flex items-center gap-2">
                  <span className="text-sm font-medium">{r.score}%</span>
                  {r.missing.length === 0
                    ? <Badge>Siap AFL</Badge>
                    : <Badge variant="destructive">{r.missing.length} kurang</Badge>}
                </span>
                {r.missing.length > 0 && (
                  <p className="w-full text-xs text-destructive">Kurang: {r.missing.join(", ")}</p>
                )}
              </summary>
              {preview && <div className="border-t p-3 space-y-4">
                {(onEditFarmer || onAddLand) && (
                  <div className="flex flex-wrap gap-2">
                    {onEditFarmer && <Button size="sm" variant="outline" onClick={() => onEditFarmer(r.farmer)}><Pencil className="mr-2 h-4 w-4" />Edit Petani</Button>}
                    {onAddLand && <Button size="sm" variant="outline" onClick={() => onAddLand(r.farmer.id)}><Plus className="mr-2 h-4 w-4" />Tambah Lahan untuk Petani Ini</Button>}
                  </div>
                )}
                <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries({ "Alamat": r.farmer.alamat, "Alamat Rumah": r.farmer.alamat_rumah, "Estimasi Hasil Panen (kg)": r.farmer.estimasi_panen_kg, "Jumlah Pohon Dideres": r.farmer.jumlah_pohon_dideres, "Rata-rata Panen (kg)": r.farmer.rata_rata_panen, "Koordinat Rumah": r.farmer.koordinat_lat != null && r.farmer.koordinat_lng != null ? `${r.farmer.koordinat_lat}, ${r.farmer.koordinat_lng}` : null, "Status": r.farmer.status, "Sertifikasi": r.farmer.is_organic ? "Organik" : "Konvensional", "Regulasi": r.farmer.regulasi, "Tanggal Bergabung": r.farmer.tanggal_bergabung }).map(([label, v]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="text-sm break-words">{v == null || v === "" ? "Belum diisi" : typeof v === "number" ? v.toLocaleString("id-ID") : v}</dd></div>)}
                </dl>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {["Lahan", "Pemilik", "Pohon Kelapa", "Pohon Dideres", "Estimasi Panen (kg)", "Luas (ha)", "Koordinat", "Jenis Tanah", "Status", "Sertifikasi", "Foto Lahan"].map((h) => <TableHead key={h} className="whitespace-nowrap">{h}</TableHead>)}
                        {onEditLand && <TableHead>Aksi</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {r.lands.map(({ land: l, hasPhoto }) => (
                        <TableRow key={l.id}>
                          {[l.nama_lahan, l.nama_pemilik_lahan, l.jumlah_pohon_kelapa, l.jumlah_pohon_dideres, l.estimasi_panen_kg, l.luas, l.koordinat, l.jenis_tanah, l.status, (l.is_organic ?? r.farmer.is_organic) ? "Organik" : "Konvensional", hasPhoto ? "Ada" : "Belum ada"].map((v, i) => (
                            <TableCell key={i} className="whitespace-nowrap">{v == null || v === "" ? "Belum diisi" : typeof v === "number" ? v.toLocaleString("id-ID") : v}</TableCell>
                          ))}
                          {onEditLand && (
                            <TableCell>
                              <Button size="sm" variant="outline" onClick={() => onEditLand(l)} aria-label={`Edit lahan ${l.nama_lahan}`}>
                                <Pencil className="mr-2 h-4 w-4" />Edit
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                      {r.lands.length === 0 && (
                        <TableRow><TableCell colSpan={onEditLand ? 12 : 11} className="text-center text-sm text-muted-foreground">Belum ada lahan untuk petani ini.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>}
              <div className="grid gap-1 border-t p-3 sm:grid-cols-2">
                {r.checks.map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-sm">
                    {c.ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <XCircle className="h-4 w-4 text-destructive" />}
                    <span className={c.ok ? "" : "text-destructive"}>{c.label}</span>
                  </div>
                ))}
              </div>
            </details>
          ))}
          {!loading && !shown.length && <p className="text-sm text-muted-foreground">Tidak ada data.</p>}
        </div>
      </div>
    </section>
  );
}
