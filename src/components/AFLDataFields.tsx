import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Plus, Check, X } from "lucide-react";

export function AFLNumberField({ label, value, onChange, integer = false, error }: {
  label: string; value?: string; onChange: (value: string) => void; integer?: boolean; error?: string;
}) {
  return <div className="space-y-1.5"><Label>{label}</Label><Input aria-label={label} type="number" min="0" step={integer ? "1" : "any"} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={error ? "border-destructive" : ""} />{error && <p className="text-sm text-destructive">{error}</p>}</div>;
}

export function LandOwnerField({ value, names, onChange }: { value?: string; names: (string | null | undefined)[]; onChange: (value: string) => void }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const options = Array.from(new Set([...names, value].filter((n): n is string => !!n?.trim()).map((n) => n.trim())))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((n) => ({ value: n, label: n }));
  return <div className="space-y-1.5"><Label>Nama Pemilik Lahan</Label><div className="flex gap-2"><SearchableSelect value={value} options={options} onChange={onChange} placeholder="Pilih pemilik lahan" searchPlaceholder="Cari nama pemilik..." /><Button type="button" variant="outline" size="icon" aria-label="Tambah pemilik lahan baru" title="Tambah pemilik lahan baru" onClick={() => { setName(""); setAdding(true); }}><Plus className="h-4 w-4" /></Button></div>
    {adding && <div className="flex gap-2"><Input aria-label="Nama pemilik baru" placeholder="Nama pemilik baru" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /><Button type="button" size="icon" aria-label="Simpan nama pemilik" disabled={!name.trim()} onClick={() => { const existing = options.find((o) => o.value.toLocaleLowerCase() === name.trim().toLocaleLowerCase()); onChange(existing?.value ?? name.trim()); setAdding(false); }}><Check className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" aria-label="Batal menambah pemilik" onClick={() => setAdding(false)}><X className="h-4 w-4" /></Button></div>}
  </div>;
}