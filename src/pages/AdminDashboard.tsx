import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/ui/navbar";
import Footer from "@/components/ui/footer";
import { StatisticsChart } from "@/components/StatisticsChart";
import { QRPreviewDialog } from "@/components/QRPreviewDialog";
import { DownloadAllQRCodes } from "@/components/DownloadAllQRCodes";
import { useAuth } from "@/hooks/use-auth";
import { useUserRoles } from "@/hooks/use-user-role";
import { useFarmers } from "@/hooks/use-farmers";
import { useLands } from "@/hooks/use-lands";
import { useProducts } from "@/hooks/use-products";
import { useCompanyProfile } from "@/hooks/use-company-profile";
import { useHarvests } from "@/hooks/use-harvests";
import { useNavigate, Link } from "react-router-dom";
import { Users, MapPin, Settings, Plus, LogOut, Edit, Trash2, Package, Building, BarChart3, Calendar, Eye, QrCode, Printer, Upload, Map as MapIcon, ArrowUpDown, ArrowUp, ArrowDown, Search, History, Download, Camera, FileCheck2, Images, ClipboardCheck } from "lucide-react";
import { LandMapTab } from "@/components/LandMapTab";
import { GPSMapCamera } from "@/components/GPSMapCamera";
import { FarmerBatchImport } from "@/components/FarmerBatchImport";
import { toast } from "@/hooks/use-toast";
import { enqueue } from "@/lib/offline-queue";
import { 
  farmerSchema, 
  landSchema, 
  harvestSchema, 
  productSchema, 
  companyProfileSchema,
  imageFileSchema
} from "@/lib/validation-schemas";
import { TableSkeleton, StatsSkeleton, CardSkeleton } from "@/components/ui/skeleton-templates";
import { LabelManagement } from "@/pages/LabelManagement";
import PublicProfileSettings from "@/components/PublicProfileSettings";
import { useEntityPhotos } from "@/hooks/use-entity-photos";
import { PhotoCell } from "@/components/PhotoCell";
import { exportAFL } from "@/lib/afl-export";
import { Checkbox } from "@/components/ui/checkbox";
import { BulkDeleteFarmersDialog } from "@/components/BulkDeleteFarmersDialog";
import { BulkDeleteLandsDialog } from "@/components/BulkDeleteLandsDialog";
import { LocationConfirmationBadge } from "@/components/LocationConfirmationPanel";
import { useDraftForm } from "@/hooks/use-draft-form";
import { DokumenReviewPanel } from "@/components/DokumenReviewPanel";
import { DokumenPhotoGallery } from "@/components/DokumenPhotoGallery";
import { AFLNumberField, LandOwnerField } from "@/components/AFLDataFields";
import { AFLCompletenessReport } from "@/components/AFLCompletenessReport";
import { DataInputAudit } from "@/components/DataInputAudit";
import { InputAuditInfo } from "@/components/InputAuditInfo";

const relativeTime = (ts: number): string => {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
};

const DraftBanner = ({
  savedAt,
  onRestore,
  onStartNew,
}: {
  savedAt: number;
  onRestore: () => void;
  onStartNew: () => void;
}) => (
  <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
    <span>Ada draft tersimpan dari {relativeTime(savedAt)}</span>
    <div className="flex gap-2">
      <Button type="button" size="sm" variant="outline" onClick={onRestore}>
        Lanjutkan Draft
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={onStartNew}>
        Mulai Baru
      </Button>
    </div>
  </div>
);

interface FarmerFormValues {
  nama: string;
  kode_petani: string;
  alamat: string;
  estimasi_panen_kg: string;
  jumlah_pohon_dideres: string;
  alamat_rumah: string;
}

const EMPTY_FARMER_FORM: FarmerFormValues = {
  nama: "",
  kode_petani: "",
  alamat: "",
  estimasi_panen_kg: "",
  jumlah_pohon_dideres: "",
  alamat_rumah: "",
};

export const FarmerFormDialog = ({
  editingFarmer,
  addFarmer,
  updateFarmer,
  onClose,
  onCreated,
}: {
  editingFarmer: any | null;
  addFarmer: (farmer: any) => Promise<any>;
  updateFarmer: (id: string, farmer: any) => Promise<boolean>;
  onClose: () => void;
  onCreated: (farmer: { id: string; nama: string; kode_petani: string }) => void;
}) => {
  const initialValues: FarmerFormValues = editingFarmer
    ? {
        nama: editingFarmer.nama ?? "",
        kode_petani: editingFarmer.kode_petani ?? "",
        alamat: editingFarmer.alamat ?? "",
        estimasi_panen_kg: editingFarmer.estimasi_panen_kg != null ? String(editingFarmer.estimasi_panen_kg) : "",
        jumlah_pohon_dideres: editingFarmer.jumlah_pohon_dideres != null ? String(editingFarmer.jumlah_pohon_dideres) : "",
        alamat_rumah: editingFarmer.alamat_rumah ?? "",
      }
    : EMPTY_FARMER_FORM;
  const draftKey = editingFarmer ? `edit-petani:${editingFarmer.id}` : "tambah-petani:baru";
  const { values, setValues, clearDraft, hasDraftAvailable, restoreDraft, savedAt } =
    useDraftForm<FarmerFormValues>(draftKey, initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    try {
      setErrors({});
      const validated = farmerSchema.parse(values);
      setSaving(true);
      const payload = {
        nama: validated.nama,
        kode_petani: validated.kode_petani,
        alamat: validated.alamat,
        estimasi_panen_kg: validated.estimasi_panen_kg ? Number(validated.estimasi_panen_kg) : null,
        jumlah_pohon_dideres: validated.jumlah_pohon_dideres ? Number(validated.jumlah_pohon_dideres) : null,
        alamat_rumah: validated.alamat_rumah || null,
      };
      if (editingFarmer) {
        if (!navigator.onLine) {
          const fields: Record<string, unknown> = {};
          const farmerKeys = ["nama", "kode_petani", "alamat", "estimasi_panen_kg", "jumlah_pohon_dideres", "alamat_rumah"] as const;
          for (const key of farmerKeys) {
            if (payload[key] !== initialValues[key]) fields[key] = payload[key];
          }
          await enqueue({ kind: "petani-update", payload: { id: editingFarmer.id, fields } });
          toast({
            title: "Perubahan disimpan offline",
            description: "Akan tersinkron otomatis saat online.",
          });
          await clearDraft();
          onClose();
          return;
        }
        const success = await updateFarmer(editingFarmer.id, payload);
        if (success) {
          await clearDraft();
          onClose();
        }
      } else {
        const newFarmer = await addFarmer(payload);
        if (newFarmer) {
          await clearDraft();
          onClose();
          onCreated({
            id: newFarmer.id,
            nama: newFarmer.nama,
            kode_petani: newFarmer.kode_petani,
          });
        }
      }
    } catch (error: any) {
      if (error.errors) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          fieldErrors[err.path[0]] = err.message;
        });
        setErrors(fieldErrors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {hasDraftAvailable && savedAt && (
        <DraftBanner
          savedAt={savedAt}
          onRestore={restoreDraft}
          onStartNew={() => {
            setValues(initialValues);
            void clearDraft();
          }}
        />
      )}
      <div>
        <Label htmlFor="nama">Nama</Label>
        <Input
          id="nama"
          value={values.nama}
          onChange={(e) => setValues((prev) => ({ ...prev, nama: e.target.value }))}
          className={errors.nama ? "border-destructive" : ""}
        />
        {errors.nama && <p className="text-sm text-destructive mt-1">{errors.nama}</p>}
      </div>
      <div>
        <Label htmlFor="kode">Kode Petani</Label>
        <Input
          id="kode"
          value={values.kode_petani}
          onChange={(e) => setValues((prev) => ({ ...prev, kode_petani: e.target.value }))}
          className={errors.kode_petani ? "border-destructive" : ""}
        />
        {errors.kode_petani && (
          <p className="text-sm text-destructive mt-1">{errors.kode_petani}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <AFLNumberField label="Estimasi Hasil Panen (kg)" value={values.estimasi_panen_kg} onChange={(v) => setValues((prev) => ({ ...prev, estimasi_panen_kg: v }))} error={errors.estimasi_panen_kg} />
        <AFLNumberField label="Jumlah Pohon Dideres" integer value={values.jumlah_pohon_dideres} onChange={(v) => setValues((prev) => ({ ...prev, jumlah_pohon_dideres: v }))} error={errors.jumlah_pohon_dideres} />
      </div>
      <div>
        <Label htmlFor="alamat">Alamat</Label>
        <Textarea
          id="alamat"
          value={values.alamat}
          onChange={(e) => setValues((prev) => ({ ...prev, alamat: e.target.value }))}
          className={errors.alamat ? "border-destructive" : ""}
        />
        {errors.alamat && <p className="text-sm text-destructive mt-1">{errors.alamat}</p>}
      </div>
      <div>
        <Label htmlFor="alamat-rumah">Alamat Rumah (Opsional)</Label>
        <Textarea
          id="alamat-rumah"
          value={values.alamat_rumah}
          onChange={(e) => setValues((prev) => ({ ...prev, alamat_rumah: e.target.value }))}
          placeholder="Alamat rumah petani jika berbeda dari alamat utama"
          className={errors.alamat_rumah ? "border-destructive" : ""}
        />
        {errors.alamat_rumah && (
          <p className="text-sm text-destructive mt-1">{errors.alamat_rumah}</p>
        )}
      </div>
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={handleSubmit} disabled={saving} className="bg-gradient-organic">
          {editingFarmer ? "Update" : "Tambah"}
        </Button>
      </div>
    </div>
  );
};

interface LandFormValues {
  nama_lahan: string;
  estimasi_panen_kg: string;
  jumlah_pohon_kelapa: string;
  jumlah_pohon_dideres: string;
  nama_pemilik_lahan: string;
  petani_id: string;
  is_organic: boolean;
  luas: string;
  jenis_tanah: string;
  status: string;
  koordinat: string;
}

const EMPTY_LAND_FORM: LandFormValues = {
  nama_lahan: "",
  estimasi_panen_kg: "",
  jumlah_pohon_kelapa: "",
  jumlah_pohon_dideres: "",
  nama_pemilik_lahan: "",
  petani_id: "",
  is_organic: true,
  luas: "",
  jenis_tanah: "",
  status: "aktif",
  koordinat: "",
};

export const LandFormDialog = ({
  editingLand,
  farmers,
  defaultFarmerId,
  addLand,
  updateLand,
  onClose,
}: {
  editingLand: any | null;
  farmers: any[];
  defaultFarmerId?: string;
  addLand: (land: any) => Promise<boolean>;
  updateLand: (id: string, land: any) => Promise<boolean>;
  onClose: () => void;
}) => {
  const { lands: ownerLands } = useLands();
  const initialValues: LandFormValues = editingLand
    ? {
        nama_lahan: editingLand.nama_lahan ?? "",
        estimasi_panen_kg: editingLand.estimasi_panen_kg != null ? String(editingLand.estimasi_panen_kg) : "",
        jumlah_pohon_kelapa: editingLand.jumlah_pohon_kelapa != null ? String(editingLand.jumlah_pohon_kelapa) : "",
        jumlah_pohon_dideres: editingLand.jumlah_pohon_dideres != null ? String(editingLand.jumlah_pohon_dideres) : "",
        nama_pemilik_lahan: editingLand.nama_pemilik_lahan ?? "",
        petani_id: editingLand.petani_id || "none",
        is_organic: editingLand.is_organic ?? true,
        luas: editingLand.luas != null ? String(editingLand.luas) : "",
        jenis_tanah: editingLand.jenis_tanah ?? "",
        status: editingLand.status ?? "aktif",
        koordinat: editingLand.koordinat ?? "",
      }
    : { ...EMPTY_LAND_FORM, petani_id: defaultFarmerId ?? "" };
  const draftKey = editingLand ? `edit-lahan:${editingLand.id}` : "tambah-lahan:baru";
  const { values, setValues, clearDraft, hasDraftAvailable, restoreDraft, savedAt } =
    useDraftForm<LandFormValues>(draftKey, initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    try {
      setErrors({});
      const validated = landSchema.parse(values);
      setSaving(true);
      const payload = {
        nama_lahan: validated.nama_lahan,
        estimasi_panen_kg: validated.estimasi_panen_kg ? Number(validated.estimasi_panen_kg) : null,
        jumlah_pohon_kelapa: validated.jumlah_pohon_kelapa ? Number(validated.jumlah_pohon_kelapa) : null,
        jumlah_pohon_dideres: validated.jumlah_pohon_dideres ? Number(validated.jumlah_pohon_dideres) : null,
        nama_pemilik_lahan: validated.nama_pemilik_lahan || null,
        petani_id:
          validated.petani_id && validated.petani_id !== "none" ? validated.petani_id : null,
        is_organic: validated.is_organic ?? true,
        luas: validated.luas ? parseFloat(validated.luas) : null,
        jenis_tanah: validated.jenis_tanah || null,
        status: validated.status || "aktif",
        koordinat: validated.koordinat || null,
      };
      if (editingLand && !navigator.onLine) {
        const fields: Record<string, unknown> = {};
        const landKeys = ["nama_lahan", "estimasi_panen_kg", "jumlah_pohon_kelapa", "jumlah_pohon_dideres", "nama_pemilik_lahan", "petani_id", "is_organic", "luas", "jenis_tanah", "status", "koordinat"] as const;
        for (const key of landKeys) {
          if (payload[key] !== initialValues[key]) fields[key] = payload[key];
        }
        const koordinatDegisti = Boolean(
          validated.koordinat && validated.koordinat !== initialValues.koordinat,
        );
        await enqueue({
          kind: "lahan-update",
          payload: { id: editingLand.id, fields, ...(koordinatDegisti ? { koordinat_perlu_konfirmasi: true } : {}) },
        });
        toast({
          title: "Perubahan disimpan offline",
          description: "Akan tersinkron otomatis saat online.",
        });
        await clearDraft();
        onClose();
        return;
      }
      const success = editingLand
        ? await updateLand(editingLand.id, payload)
        : await addLand(payload);
      if (success) {
        await clearDraft();
        onClose();
      }
    } catch (error: any) {
      if (error.errors) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          fieldErrors[err.path[0]] = err.message;
        });
        setErrors(fieldErrors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {hasDraftAvailable && savedAt && (
        <DraftBanner
          savedAt={savedAt}
          onRestore={restoreDraft}
          onStartNew={() => {
            setValues(initialValues);
            void clearDraft();
          }}
        />
      )}
      <div>
        <Label htmlFor="nama-lahan">Nama Lahan</Label>
        <Input
          id="nama-lahan"
          value={values.nama_lahan}
          onChange={(e) => setValues((prev) => ({ ...prev, nama_lahan: e.target.value }))}
          placeholder="Contoh: Lahan Utara"
          className={errors.nama_lahan ? "border-destructive" : ""}
        />
        {errors.nama_lahan && (
          <p className="text-sm text-destructive mt-1">{errors.nama_lahan}</p>
        )}
      </div>
      <div>
        <Label htmlFor="petani">Petani</Label>
        <Select
          value={values.petani_id}
          onValueChange={(value) => setValues((prev) => ({ ...prev, petani_id: value }))}
        >
          <SelectTrigger id="petani" className="bg-background">
            <SelectValue placeholder="Pilih petani (opsional)" />
          </SelectTrigger>
          <SelectContent className="bg-background">
            <SelectItem value="none">Tidak ada petani</SelectItem>
            {farmers.map((farmer) => (
              <SelectItem key={farmer.id} value={farmer.id}>
                {farmer.nama} ({farmer.kode_petani})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <LandOwnerField value={values.nama_pemilik_lahan} names={ownerLands.map((l) => l.nama_pemilik_lahan)} onChange={(v) => setValues((prev) => ({ ...prev, nama_pemilik_lahan: v }))} />
      <div className="grid gap-4 sm:grid-cols-2">
        <AFLNumberField label="Jumlah Pohon Kelapa" integer value={values.jumlah_pohon_kelapa} onChange={(v) => setValues((prev) => ({ ...prev, jumlah_pohon_kelapa: v }))} error={errors.jumlah_pohon_kelapa} />
        <AFLNumberField label="Jumlah Pohon Dideres" integer value={values.jumlah_pohon_dideres} onChange={(v) => setValues((prev) => ({ ...prev, jumlah_pohon_dideres: v }))} error={errors.jumlah_pohon_dideres} />
        <AFLNumberField label="Estimasi Hasil Panen (kg)" value={values.estimasi_panen_kg} onChange={(v) => setValues((prev) => ({ ...prev, estimasi_panen_kg: v }))} error={errors.estimasi_panen_kg} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="luas">Luas (hektar, opsional)</Label>
          <Input
            id="luas"
            type="number"
            step="0.01"
            min="0"
            value={values.luas}
            onChange={(e) => setValues((prev) => ({ ...prev, luas: e.target.value }))}
            placeholder="Contoh: 1.5"
            className={errors.luas ? "border-destructive" : ""}
          />
          {errors.luas && <p className="text-sm text-destructive mt-1">{errors.luas}</p>}
        </div>
        <div>
          <Label htmlFor="jenis-tanah">Jenis Tanah (Opsional)</Label>
          <Input
            id="jenis-tanah"
            value={values.jenis_tanah}
            onChange={(e) => setValues((prev) => ({ ...prev, jenis_tanah: e.target.value }))}
            placeholder="Contoh: Latosol"
            className={errors.jenis_tanah ? "border-destructive" : ""}
          />
          {errors.jenis_tanah && (
            <p className="text-sm text-destructive mt-1">{errors.jenis_tanah}</p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="status-lahan">Status Lahan</Label>
          <Select
            value={values.status}
            onValueChange={(value) => setValues((prev) => ({ ...prev, status: value }))}
          >
            <SelectTrigger id="status-lahan" className="bg-background">
              <SelectValue placeholder="Pilih status" />
            </SelectTrigger>
            <SelectContent className="bg-background">
              <SelectItem value="aktif">Aktif</SelectItem>
              <SelectItem value="nonaktif">Tidak Aktif</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="koordinat">Koordinat (lat, lng — opsional)</Label>
          <Input
            id="koordinat"
            value={values.koordinat}
            onChange={(e) => setValues((prev) => ({ ...prev, koordinat: e.target.value }))}
            placeholder="Contoh: -6.200000, 106.816666"
            className={errors.koordinat ? "border-destructive" : ""}
          />
          {errors.koordinat && (
            <p className="text-sm text-destructive mt-1">{errors.koordinat}</p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="is-organic">Status Organik</Label>
          <p className="text-sm text-muted-foreground">Lahan ini menggunakan metode organik</p>
        </div>
        <Switch
          id="is-organic"
          checked={values.is_organic}
          onCheckedChange={(checked) => setValues((prev) => ({ ...prev, is_organic: checked }))}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={handleSubmit} disabled={saving}>
          {editingLand ? "Update" : "Simpan"}
        </Button>
      </div>
    </div>
  );
};



const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { isDeveloper, isAdmin, isPengawas, isStafLapang } = useUserRoles();
  // Pengawas & Staf Lapang only get Petani / Lahan / Peta.
  const fieldOnly = !isAdmin && (isPengawas || isStafLapang);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"farmers" | "lands" | "map" | "products" | "statistics" | "profile" | "labels" | "public-profile" | "dokumen" | "dokumen-galeri" | "kelengkapan" | "afl-preview" | "audit">("farmers");
  const [farmerSortOrder, setFarmerSortOrder] = useState<"asc" | "desc" | null>(null);
  const [landSortOrder, setLandSortOrder] = useState<"asc" | "desc" | null>(null);
  const [farmerSearch, setFarmerSearch] = useState("");
  const [landSearch, setLandSearch] = useState("");
  const [selectedFarmerIds, setSelectedFarmerIds] = useState<string[]>([]);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [selectedLandIds, setSelectedLandIds] = useState<string[]>([]);
  const [bulkDeleteLandsOpen, setBulkDeleteLandsOpen] = useState(false);


  // Natural alphanumeric sort function (BN6 before BN12)
  const naturalSort = (a: string, b: string): number => {
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  };

  // Hooks for data management
  const { farmers, addFarmer, updateFarmer, deleteFarmer, refetch: refetchFarmers } = useFarmers();
  const { lands, addLand, updateLand, deleteLand, refetch: refetchLands } = useLands();
  const { products, createProduct, updateProduct, deleteProduct, uploadImage } = useProducts();
  const { profile, updateProfile, uploadLogo } = useCompanyProfile();
  const { harvests, addHarvest, deleteHarvest } = useHarvests();

  // Farmers currently visible in the table (search + sort applied)
  const visibleFarmers = [...(farmers || [])]
    .filter((farmer) => {
      if (!farmerSearch) return true;
      const s = farmerSearch.toLowerCase();
      return (
        farmer.kode_petani.toLowerCase().includes(s) || farmer.nama.toLowerCase().includes(s)
      );
    })
    .sort((a, b) => {
      if (farmerSortOrder === null) return 0;
      if (farmerSortOrder === "asc") return naturalSort(a.kode_petani, b.kode_petani);
      return naturalSort(b.kode_petani, a.kode_petani);
    });

  const selectedFarmers = (farmers || []).filter((f) => selectedFarmerIds.includes(f.id));
  const allVisibleSelected =
    visibleFarmers.length > 0 && visibleFarmers.every((f) => selectedFarmerIds.includes(f.id));

  const toggleFarmerSelected = (id: string, checked: boolean) =>
    setSelectedFarmerIds((prev) =>
      checked ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
    );

  const toggleSelectAllVisible = (checked: boolean) =>
    setSelectedFarmerIds((prev) => {
      const visibleIds = visibleFarmers.map((f) => f.id);
      return checked
        ? Array.from(new Set([...prev, ...visibleIds]))
        : prev.filter((id) => !visibleIds.includes(id));
    });

  // Lands currently visible in the table (search + sort applied)
  const visibleLands = [...(lands || [])]
    .filter((land) => {
      if (!landSearch) return true;
      const s = landSearch.toLowerCase();
      const farmerName = land.petani_id
        ? farmers.find((f) => f.id === land.petani_id)?.nama?.toLowerCase() || ""
        : "";
      return land.nama_lahan.toLowerCase().includes(s) || farmerName.includes(s);
    })
    .sort((a, b) => {
      if (landSortOrder === null) return 0;
      if (landSortOrder === "asc") return naturalSort(a.nama_lahan, b.nama_lahan);
      return naturalSort(b.nama_lahan, a.nama_lahan);
    });

  const selectedLands = (lands || []).filter((l) => selectedLandIds.includes(l.id));
  const allVisibleLandsSelected =
    visibleLands.length > 0 && visibleLands.every((l) => selectedLandIds.includes(l.id));

  const toggleLandSelected = (id: string, checked: boolean) =>
    setSelectedLandIds((prev) =>
      checked ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
    );

  const toggleSelectAllVisibleLands = (checked: boolean) =>
    setSelectedLandIds((prev) => {
      const visibleIds = visibleLands.map((l) => l.id);
      return checked
        ? Array.from(new Set([...prev, ...visibleIds]))
        : prev.filter((id) => !visibleIds.includes(id));
    });


  // Photos attached to farmers / lands (realtime) + AFL export state
  const { photos, byFarmer: photosByFarmer, byLand: photosByLand, refetch: refetchPhotos } = useEntityPhotos();
  const [aflBusy, setAflBusy] = useState(false);
  const [aflProgress, setAflProgress] = useState<{ done: number; total: number } | null>(null);

  const handleExportAFL = async () => {
    if (!farmers || !lands) return;
    setAflBusy(true);
    setAflProgress(null);
    try {
      await exportAFL({
        farmers,
        lands,
        photos,
        onProgress: (done, total) => setAflProgress({ done, total }),
      });
      toast({
        title: "AFL berhasil dibuat",
        description: `Approved Farmer List: ${farmers.length} petani, ${lands.length} lahan, ${photos.length} foto.`,
      });
    } catch (e: any) {
      toast({ title: "Gagal membuat AFL", description: e?.message, variant: "destructive" });
    } finally {
      setAflBusy(false);
      setAflProgress(null);
    }
  };



  // Form states for farmers (form values live in FarmerFormDialog via useDraftForm)
  const [editingFarmer, setEditingFarmer] = useState<any | null>(null);
  const [farmerDialogOpen, setFarmerDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  
  // QR Preview Dialog state
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);
  const [qrPreviewFarmer, setQrPreviewFarmer] = useState<{
    id: string;
    nama: string;
    kode_petani: string;
  } | null>(null);

  // Form states for lands (form values live in LandFormDialog via useDraftForm)
  const [editingLand, setEditingLand] = useState<any | null>(null);
  const [defaultLandFarmerId, setDefaultLandFarmerId] = useState<string | undefined>(undefined);
  /** Row-camera shortcut: which entity's photo to update via GPSMapCamera. */
  const [cameraTarget, setCameraTarget] = useState<{ kind: "petani" | "lahan"; id: string } | null>(null);
  const [landDialogOpen, setLandDialogOpen] = useState(false);
  const [aflPreviewRefresh, setAflPreviewRefresh] = useState(0);
  

  // Form states for harvest
  const [harvestForm, setHarvestForm] = useState({
    lahan_id: "",
    tanggal_panen: "",
    jumlah_kg: "",
    catatan: "",
  });
  const [harvestErrors, setHarvestErrors] = useState<Record<string, string>>({});
  const [harvestDialogOpen, setHarvestDialogOpen] = useState(false);

  // Form states for products
  const [productForm, setProductForm] = useState({
    nama: "",
    deskripsi: "",
    harga: "",
    gambar_url: "",
  });
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [productImageFile, setProductImageFile] = useState<File | null>(null);

  // Form states for company profile
  const [profileForm, setProfileForm] = useState({
    nama_perusahaan: "",
    deskripsi: "",
    alamat: "",
    kontak: "",
    logo_url: "",
  });
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const handleSignOut = async () => {
    setLoading(true);
    await signOut();
    navigate("/");
    setLoading(false);
  };

  // Handler functions for farmers (submit logic lives in FarmerFormDialog)
  const handleAddFarmer = () => {
    setEditingFarmer(null);
    setFarmerDialogOpen(true);
  };

  const handleEditFarmer = (farmer: any) => {
    setEditingFarmer(farmer);
    setFarmerDialogOpen(true);
  };

  // Handler functions for lands (submit logic lives in LandFormDialog)
  const handleAddLand = (farmerId?: string) => {
    setEditingLand(null);
    setDefaultLandFarmerId(farmerId);
    setLandDialogOpen(true);
  };

  const handleEditLand = (land: any) => {
    setEditingLand(land);
    setDefaultLandFarmerId(undefined);
    setLandDialogOpen(true);
  };

  // Handler functions for harvest
  const handleAddHarvest = async () => {
    try {
      setHarvestErrors({});
      const validated = harvestSchema.parse(harvestForm);

      const success = await addHarvest({
        lahan_id: validated.lahan_id,
        tanggal_panen: validated.tanggal_panen,
        jumlah_kg: parseFloat(validated.jumlah_kg),
        catatan: validated.catatan || null,
      });

      if (success) {
        setHarvestForm({ lahan_id: "", tanggal_panen: "", jumlah_kg: "", catatan: "" });
        setHarvestDialogOpen(false);
      }
    } catch (error: any) {
      if (error.errors) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          errors[err.path[0]] = err.message;
        });
        setHarvestErrors(errors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      }
    }
  };

  // Handler functions for products
  const handleAddProduct = async () => {
    try {
      setLoading(true);
      setProductErrors({});
      
      // Validate product form
      const validated = productSchema.parse(productForm);
      
      // Validate image file if provided
      if (productImageFile) {
        imageFileSchema.parse(productImageFile);
      }
      
      let imageUrl = "";
      if (productImageFile) {
        imageUrl = await uploadImage(productImageFile) || "";
      }

      await createProduct({
        nama: validated.nama,
        deskripsi: validated.deskripsi || undefined,
        harga: parseFloat(validated.harga),
        gambar_url: imageUrl || undefined,
      });

      setProductForm({ nama: "", deskripsi: "", harga: "", gambar_url: "" });
      setProductImageFile(null);
      setProductDialogOpen(false);
    } catch (error: any) {
      if (error.errors) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          if (err.path[0]) {
            errors[err.path[0]] = err.message;
          } else {
            errors.image = err.message;
          }
        });
        setProductErrors(errors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      } else {
        console.error('Error adding product:', error);
        toast({
          title: "Error",
          description: "Gagal menambahkan produk",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product: any) => {
    setProductForm({
      nama: product.nama,
      deskripsi: product.deskripsi || "",
      harga: product.harga.toString(),
      gambar_url: product.gambar_url || "",
    });
    setProductErrors({});
    setEditingProduct(product.id);
    setProductDialogOpen(true);
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;
    
    try {
      setLoading(true);
      setProductErrors({});
      
      // Validate product form
      const validated = productSchema.parse(productForm);
      
      // Validate image file if provided
      if (productImageFile) {
        imageFileSchema.parse(productImageFile);
      }
      
      let imageUrl = productForm.gambar_url;
      if (productImageFile) {
        imageUrl = await uploadImage(productImageFile) || imageUrl;
      }

      await updateProduct(editingProduct, {
        nama: validated.nama,
        deskripsi: validated.deskripsi || undefined,
        harga: parseFloat(validated.harga),
        gambar_url: imageUrl || undefined,
      });

      setProductForm({ nama: "", deskripsi: "", harga: "", gambar_url: "" });
      setProductImageFile(null);
      setEditingProduct(null);
      setProductDialogOpen(false);
    } catch (error: any) {
      if (error.errors) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          if (err.path[0]) {
            errors[err.path[0]] = err.message;
          } else {
            errors.image = err.message;
          }
        });
        setProductErrors(errors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      } else {
        console.error('Error updating product:', error);
        toast({
          title: "Error",
          description: "Gagal mengupdate produk",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Handler functions for company profile
  const handleUpdateProfile = async () => {
    try {
      setLoading(true);
      setProfileErrors({});
      
      // Validate profile form
      const validated = companyProfileSchema.parse(profileForm);
      
      // Validate logo file if provided
      if (logoFile) {
        imageFileSchema.parse(logoFile);
      }
      
      let logoUrl = profileForm.logo_url;
      if (logoFile) {
        logoUrl = await uploadLogo(logoFile) || logoUrl;
      }

      await updateProfile({
        nama_perusahaan: validated.nama_perusahaan,
        deskripsi: validated.deskripsi || undefined,
        alamat: validated.alamat || undefined,
        kontak: validated.kontak || undefined,
        logo_url: logoUrl || undefined,
      });

      setLogoFile(null);
      setProfileDialogOpen(false);
    } catch (error: any) {
      if (error.errors) {
        const errors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          if (err.path[0]) {
            errors[err.path[0]] = err.message;
          } else {
            errors.logo = err.message;
          }
        });
        setProfileErrors(errors);
        toast({
          title: "Validasi Gagal",
          description: "Mohon periksa kembali data yang Anda masukkan",
          variant: "destructive",
        });
      } else {
        console.error('Error updating profile:', error);
        toast({
          title: "Error",
          description: "Gagal mengupdate profil perusahaan",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Load profile data when component mounts
  useEffect(() => {
    if (profile) {
      setProfileForm({
        nama_perusahaan: profile.nama_perusahaan,
        deskripsi: profile.deskripsi || "",
        alamat: profile.alamat || "",
        kontak: profile.kontak || "",
        logo_url: profile.logo_url || "",
      });
    }
  }, [profile]);

  return (
    <div className="min-h-screen bg-gradient-natural">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Dashboard Admin
            </h1>
            <p className="text-muted-foreground">
              Selamat datang, {user?.email}
            </p>
            <div className="mt-2"><LocationConfirmationBadge /></div>
          </div>
          
          <Button 
            variant="outline" 
            onClick={handleSignOut}
            disabled={loading}
            className="border-border/50 hover:bg-muted/50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Quick Actions */}
        {!fieldOnly && (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

          <Button
            variant="outline"
            asChild
            className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
          >
            <Link to="/scan">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-organic p-3 rounded-lg">
                  <QrCode className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Scan QR Code</p>
                  <p className="text-sm text-muted-foreground">Scan profil petani</p>
                </div>
              </div>
            </Link>
          </Button>
          
          <Button
            variant="outline"
            asChild
            className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
          >
            <Link to="/offline-farmers">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-organic p-3 rounded-lg">
                  <Users className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Data Offline</p>
                  <p className="text-sm text-muted-foreground">Akses tanpa internet</p>
                </div>
              </div>
            </Link>
          </Button>

          <Button
            variant="outline"
            asChild
            className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
          >
            <Link to="/admin/harvest-management">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-organic p-3 rounded-lg">
                  <Package className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Manajemen Panen</p>
                  <p className="text-sm text-muted-foreground">Kelola hasil panen petani</p>
                </div>
              </div>
            </Link>
          </Button>

          <Button
            variant="outline"
            asChild
            className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
          >
            <Link to="/farmer-identity-labels">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-organic p-3 rounded-lg">
                  <Printer className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Label Identitas Petani</p>
                  <p className="text-sm text-muted-foreground">Cetak label untuk petani</p>
                </div>
              </div>
            </Link>
          </Button>

          <Button
            variant="outline"
            asChild
            className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
          >
            <Link to="/changelog">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-organic p-3 rounded-lg">
                  <History className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">Changelog</p>
                  <p className="text-sm text-muted-foreground">Lihat riwayat perubahan</p>
                </div>
              </div>
            </Link>
          </Button>

          {isAdmin && (
            <Button
              variant="outline"
              asChild
              className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
            >
              <Link to="/admin/auditors">
                <div className="flex items-center space-x-3">
                  <div className="bg-gradient-organic p-3 rounded-lg">
                    <Eye className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">Akun Auditor</p>
                    <p className="text-sm text-muted-foreground">Kelola akses & log auditor</p>
                  </div>
                </div>
              </Link>
            </Button>
          )}

          {isDeveloper && (
            <>
              <Button
                variant="outline"
                asChild
                className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
              >
                <Link to="/admin/users">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-organic p-3 rounded-lg">
                      <Users className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Manajemen User</p>
                      <p className="text-sm text-muted-foreground">Kelola akun & peran pengguna</p>
                    </div>
                  </div>
                </Link>
              </Button>

              <Button
                variant="outline"
                asChild
                className="justify-start h-auto p-4 border-organic-green/20 hover:bg-organic-green/5"
              >
                <Link to="/auditor/map">
                  <div className="flex items-center space-x-3">
                    <div className="bg-gradient-organic p-3 rounded-lg">
                      <MapIcon className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-foreground">Pratinjau Portal Auditor</p>
                      <p className="text-sm text-muted-foreground">Lihat peta seperti auditor</p>
                    </div>
                  </div>
                </Link>
              </Button>
            </>
          )}
        </div>

        )}


        {/* Tab Navigation */}
        <div className="mb-6">
          <div className="flex space-x-1 rounded-lg bg-muted p-1 overflow-x-auto">
            {[
              { key: "farmers", label: "Petani", icon: Users },
              { key: "lands", label: "Lahan", icon: MapPin },
              { key: "map", label: "Peta", icon: MapIcon },
              { key: "products", label: "Produk", icon: Package },
              { key: "statistics", label: "Statistik", icon: BarChart3 },
              { key: "profile", label: "Profil", icon: Building },
              { key: "labels", label: "Label Kemasan", icon: Printer },
              { key: "public-profile", label: "Profil Publik", icon: Eye },
              { key: "dokumen-galeri", label: "Galeri Dokumen", icon: Images },
              { key: "afl-preview", label: "Preview AFL", icon: ClipboardCheck },
              { key: "kelengkapan", label: "Kelengkapan AFL", icon: FileCheck2 },
              { key: "dokumen", label: "Tinjauan Dokumen", icon: FileCheck2 },
              { key: "audit", label: "Jejak Input", icon: History },
            ]
              .filter(({ key }) => !fieldOnly || ["farmers", "lands", "map", "dokumen-galeri"].includes(key))
              .map(({ key, label, icon: Icon }) => (

              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center space-x-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  activeTab === key
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {activeTab === "dokumen" && !fieldOnly && <DokumenReviewPanel />}
        {activeTab === "dokumen-galeri" && <DokumenPhotoGallery />}
        {activeTab === "kelengkapan" && !fieldOnly && <AFLCompletenessReport />}
        {activeTab === "audit" && !fieldOnly && <DataInputAudit />}

        {activeTab === "afl-preview" && !fieldOnly && (
          <>
            <AFLCompletenessReport
              preview
              refreshToken={aflPreviewRefresh}
              onAddFarmer={handleAddFarmer}
              onEditFarmer={handleEditFarmer}
              onAddLand={handleAddLand}
              onEditLand={handleEditLand}
            />
            <Dialog
              open={farmerDialogOpen}
              onOpenChange={(open) => {
                setFarmerDialogOpen(open);
                if (!open) setEditingFarmer(null);
              }}
            >
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingFarmer ? "Edit Data Petani AFL" : "Tambah Petani ke AFL"}</DialogTitle>
                  <DialogDescription>Data yang disimpan langsung masuk ke Preview AFL dan daftar induk.</DialogDescription>
                </DialogHeader>
                <FarmerFormDialog
                  editingFarmer={editingFarmer}
                  addFarmer={addFarmer}
                  updateFarmer={updateFarmer}
                  onClose={() => {
                    setFarmerDialogOpen(false);
                    setEditingFarmer(null);
                    setAflPreviewRefresh((n) => n + 1);
                  }}
                  onCreated={() => undefined}
                />
              </DialogContent>
            </Dialog>
            <Dialog
              open={landDialogOpen}
              onOpenChange={(open) => {
                setLandDialogOpen(open);
                if (!open) {
                  setEditingLand(null);
                  setDefaultLandFarmerId(undefined);
                }
              }}
            >
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingLand ? "Edit Data Lahan AFL" : "Tambah Lahan ke AFL"}</DialogTitle>
                  <DialogDescription>Lengkapi pemilik, jumlah pohon, estimasi panen, dan informasi lahan lainnya.</DialogDescription>
                </DialogHeader>
                <LandFormDialog
                  editingLand={editingLand}
                  farmers={farmers}
                  defaultFarmerId={defaultLandFarmerId}
                  addLand={addLand}
                  updateLand={updateLand}
                  onClose={() => {
                    setLandDialogOpen(false);
                    setEditingLand(null);
                    setDefaultLandFarmerId(undefined);
                    setAflPreviewRefresh((n) => n + 1);
                  }}
                />
              </DialogContent>
            </Dialog>
          </>
        )}

        {/* Farmers Tab */}
        {activeTab === "farmers" && (
          <Card className="shadow-gentle border-border/50">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-foreground">Daftar Petani</CardTitle>
                <CardDescription>Kelola data petani yang terdaftar</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  className="border-organic-green/30"
                  onClick={handleExportAFL}
                  disabled={aflBusy || !farmers || !lands}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {aflBusy
                    ? aflProgress
                      ? `Menyiapkan AFL ${aflProgress.done}/${aflProgress.total}`
                      : "Menyiapkan AFL..."
                    : "Export AFL (ZIP)"}
                </Button>

                <Button 
                  variant="outline"
                  className="border-organic-green/30"
                  onClick={() => setImportDialogOpen(true)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import CSV
                </Button>
                <DownloadAllQRCodes farmers={farmers || []} />
                <Button 
                  asChild
                  variant="outline"
                  className="border-organic-green/30"
                >
                  <Link to="/batch-qr">
                    <QrCode className="h-4 w-4 mr-2" />
                    Batch QR Code
                  </Link>
                </Button>
                <Dialog open={farmerDialogOpen} onOpenChange={setFarmerDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={handleAddFarmer}
                      className="bg-gradient-organic shadow-organic hover:shadow-warm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Petani
                    </Button>
                  </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingFarmer ? "Edit Petani" : "Tambah Petani"}</DialogTitle>
                    <DialogDescription>
                      {editingFarmer ? "Edit data petani" : "Tambahkan data petani baru"}
                    </DialogDescription>
                  </DialogHeader>
                  <FarmerFormDialog
                    editingFarmer={editingFarmer}
                    addFarmer={addFarmer}
                    updateFarmer={updateFarmer}
                    onClose={() => {
                      setFarmerDialogOpen(false);
                      setEditingFarmer(null);
                    }}
                    onCreated={(newFarmer) => {
                      setQrPreviewFarmer({
                        id: newFarmer.id,
                        nama: newFarmer.nama,
                        kode_petani: newFarmer.kode_petani,
                      });
                      setQrPreviewOpen(true);
                    }}
                  />
                </DialogContent>
              </Dialog>
              
              {/* Import Dialog */}
              <FarmerBatchImport
                open={importDialogOpen}
                onOpenChange={setImportDialogOpen}
                onImportComplete={refetchFarmers}
                onLandsUpdated={refetchLands}
                existingCodes={farmers?.map(f => f.kode_petani) || []}
              />
              </div>
            </CardHeader>
            <CardContent>
              {/* Search Input */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari berdasarkan kode atau nama petani..."
                    value={farmerSearch}
                    onChange={(e) => setFarmerSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              {!farmers ? (
                <TableSkeleton rows={8} columns={5} />
              ) : (
                <div className="w-full overflow-x-auto">
                <Table>

                  <TableHeader>
                    <TableRow>
                      {isAdmin && (
                        <TableHead className="w-10">
                          <Checkbox
                            checked={allVisibleSelected}
                            onCheckedChange={(v) => toggleSelectAllVisible(v === true)}
                            aria-label="Pilih semua petani"
                          />
                        </TableHead>
                      )}
                      <TableHead>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 -ml-2 font-medium"
                          onClick={() => {
                            if (farmerSortOrder === null) setFarmerSortOrder("asc");
                            else if (farmerSortOrder === "asc") setFarmerSortOrder("desc");
                            else setFarmerSortOrder(null);
                          }}
                        >
                          Kode
                          {farmerSortOrder === "asc" && <ArrowUp className="ml-1 h-4 w-4" />}
                          {farmerSortOrder === "desc" && <ArrowDown className="ml-1 h-4 w-4" />}
                          {farmerSortOrder === null && <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />}
                        </Button>
                      </TableHead>
                      <TableHead>Nama</TableHead>
                      <TableHead>Alamat</TableHead>
                      <TableHead>Foto</TableHead>
                      <TableHead>Jejak Input & Edit</TableHead>
                      <TableHead>Aksi</TableHead>

                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleFarmers
                      .map((farmer) => (
                    <TableRow key={farmer.id}>
                      {isAdmin && (
                        <TableCell className="w-10">
                          <Checkbox
                            checked={selectedFarmerIds.includes(farmer.id)}
                            onCheckedChange={(v) => toggleFarmerSelected(farmer.id, v === true)}
                            aria-label={`Pilih ${farmer.nama}`}
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-medium">{farmer.kode_petani}</TableCell>
                      <TableCell>{farmer.nama}</TableCell>
                      <TableCell className="max-w-xs truncate">{farmer.alamat}</TableCell>
                      <TableCell>
                        <PhotoCell
                          photos={photosByFarmer[farmer.id]}
                          title={`Foto ${farmer.kode_petani} — ${farmer.nama}`}
                        />
                      </TableCell>
                      <TableCell><InputAuditInfo record={farmer} /></TableCell>

                       <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <Link to={`/petani/${farmer.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              Detail
                            </Link>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setQrPreviewFarmer({
                                id: farmer.id,
                                nama: farmer.nama,
                                kode_petani: farmer.kode_petani,
                              });
                              setQrPreviewOpen(true);
                            }}
                          >
                            <QrCode className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            title="Update Foto Rumah"
                            onClick={() => setCameraTarget({ kind: "petani", id: farmer.id })}
                          >
                            <Camera className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditFarmer(farmer)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Petani</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus petani {farmer.nama}? Aksi ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteFarmer(farmer.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              )}

              {isAdmin && selectedFarmers.length > 0 &&
                createPortal(
                  <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
                    <div className="flex items-center gap-4 rounded-full border border-destructive/30 bg-background px-5 py-3 shadow-lg">
                      <span className="text-sm font-medium text-foreground">
                        {selectedFarmers.length} petani dipilih
                      </span>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedFarmerIds([])}>
                        Batalkan
                      </Button>
                      <Button
                        size="sm"
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => setBulkDeleteOpen(true)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Hapus Terpilih
                      </Button>
                    </div>
                  </div>,
                  document.body
                )}

              {isAdmin && (
                <BulkDeleteFarmersDialog
                  open={bulkDeleteOpen}
                  onOpenChange={setBulkDeleteOpen}
                  farmers={selectedFarmers.map((f) => ({
                    id: f.id,
                    kode_petani: f.kode_petani,
                    nama: f.nama,
                  }))}
                  onDeleted={() => {
                    setSelectedFarmerIds([]);
                    refetchFarmers();
                    refetchLands();
                  }}
                />
              )}

            </CardContent>
          </Card>
        )}

        {/* Lands Tab */}
        {activeTab === "lands" && (
          <Card className="shadow-gentle border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Daftar Lahan</CardTitle>
                <CardDescription>Kelola data lahan yang terdaftar</CardDescription>
              </div>
              <Dialog open={landDialogOpen} onOpenChange={setLandDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() => handleAddLand()}
                      className="bg-gradient-organic shadow-organic hover:shadow-warm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Lahan
                    </Button>
                  </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingLand ? "Edit Lahan" : "Tambah Lahan"}</DialogTitle>
                    <DialogDescription>
                      {editingLand ? "Edit data lahan" : "Tambahkan data lahan baru"}
                    </DialogDescription>
                  </DialogHeader>
                  <LandFormDialog
                    editingLand={editingLand}
                    farmers={farmers}
                    defaultFarmerId={defaultLandFarmerId}
                    addLand={addLand}
                    updateLand={updateLand}
                    onClose={() => {
                      setLandDialogOpen(false);
                      setEditingLand(null);
                      setDefaultLandFarmerId(undefined);
                    }}
                  />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {/* Search Input */}
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari berdasarkan nama lahan atau petani..."
                    value={landSearch}
                    onChange={(e) => setLandSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              {!lands ? (
                <TableSkeleton rows={8} columns={5} />
              ) : (
                <div className="w-full overflow-x-auto">
                <Table>

                  <TableHeader>
                    <TableRow>
                      {isAdmin && (
                        <TableHead className="w-10">
                          <Checkbox
                            checked={allVisibleLandsSelected}
                            onCheckedChange={(v) => toggleSelectAllVisibleLands(v === true)}
                            aria-label="Pilih semua lahan"
                          />
                        </TableHead>
                      )}
                      <TableHead>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 -ml-2 font-medium"
                          onClick={() => {
                            if (landSortOrder === null) setLandSortOrder("asc");
                            else if (landSortOrder === "asc") setLandSortOrder("desc");
                            else setLandSortOrder(null);
                          }}
                        >
                          Nama Lahan
                          {landSortOrder === "asc" && <ArrowUp className="ml-1 h-4 w-4" />}
                          {landSortOrder === "desc" && <ArrowDown className="ml-1 h-4 w-4" />}
                          {landSortOrder === null && <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />}
                        </Button>
                      </TableHead>
                      <TableHead>Petani</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Koordinat</TableHead>
                      <TableHead>Foto</TableHead>
                      <TableHead>Jejak Input & Edit</TableHead>
                      <TableHead>Aksi</TableHead>

                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleLands
                      .map((land) => (
                    <TableRow key={land.id}>
                      {isAdmin && (
                        <TableCell className="w-10">
                          <Checkbox
                            checked={selectedLandIds.includes(land.id)}
                            onCheckedChange={(v) => toggleLandSelected(land.id, v === true)}
                            aria-label={`Pilih ${land.nama_lahan}`}
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-medium">{land.nama_lahan}</TableCell>

                      <TableCell>
                        {land.petani_id 
                          ? farmers.find(f => f.id === land.petani_id)?.nama || "-"
                          : "-"
                        }
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={land.is_organic 
                            ? "border-organic-green text-organic-green" 
                            : "border-amber-500 text-amber-600"
                          }
                        >
                          {land.is_organic ? "Organik" : "Konvensional"}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-md">{land.lokasi || "-"}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground max-w-[200px] truncate" title={land.koordinat || ""}>
                        {land.koordinat || "-"}
                      </TableCell>
                      <TableCell>
                        <PhotoCell photos={photosByLand[land.id]} title={`Foto lahan ${land.nama_lahan}`} />
                      </TableCell>
                      <TableCell><InputAuditInfo record={land} /></TableCell>

                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            title="Update Foto Lahan"
                            onClick={() => setCameraTarget({ kind: "lahan", id: land.id })}
                          >
                            <Camera className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditLand(land)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Lahan</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus lahan {land.nama_lahan}? Aksi ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteLand(land.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </div>
              )}

              {isAdmin && selectedLands.length > 0 &&
                createPortal(
                  <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
                    <div className="flex items-center gap-4 rounded-full border border-destructive/30 bg-background px-5 py-3 shadow-lg">
                      <span className="text-sm font-medium text-foreground">
                        {selectedLands.length} lahan dipilih
                      </span>
                      <Button variant="ghost" size="sm" onClick={() => setSelectedLandIds([])}>
                        Batalkan
                      </Button>
                      <Button
                        size="sm"
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => setBulkDeleteLandsOpen(true)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Hapus Terpilih
                      </Button>
                    </div>
                  </div>,
                  document.body
                )}

              {isAdmin && (
                <BulkDeleteLandsDialog
                  open={bulkDeleteLandsOpen}
                  onOpenChange={setBulkDeleteLandsOpen}
                  lands={selectedLands.map((l) => ({
                    id: l.id,
                    nama_lahan: l.nama_lahan,
                  }))}
                  onDeleted={() => {
                    setSelectedLandIds([]);
                    refetchLands();
                  }}
                />
              )}



            </CardContent>
          </Card>
        )}

        {/* Map Tab */}
        {activeTab === "map" && <LandMapTab />}

        {/* Products Tab */}
        {activeTab === "products" && (
          <Card className="shadow-gentle border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Daftar Produk</CardTitle>
                <CardDescription>Kelola produk yang dijual</CardDescription>
              </div>
              <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({ nama: "", deskripsi: "", harga: "", gambar_url: "" });
                      setProductImageFile(null);
                    }}
                    className="bg-gradient-organic shadow-organic hover:shadow-warm"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Tambah Produk
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingProduct ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
                    <DialogDescription>
                      {editingProduct ? "Edit data produk" : "Tambahkan produk baru"}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="nama-produk">Nama Produk</Label>
                      <Input
                        id="nama-produk"
                        value={productForm.nama}
                        onChange={(e) => setProductForm(prev => ({ ...prev, nama: e.target.value }))}
                        className={productErrors.nama ? "border-destructive" : ""}
                      />
                      {productErrors.nama && (
                        <p className="text-sm text-destructive mt-1">{productErrors.nama}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="deskripsi-produk">Deskripsi (Opsional)</Label>
                      <Textarea
                        id="deskripsi-produk"
                        rows={3}
                        value={productForm.deskripsi}
                        onChange={(e) => setProductForm(prev => ({ ...prev, deskripsi: e.target.value }))}
                        className={productErrors.deskripsi ? "border-destructive" : ""}
                      />
                      {productErrors.deskripsi && (
                        <p className="text-sm text-destructive mt-1">{productErrors.deskripsi}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="harga-produk">Harga (Rp)</Label>
                      <Input
                        id="harga-produk"
                        type="number"
                        step="0.01"
                        value={productForm.harga}
                        onChange={(e) => setProductForm(prev => ({ ...prev, harga: e.target.value }))}
                        className={productErrors.harga ? "border-destructive" : ""}
                      />
                      {productErrors.harga && (
                        <p className="text-sm text-destructive mt-1">{productErrors.harga}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="gambar-produk">Upload Gambar (Opsional, max 5MB)</Label>
                      <Input
                        id="gambar-produk"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setProductImageFile(e.target.files?.[0] || null)}
                        className={productErrors.image ? "border-destructive" : ""}
                      />
                      {productErrors.image && (
                        <p className="text-sm text-destructive mt-1">{productErrors.image}</p>
                      )}
                      {productForm.gambar_url && (
                        <div className="mt-2">
                          <img 
                            src={productForm.gambar_url} 
                            alt="Preview" 
                            className="w-20 h-20 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setProductDialogOpen(false)}
                      >
                        Batal
                      </Button>
                      <Button
                        onClick={editingProduct ? handleUpdateProduct : handleAddProduct}
                        className="bg-gradient-organic"
                        disabled={loading}
                      >
                        {editingProduct ? "Update" : "Tambah"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Gambar</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        {product.gambar_url ? (
                          <img 
                            src={product.gambar_url} 
                            alt={product.nama}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                            <Package className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{product.nama}</TableCell>
                      <TableCell className="max-w-xs truncate">{product.deskripsi || "-"}</TableCell>
                      <TableCell>Rp {product.harga.toLocaleString('id-ID')}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditProduct(product)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Produk</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus produk {product.nama}? Aksi ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteProduct(product.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Statistics Tab */}
        {activeTab === "statistics" && (
          <div className="space-y-6">
            <Card className="shadow-gentle border-border/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-foreground">Data Panen</CardTitle>
                  <CardDescription>Tambah dan kelola data hasil panen</CardDescription>
                </div>
                <Dialog open={harvestDialogOpen} onOpenChange={setHarvestDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      onClick={() => {
                        setHarvestForm({ lahan_id: "", tanggal_panen: "", jumlah_kg: "", catatan: "" });
                      }}
                      className="bg-gradient-organic shadow-organic hover:shadow-warm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Data Panen
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Tambah Data Panen</DialogTitle>
                      <DialogDescription>
                        Tambahkan data hasil panen untuk lahan
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="lahan">Lahan</Label>
                        <Select
                          value={harvestForm.lahan_id}
                          onValueChange={(value) => setHarvestForm(prev => ({ ...prev, lahan_id: value }))}
                        >
                          <SelectTrigger id="lahan" className={`bg-background ${harvestErrors.lahan_id ? "border-destructive" : ""}`}>
                            <SelectValue placeholder="Pilih lahan" />
                          </SelectTrigger>
                          <SelectContent className="bg-background">
                            {lands.map((land) => {
                              const farmer = land.petani_id ? farmers.find(f => f.id === land.petani_id) : null;
                              return (
                                <SelectItem key={land.id} value={land.id}>
                                  {land.nama_lahan} {farmer ? `- ${farmer.nama}` : ""}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                        {harvestErrors.lahan_id && (
                          <p className="text-sm text-destructive mt-1">{harvestErrors.lahan_id}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="tanggal">Tanggal Panen</Label>
                        <Input
                          id="tanggal"
                          type="date"
                          value={harvestForm.tanggal_panen}
                          onChange={(e) => setHarvestForm(prev => ({ ...prev, tanggal_panen: e.target.value }))}
                          className={harvestErrors.tanggal_panen ? "border-destructive" : ""}
                        />
                        {harvestErrors.tanggal_panen && (
                          <p className="text-sm text-destructive mt-1">{harvestErrors.tanggal_panen}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="jumlah">Jumlah (kg)</Label>
                        <Input
                          id="jumlah"
                          type="number"
                          step="0.1"
                          min="0"
                          value={harvestForm.jumlah_kg}
                          onChange={(e) => setHarvestForm(prev => ({ ...prev, jumlah_kg: e.target.value }))}
                          placeholder="0"
                          className={harvestErrors.jumlah_kg ? "border-destructive" : ""}
                        />
                        {harvestErrors.jumlah_kg && (
                          <p className="text-sm text-destructive mt-1">{harvestErrors.jumlah_kg}</p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="catatan-panen">Catatan (Opsional)</Label>
                        <Textarea
                          id="catatan-panen"
                          value={harvestForm.catatan}
                          onChange={(e) => setHarvestForm(prev => ({ ...prev, catatan: e.target.value }))}
                          placeholder="Catatan tambahan (opsional)"
                          rows={3}
                          className={harvestErrors.catatan ? "border-destructive" : ""}
                        />
                        {harvestErrors.catatan && (
                          <p className="text-sm text-destructive mt-1">{harvestErrors.catatan}</p>
                        )}
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setHarvestDialogOpen(false);
                          }}
                        >
                          Batal
                        </Button>
                        <Button onClick={handleAddHarvest}>
                          Simpan
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Lahan</TableHead>
                      <TableHead>Petani</TableHead>
                      <TableHead>Jumlah (kg)</TableHead>
                      <TableHead>Catatan</TableHead>
                      <TableHead>Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {harvests.map((harvest) => {
                      const land = lands.find(l => l.id === harvest.lahan_id);
                      const farmer = land?.petani_id ? farmers.find(f => f.id === land.petani_id) : null;
                      return (
                        <TableRow key={harvest.id}>
                          <TableCell>
                            {new Date(harvest.tanggal_panen).toLocaleDateString('id-ID', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </TableCell>
                          <TableCell className="font-medium">{land?.nama_lahan || "-"}</TableCell>
                          <TableCell>{farmer?.nama || "-"}</TableCell>
                          <TableCell>{harvest.jumlah_kg} kg</TableCell>
                          <TableCell className="max-w-xs truncate">{harvest.catatan || "-"}</TableCell>
                          <TableCell>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Hapus Data Panen</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Apakah Anda yakin ingin menghapus data panen ini? Aksi ini tidak dapat dibatalkan.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Batal</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteHarvest(harvest.id)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Hapus
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <StatisticsChart lands={lands} farmers={farmers} harvests={harvests} />
          </div>
        )}

        {/* Company Profile Tab */}
        {activeTab === "profile" && (
          <Card className="shadow-gentle border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Profil Perusahaan</CardTitle>
                <CardDescription>Kelola informasi perusahaan</CardDescription>
              </div>
              <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => setProfileDialogOpen(true)}
                    className="bg-gradient-organic shadow-organic hover:shadow-warm"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profil
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Edit Profil Perusahaan</DialogTitle>
                    <DialogDescription>
                      Perbarui informasi profil perusahaan
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="nama-perusahaan">Nama Perusahaan</Label>
                      <Input
                        id="nama-perusahaan"
                        value={profileForm.nama_perusahaan}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, nama_perusahaan: e.target.value }))}
                        className={profileErrors.nama_perusahaan ? "border-destructive" : ""}
                      />
                      {profileErrors.nama_perusahaan && (
                        <p className="text-sm text-destructive mt-1">{profileErrors.nama_perusahaan}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="deskripsi-perusahaan">Deskripsi (Opsional)</Label>
                      <Textarea
                        id="deskripsi-perusahaan"
                        rows={3}
                        value={profileForm.deskripsi}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, deskripsi: e.target.value }))}
                        className={profileErrors.deskripsi ? "border-destructive" : ""}
                      />
                      {profileErrors.deskripsi && (
                        <p className="text-sm text-destructive mt-1">{profileErrors.deskripsi}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="alamat-perusahaan">Alamat (Opsional)</Label>
                      <Textarea
                        id="alamat-perusahaan"
                        rows={2}
                        value={profileForm.alamat}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, alamat: e.target.value }))}
                        className={profileErrors.alamat ? "border-destructive" : ""}
                      />
                      {profileErrors.alamat && (
                        <p className="text-sm text-destructive mt-1">{profileErrors.alamat}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="kontak-perusahaan">Kontak (Opsional)</Label>
                      <Input
                        id="kontak-perusahaan"
                        value={profileForm.kontak}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, kontak: e.target.value }))}
                        placeholder="email@domain.com | +62 xxx-xxxx-xxxx"
                        className={profileErrors.kontak ? "border-destructive" : ""}
                      />
                      {profileErrors.kontak && (
                        <p className="text-sm text-destructive mt-1">{profileErrors.kontak}</p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="logo-perusahaan">Upload Logo (Opsional, max 5MB)</Label>
                      <Input
                        id="logo-perusahaan"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                        className={profileErrors.logo ? "border-destructive" : ""}
                      />
                      {profileErrors.logo && (
                        <p className="text-sm text-destructive mt-1">{profileErrors.logo}</p>
                      )}
                      {profileForm.logo_url && (
                        <div className="mt-2">
                          <img 
                            src={profileForm.logo_url} 
                            alt="Logo Preview" 
                            className="w-20 h-20 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => setProfileDialogOpen(false)}
                      >
                        Batal
                      </Button>
                      <Button
                        onClick={handleUpdateProfile}
                        className="bg-gradient-organic"
                        disabled={loading}
                      >
                        Simpan
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {profile ? (
                <div className="space-y-6">
                  <div className="flex items-start space-x-6">
                    <div className="flex-shrink-0">
                      {profile.logo_url ? (
                        <img 
                          src={profile.logo_url} 
                          alt="Company Logo"
                          className="w-24 h-24 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center border">
                          <Building className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          {profile.nama_perusahaan}
                        </h3>
                      </div>
                      {profile.deskripsi && (
                        <div>
                          <Label className="text-sm text-muted-foreground">Deskripsi</Label>
                          <p className="text-foreground mt-1">{profile.deskripsi}</p>
                        </div>
                      )}
                      {profile.alamat && (
                        <div>
                          <Label className="text-sm text-muted-foreground">Alamat</Label>
                          <p className="text-foreground mt-1">{profile.alamat}</p>
                        </div>
                      )}
                      {profile.kontak && (
                        <div>
                          <Label className="text-sm text-muted-foreground">Kontak</Label>
                          <p className="text-foreground mt-1">{profile.kontak}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Belum ada profil perusahaan. Klik "Edit Profil" untuk menambahkan.</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Labels Tab */}
        {activeTab === "labels" && (
          <LabelManagement />
        )}

        {/* Public Profile Settings Tab */}
        {activeTab === "public-profile" && (
          <PublicProfileSettings />
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Card className="shadow-gentle border-border/50">
            <CardHeader>
              <CardTitle className="text-foreground">Statistik</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Petani:</span>
                  <span className="font-semibold text-foreground">{farmers.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Lahan:</span>
                  <span className="font-semibold text-foreground">{lands.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Produk:</span>
                  <span className="font-semibold text-foreground">{products.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />

      {/* Row-camera shortcut: preselected farmer / land photo capture */}
      {cameraTarget && (
        <GPSMapCamera
          key={`${cameraTarget.kind}-${cameraTarget.id}`}
          open
          onOpenChange={(v) => {
            if (!v) setCameraTarget(null);
          }}
          onSaved={() => {
            refetchFarmers();
            refetchLands();
            refetchPhotos();
          }}
          defaultTipe={cameraTarget.kind === "petani" ? "rumah" : "lahan"}
          defaultFarmerId={
            cameraTarget.kind === "petani"
              ? cameraTarget.id
              : lands.find((l) => l.id === cameraTarget.id)?.petani_id || undefined
          }
          defaultLandId={cameraTarget.kind === "lahan" ? cameraTarget.id : undefined}
        />
      )}

      {/* QR Preview Dialog */}
      {qrPreviewFarmer && (
        <QRPreviewDialog
          open={qrPreviewOpen}
          onOpenChange={setQrPreviewOpen}
          farmerId={qrPreviewFarmer.id}
          farmerName={qrPreviewFarmer.nama}
          farmerCode={qrPreviewFarmer.kode_petani}
        />
      )}
    </div>
  );
};

export default AdminDashboard;