/**
 * Approved Farmer List (AFL) export.
 * The main worksheet follows the uploaded Approved Farmer List template:
 * each land occupies one row beside its farmer and land-owner information.
 */
import JSZip from "jszip";
import type { Worksheet } from "exceljs";
import { EntityPhoto, photoFileName } from "@/hooks/use-entity-photos";
import aflTemplate from "@/assets/approved-farmer-list-template.xlsx.asset.json";

type AnyRow = Record<string, any>;
type CellValue = string | number | null;

const naturalSort = (a: string, b: string) =>
  (a || "").localeCompare(b || "", undefined, { numeric: true, sensitivity: "base" });

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
};

const numericOrBlank = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

export interface AFLWorkbookOptions {
  farmers: AnyRow[];
  lands: AnyRow[];
  photos?: EntityPhoto[];
}

export const buildApprovedFarmerListExcel = async ({
  farmers,
  lands,
  photos = [],
}: AFLWorkbookOptions): Promise<Blob> => {
  const [ExcelJS, response] = await Promise.all([
    import("exceljs"),
    fetch(aflTemplate.url),
  ]);
  if (!response.ok) throw new Error("Templat Approved Farmer List tidak dapat dimuat");

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await response.arrayBuffer());
  const worksheet = workbook.worksheets[0] as Worksheet | undefined;
  if (!worksheet) throw new Error("Templat Approved Farmer List tidak memiliki lembar kerja");
  worksheet.name = "Approved Farmer List";

  const templateRow = worksheet.getRow(11);
  const templateStyles = Array.from({ length: 35 }, (_, index) => ({
    ...templateRow.getCell(index + 1).style,
  }));
  for (let column = 1; column <= 35; column += 1) templateRow.getCell(column).value = null;

  const sortedFarmers = [...farmers].sort((a, b) => naturalSort(a.kode_petani, b.kode_petani));
  let rowNumber = 11;
  let farmerNumber = 0;
  let landNumber = 0;

  sortedFarmers.forEach((farmer) => {
    farmerNumber += 1;
    const farmerLands = lands
      .filter((land) => land.petani_id === farmer.id)
      .sort((a, b) => naturalSort(a.nama_lahan, b.nama_lahan));
    const rows: (AnyRow | null)[] = farmerLands.length ? farmerLands : [null];

    rows.forEach((land, landIndex) => {
      const row = worksheet.getRow(rowNumber);
      for (let column = 1; column <= 35; column += 1) {
        const cell = row.getCell(column);
        cell.style = { ...templateStyles[column - 1] };
        cell.value = null;
      }
      row.height = 36;

      if (!land) {
        row.getCell(4).value = farmerNumber;
        row.getCell(5).value = farmer.kode_petani;
        row.getCell(6).value = farmer.nama;
        row.getCell(7).value = farmer.alamat || null;
      } else {
        landNumber += 1;
        const coconutTrees = numericOrBlank(land.jumlah_pohon_kelapa);
        const tappedTrees = numericOrBlank(land.jumlah_pohon_dideres);
        const untappedTrees = coconutTrees !== null && tappedTrees !== null
          ? Math.max(coconutTrees - tappedTrees, 0)
          : null;
        const values: Record<number, CellValue> = {
          1: landNumber,
          2: land.nama_lahan || null,
          3: land.nama_pemilik_lahan || null,
          4: landIndex === 0 ? farmerNumber : null,
          5: farmer.kode_petani || null,
          6: farmer.nama || null,
          7: farmer.alamat || null,
          11: land.koordinat || null,
          12: "Kelapa",
          13: numericOrBlank(land.luas),
          14: numericOrBlank(land.luas),
          15: tappedTrees,
          16: untappedTrees,
          27: (land.is_organic ?? farmer.is_organic) ? "org" : "konv",
          34: numericOrBlank(land.estimasi_panen_kg),
        };
        Object.entries(values).forEach(([column, value]) => {
          row.getCell(Number(column)).value = value;
        });
      }

      row.getCell(7).alignment = { ...row.getCell(7).alignment, wrapText: true, vertical: "top" };
      row.getCell(3).alignment = { ...row.getCell(3).alignment, wrapText: true, vertical: "top" };
      row.commit();
      rowNumber += 1;
    });
  });

  worksheet.pageSetup.printArea = `A1:AI${Math.max(rowNumber - 1, 11)}`;

  if (photos.length) {
    const farmerById = new Map(sortedFarmers.map((farmer) => [farmer.id, farmer]));
    const landById = new Map(lands.map((land) => [land.id, land]));
    const attachments = workbook.addWorksheet("Lampiran Foto");
    attachments.columns = [
      { header: "Kode Petani", key: "farmerCode", width: 18 },
      { header: "Nama Petani", key: "farmerName", width: 28 },
      { header: "Kode Lahan", key: "landCode", width: 18 },
      { header: "Tipe Foto", key: "type", width: 16 },
      { header: "File Foto (dalam ZIP)", key: "file", width: 44 },
      { header: "Link Foto Sementara", key: "url", width: 60 },
    ];
    attachments.getRow(1).font = { name: "Arial", bold: true, color: { argb: "FFFFFFFF" } };
    attachments.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF548235" } };
    photos.forEach((photo) => {
      const farmer = photo.petani_id ? farmerById.get(photo.petani_id) : undefined;
      const land = photo.lahan_id ? landById.get(photo.lahan_id) : undefined;
      attachments.addRow({
        farmerCode: farmer?.kode_petani || photo.kode || "",
        farmerName: farmer?.nama || photo.nama_petani || "",
        landCode: land?.nama_lahan || "",
        type: photo.tipe,
        file: `foto/${photoFileName(photo)}`,
        url: photo.url || "",
      });
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
};

export const downloadApprovedFarmerListExcel = async (options: AFLWorkbookOptions) => {
  const blob = await buildApprovedFarmerListExcel(options);
  downloadBlob(blob, `Approved-Farmer-List-${new Date().toISOString().slice(0, 10)}.xlsx`);
};

export interface AFLOptions extends AFLWorkbookOptions {
  photos: EntityPhoto[];
  includePhotoFiles?: boolean;
  onProgress?: (done: number, total: number) => void;
}

export const exportAFL = async ({
  farmers,
  lands,
  photos,
  includePhotoFiles = true,
  onProgress,
}: AFLOptions) => {
  const zip = new JSZip();
  const folderName = `AFL-${new Date().toISOString().slice(0, 10)}`;
  const root = zip.folder(folderName);
  const photoDir = root?.folder("foto");
  if (!root || !photoDir) throw new Error("Gagal menyiapkan arsip AFL");

  const excel = await buildApprovedFarmerListExcel({ farmers, lands, photos });
  root.file("Approved-Farmer-List.xlsx", excel);
  root.file(
    "README.txt",
    [
      "Approved Farmer List (AFL)",
      `Dibuat: ${new Date().toLocaleString("id-ID")}`,
      `Jumlah petani: ${farmers.length}`,
      `Jumlah lahan: ${lands.length}`,
      `Jumlah foto: ${photos.length}`,
      "",
      "Isi paket:",
      "- Approved-Farmer-List.xlsx : tabel utama sesuai templat AFL dan lembar lampiran foto",
      "- foto/                   : lampiran foto (watermark GPS)",
      "",
      "Pada tabel utama, setiap lahan sejajar dengan petani dan nama pemilik lahannya.",
      "Kolom yang datanya belum tersedia di aplikasi dibiarkan kosong.",
      "Tautan foto bersifat sementara; gunakan folder foto untuk arsip permanen.",
    ].join("\n"),
  );

  if (includePhotoFiles) {
    const withUrl = photos.filter((photo) => photo.url);
    let done = 0;
    for (const photo of withUrl) {
      try {
        if (!photo.url) continue;
        const response = await fetch(photo.url);
        if (response.ok) photoDir.file(photoFileName(photo), await response.blob());
      } catch {
        // A photo that cannot be reached does not prevent the Excel export.
      }
      onProgress?.(++done, withUrl.length);
    }
  }

  downloadBlob(await zip.generateAsync({ type: "blob" }), `${folderName}.zip`);
};
