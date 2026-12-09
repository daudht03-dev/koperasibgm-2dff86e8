import { useEffect, useMemo, useState } from "react";
import { History, RefreshCw, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAuditDate } from "@/components/InputAuditInfo";

type AuditKind = "Petani" | "Lahan" | "Dokumen";
type AuditRow = {
  id: string;
  kind: AuditKind;
  code: string;
  name: string;
  created_by_email: string | null;
  created_at: string | null;
  updated_by_email: string | null;
  updated_at: string | null;
};

type SourceRow = {
  id: string;
  kode_petani?: string;
  nama?: string;
  nama_lahan?: string;
  nama_petani?: string;
  kode?: string;
  tipe?: string;
  judul?: string;
  created_by_email: string | null;
  created_at: string | null;
  updated_by_email: string | null;
  updated_at: string | null;
};

async function fetchAll(table: "petani" | "lahan" | "foto_lahan", columns: string) {
  const output: SourceRow[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await supabase.from(table).select(columns).order("id").range(from, from + size - 1);
    if (error) throw error;
    output.push(...((data || []) as unknown as SourceRow[]));
    if (!data || data.length < size) break;
  }
  return output;
}

const documentLabel = (type?: string) => ({
  ktp: "Foto KTP",
  pelatihan: "Foto pelatihan",
  rumah: "Foto rumah",
  lahan: "Foto lahan",
}[type || ""] || "Dokumen lapangan");

export function DataInputAudit() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"Semua" | AuditKind>("Semua");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const auditColumns = "created_by_email,created_at,updated_by_email,updated_at";
      const [farmers, lands, documents] = await Promise.all([
        fetchAll("petani", `id,kode_petani,nama,${auditColumns}`),
        fetchAll("lahan", `id,nama_lahan,${auditColumns}`),
        fetchAll("foto_lahan", `id,kode,nama_petani,judul,tipe,${auditColumns}`),
      ]);
      const combined: AuditRow[] = [
        ...farmers.map((row) => ({ ...row, kind: "Petani" as const, code: row.kode_petani || "-", name: row.nama || "-" })),
        ...lands.map((row) => ({ ...row, kind: "Lahan" as const, code: row.nama_lahan || "-", name: row.nama_lahan || "-" })),
        ...documents.map((row) => ({ ...row, kind: "Dokumen" as const, code: row.kode || "-", name: `${documentLabel(row.tipe)}${row.nama_petani ? ` — ${row.nama_petani}` : ""}` })),
      ];
      combined.sort((a, b) => String(b.updated_at || b.created_at || "").localeCompare(String(a.updated_at || a.created_at || "")));
      setRows(combined);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal memuat jejak input");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const shown = useMemo(() => {
    const search = query.trim().toLowerCase();
    return rows.filter((row) =>
      (kind === "Semua" || row.kind === kind) &&
      (!search || [row.code, row.name, row.created_by_email, row.updated_by_email]
        .some((value) => value?.toLowerCase().includes(search))),
    );
  }, [rows, query, kind]);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><History className="h-5 w-5" />Jejak Input Data AFL</CardTitle>
          <CardDescription>Kontrol akun dan waktu input/edit petani, lahan, serta dokumen lapangan. Data lama tanpa pencatat ditandai belum tercatat.</CardDescription>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />Perbarui</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {(["Petani", "Lahan", "Dokumen"] as const).map((item) => (
            <div key={item} className="rounded-lg border p-3">
              <p className="text-xs text-muted-foreground">{item}</p>
              <p className="text-2xl font-bold">{rows.filter((row) => row.kind === item).length}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Cari kode, nama, atau akun..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <Select value={kind} onValueChange={(value) => setKind(value as typeof kind)}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>{["Semua", "Petani", "Lahan", "Dokumen"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader><TableRow>{["Jenis", "Kode", "Data", "Akun Input", "Waktu Input", "Akun Edit Terakhir", "Waktu Edit"].map((heading) => <TableHead key={heading} className="whitespace-nowrap">{heading}</TableHead>)}</TableRow></TableHeader>
            <TableBody>
              {shown.map((row) => (
                <TableRow key={`${row.kind}-${row.id}`}>
                  <TableCell><Badge variant={row.kind === "Dokumen" ? "secondary" : "outline"}>{row.kind}</Badge></TableCell>
                  <TableCell className="font-medium">{row.code}</TableCell>
                  <TableCell className="min-w-[200px]">{row.name}</TableCell>
                  <TableCell className="min-w-[200px]">{row.created_by_email || "Belum tercatat"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatAuditDate(row.created_at)}</TableCell>
                  <TableCell className="min-w-[200px]">{row.updated_by_email || "Belum tercatat"}</TableCell>
                  <TableCell className="whitespace-nowrap">{row.updated_by_email ? formatAuditDate(row.updated_at) : "Belum tercatat"}</TableCell>
                </TableRow>
              ))}
              {!loading && !shown.length && <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground">Tidak ada data yang cocok.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
        {loading && <p className="text-sm text-muted-foreground">Memuat jejak input...</p>}
      </CardContent>
    </Card>
  );
}
