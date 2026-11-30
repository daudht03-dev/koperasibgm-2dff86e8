import { expect, test } from "bun:test";
import { farmerSchema, landSchema } from "./validation-schemas";

test("farmer form accepts both requested AFL values without a phone number", () => {
  const result = farmerSchema.parse({ nama: "Petani AFL", kode_petani: "JLD001", alamat: "Desa", estimasi_panen_kg: "12.5", jumlah_pohon_dideres: "20" });
  expect(result.estimasi_panen_kg).toBe("12.5");
  expect(result.jumlah_pohon_dideres).toBe("20");
  expect(result.no_telepon).toBeUndefined();
});

test("land form accepts all four requested AFL values without a land address", () => {
  const result = landSchema.parse({ nama_lahan: "JLD001A", nama_pemilik_lahan: "Pemilik AFL", jumlah_pohon_kelapa: "30", jumlah_pohon_dideres: "20", estimasi_panen_kg: "12.5" });
  expect(result.nama_pemilik_lahan).toBe("Pemilik AFL");
  expect(result.jumlah_pohon_kelapa).toBe("30");
  expect(result.jumlah_pohon_dideres).toBe("20");
  expect(result.estimasi_panen_kg).toBe("12.5");
  expect(result.lokasi).toBeUndefined();
});