import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, Download, Search, ClipboardCheck } from "lucide-react";

type Farmer = { id: string; kode_petani: string; nama: string; alamat: string | null; no_telepon: string | null; koordinat_lat: number | null; koordinat_lng: number | null; rata_rata_panen: number | null; status: string | null };
type Land = { id: string; petani_id: string | null; nama_lahan: string; luas: number | null; koordinat: string | null };
type Photo = { petani_id: string | null; lahan_id: string | null; tipe: string };

async function fetchAll<T>(table: "petani" | "lahan" | "foto_lahan", cols: string): Promise<T[]> {
  const out: T[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await supabase.from(table).select(cols).range(from, from + size - 1);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < size) break;
  }
  return out;
}

type Check = { label: string; ok: boolean };
type Row = { farmer: Farmer; lands: { land: Land; hasPhoto: boolean; hasCoord: boolean }[]; checks: Check[]; missing: string[]; score: number };

export function AFLCompletenessReport() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "complete" | "incomplete">("all");

  useEffect(() => {
    (async () => {
      try {
        const [farmers, lands, photos] = await Promise.all([
          fetchAll<Farmer>("petani", "id,kode_petani,nama,alamat,no_telepon,koordinat_lat,koordinat_lng,rata_rata_panen,status"),
          fetchAll<Land>("lahan", "id,petani_id,nama_lahan,luas,koordinat"),
          fetchAll<Photo>("foto_lahan", "petani_id,lahan_id,tipe"),
        ]);
        const landPhoto = new Set(photos.filter((p) => p.tipe === "lahan" && p.lahan_id).map((p) => p.lahan_id!));
        const byFarmer = (tipe: string) => new Set(photos.filter((p) => p.tipe === tipe && p.petani_id).map((p) => p.petani_id!));
        const rumah = byFarmer("rumah"), ktp = byFarmer("ktp"), pel = byFarmer("pelatihan");
        const built = farmers.map((f) => {
          const fl = lands
            .filter((l) => l.petani_id === f.id)
            .sort((a, b) => a.nama_lahan.localeCompare(b.nama_lahan, undefined, { numeric: true }))
            .map((land) => ({ land, hasPhoto: landPhoto.has(land.id), hasCoord: !!land.koordinat?.trim() }));
          const checks: Check[] = [
            { label: "Alamat", ok: !!f.alamat?.trim() },
            { label: "No. telepon", ok: !!f.no_telepon?.trim() },
            { label: "Koordinat rumah", ok: f.koordinat_lat != null && f.koordinat_lng != null },
            { label: "Rata-rata panen", ok: f.rata_rata_panen != null },
            { label: "Foto KTP", ok: ktp.has(f.id) },
            { label: "Foto pelatihan", ok: pel.has(f.id) },
            { label: "Foto rumah", ok: rumah.has(f.id) },
            { label: "Data lahan", ok: fl.length > 0 },
          ];
          fl.forEach((x, i) => {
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
  }, []);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) =>
      (!s || r.farmer.kode_petani.toLowerCase().includes(s) || r.farmer.nama.toLowerCase().includes(s)) &&
      (filter === "all" || (filter === "complete" ? r.missing.length === 0 : r.missing.length > 0)));
  }, [rows, q, filter]);

  const complete = rows.filter((r) => r.missing.length === 0).length;

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const head = ["Kode", "Nama", "Jumlah Lahan", "Kelengkapan (%)", "Status AFL", "Kekurangan"];
    const lines = shown.map((r) => [r.farmer.kode_petani, r.farmer.nama, r.lands.length, r.score, r.missing.length ? "Belum lengkap" : "Siap AFL", r.missing.join("; ")].map(esc).join(","));
    const blob = new Blob(["\uFEFF" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kelengkapan-afl-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Card className="shadow-gentle border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ClipboardCheck className="h-5 w-5" /> Kelengkapan Data AFL</CardTitle>
        <CardDescription>Ringkasan kelengkapan data setiap petani untuk pendaftaran Approved Farmer List.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
      </CardContent>
    </Card>
  );
}
