import { Clock3, UserRound } from "lucide-react";

export type InputAuditRecord = {
  created_by_email?: string | null;
  created_at?: string | null;
  updated_by_email?: string | null;
  updated_at?: string | null;
};

export const formatAuditDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "Belum tercatat";

export function InputAuditInfo({ record }: { record: InputAuditRecord }) {
  return (
    <div className="min-w-[220px] space-y-2 text-xs">
      <div className="space-y-0.5">
        <p className="flex items-center gap-1 font-medium"><UserRound className="h-3 w-3" />Input: {record.created_by_email || "Belum tercatat"}</p>
        <p className="flex items-center gap-1 text-muted-foreground"><Clock3 className="h-3 w-3" />{formatAuditDate(record.created_at)}</p>
      </div>
      <div className="space-y-0.5 border-t pt-2">
        <p className="flex items-center gap-1 font-medium"><UserRound className="h-3 w-3" />Edit: {record.updated_by_email || "Belum tercatat"}</p>
        <p className="flex items-center gap-1 text-muted-foreground"><Clock3 className="h-3 w-3" />{record.updated_by_email ? formatAuditDate(record.updated_at) : "Belum tercatat"}</p>
      </div>
    </div>
  );
}
