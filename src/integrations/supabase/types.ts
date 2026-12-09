export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      afl_master: {
        Row: {
          ada_foto_ktp: boolean
          ada_foto_pelatihan: boolean
          ada_foto_rumah: boolean
          alamat: string | null
          alamat_rumah: string | null
          estimasi_panen_kg: number | null
          is_organic: boolean | null
          jumlah_lahan: number
          jumlah_pohon_dideres: number | null
          kekurangan: string[]
          kode_petani: string
          koordinat_lat: number | null
          koordinat_lng: number | null
          lahan: NonNullable<Json>
          nama: string
          petani_id: string
          rata_rata_panen: number | null
          regulasi: string | null
          siap_afl: boolean
          skor: number
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          ada_foto_ktp?: boolean
          ada_foto_pelatihan?: boolean
          ada_foto_rumah?: boolean
          alamat?: string | null
          alamat_rumah?: string | null
          estimasi_panen_kg?: number | null
          is_organic?: boolean | null
          jumlah_lahan?: number
          jumlah_pohon_dideres?: number | null
          kekurangan?: string[]
          kode_petani: string
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          lahan?: NonNullable<Json>
          nama: string
          petani_id: string
          rata_rata_panen?: number | null
          regulasi?: string | null
          siap_afl?: boolean
          skor?: number
          synced_at?: string
        }
        Update: {
          ada_foto_ktp?: boolean
          ada_foto_pelatihan?: boolean
          ada_foto_rumah?: boolean
          alamat?: string | null
          alamat_rumah?: string | null
          estimasi_panen_kg?: number | null
          is_organic?: boolean | null
          jumlah_lahan?: number
          jumlah_pohon_dideres?: number | null
          kekurangan?: string[]
          kode_petani?: string
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          lahan?: NonNullable<Json>
          nama?: string
          petani_id?: string
          rata_rata_panen?: number | null
          regulasi?: string | null
          siap_afl?: boolean
          skor?: number
          synced_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "afl_master_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: true
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      auditor_access_log: {
        Row: {
          accessed_at: string
          email: string | null
          event: string
          id: string
          ip: string | null
          path: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accessed_at?: string
          email?: string | null
          event?: string
          id?: string
          ip?: string | null
          path: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          accessed_at?: string
          email?: string | null
          event?: string
          id?: string
          ip?: string | null
          path?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      auditor_route_history: {
        Row: {
          created_at: string
          dest_code: string | null
          dest_label: string | null
          dest_lat: number | null
          dest_lng: number | null
          distance_meters: number | null
          duration_seconds: number | null
          email: string | null
          id: string
          origin_label: string | null
          origin_lat: number | null
          origin_lng: number | null
          travel_mode: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dest_code?: string | null
          dest_label?: string | null
          dest_lat?: number | null
          dest_lng?: number | null
          distance_meters?: number | null
          duration_seconds?: number | null
          email?: string | null
          id?: string
          origin_label?: string | null
          origin_lat?: number | null
          origin_lng?: number | null
          travel_mode?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          dest_code?: string | null
          dest_label?: string | null
          dest_lat?: number | null
          dest_lng?: number | null
          distance_meters?: number | null
          duration_seconds?: number | null
          email?: string | null
          id?: string
          origin_label?: string | null
          origin_lat?: number | null
          origin_lng?: number | null
          travel_mode?: string | null
          user_id?: string
        }
        Relationships: []
      }
      batch_panen: {
        Row: {
          batch_number: string
          created_at: string | null
          detail_petani: Json | null
          harga_per_kg: number | null
          id: string
          is_organic: boolean | null
          jumlah_kg: number
          kondisi: string | null
          kualitas: Database["public"]["Enums"]["quality_grade"] | null
          lahan_id: string | null
          pengepul_ids: string[] | null
          petani_id: string
          status: Database["public"]["Enums"]["batch_status"] | null
          tanggal_penerimaan: string
          total_harga: number | null
          updated_at: string | null
          warna_produk: string | null
        }
        ComputedFields: never
        Insert: {
          batch_number: string
          created_at?: string | null
          detail_petani?: Json | null
          harga_per_kg?: number | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg: number
          kondisi?: string | null
          kualitas?: Database["public"]["Enums"]["quality_grade"] | null
          lahan_id?: string | null
          pengepul_ids?: string[] | null
          petani_id: string
          status?: Database["public"]["Enums"]["batch_status"] | null
          tanggal_penerimaan?: string
          total_harga?: never
          updated_at?: string | null
          warna_produk?: string | null
        }
        Update: {
          batch_number?: string
          created_at?: string | null
          detail_petani?: Json | null
          harga_per_kg?: number | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg?: number
          kondisi?: string | null
          kualitas?: Database["public"]["Enums"]["quality_grade"] | null
          lahan_id?: string | null
          pengepul_ids?: string[] | null
          petani_id?: string
          status?: Database["public"]["Enums"]["batch_status"] | null
          tanggal_penerimaan?: string
          total_harga?: never
          updated_at?: string | null
          warna_produk?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "batch_panen_lahan_id_fkey"
            columns: ["lahan_id"]
            isOneToOne: false
            referencedRelation: "lahan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "batch_panen_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: false
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      changelog: {
        Row: {
          changes: NonNullable<Json>
          created_at: string | null
          id: string
          is_latest: boolean | null
          judul: string
          tanggal: string
          updated_at: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          changes?: NonNullable<Json>
          created_at?: string | null
          id?: string
          is_latest?: boolean | null
          judul: string
          tanggal?: string
          updated_at?: string | null
          version: string
        }
        Update: {
          changes?: NonNullable<Json>
          created_at?: string | null
          id?: string
          is_latest?: boolean | null
          judul?: string
          tanggal?: string
          updated_at?: string | null
          version?: string
        }
        Relationships: []
      }
      dokumen_review: {
        Row: {
          created_at: string
          foto_id: string
          hasil: NonNullable<Json>
          id: string
          model: string | null
          reviewed_by: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          foto_id: string
          hasil: NonNullable<Json>
          id?: string
          model?: string | null
          reviewed_by?: string | null
          verdict?: string | null
        }
        Update: {
          created_at?: string
          foto_id?: string
          hasil?: NonNullable<Json>
          id?: string
          model?: string | null
          reviewed_by?: string | null
          verdict?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dokumen_review_foto_id_fkey"
            columns: ["foto_id"]
            isOneToOne: false
            referencedRelation: "foto_lahan"
            referencedColumns: ["id"]
          },
        ]
      }
      estimasi_panen: {
        Row: {
          catatan: string | null
          created_at: string
          data_panen: NonNullable<Json>
          data_penjualan: NonNullable<Json>
          data_petani: NonNullable<Json>
          id: string
          nama_estimasi: string
          pengaturan_petani: Json | null
          tanggal_mulai: string
          tanggal_selesai: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          catatan?: string | null
          created_at?: string
          data_panen: NonNullable<Json>
          data_penjualan: NonNullable<Json>
          data_petani: NonNullable<Json>
          id?: string
          nama_estimasi: string
          pengaturan_petani?: Json | null
          tanggal_mulai: string
          tanggal_selesai: string
          updated_at?: string
        }
        Update: {
          catatan?: string | null
          created_at?: string
          data_panen?: NonNullable<Json>
          data_penjualan?: NonNullable<Json>
          data_petani?: NonNullable<Json>
          id?: string
          nama_estimasi?: string
          pengaturan_petani?: Json | null
          tanggal_mulai?: string
          tanggal_selesai?: string
          updated_at?: string
        }
        Relationships: []
      }
      foto_lahan: {
        Row: {
          akurasi_catatan: string | null
          akurasi_meter: number | null
          akurasi_skor: number | null
          alamat: string | null
          catatan: string | null
          created_at: string
          created_by: string | null
          created_by_email: string | null
          file_path: string
          file_url: string
          id: string
          judul: string | null
          kode: string | null
          koordinat_lat: number | null
          koordinat_lng: number | null
          lahan_id: string | null
          nama_petani: string | null
          petani_id: string | null
          plus_code: string | null
          taken_at: string
          tampilkan_waktu: boolean
          tipe: string
          updated_at: string
          updated_by: string | null
          updated_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          akurasi_catatan?: string | null
          akurasi_meter?: number | null
          akurasi_skor?: number | null
          alamat?: string | null
          catatan?: string | null
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          file_path: string
          file_url: string
          id?: string
          judul?: string | null
          kode?: string | null
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          lahan_id?: string | null
          nama_petani?: string | null
          petani_id?: string | null
          plus_code?: string | null
          taken_at?: string
          tampilkan_waktu?: boolean
          tipe?: string
          updated_at?: string
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Update: {
          akurasi_catatan?: string | null
          akurasi_meter?: number | null
          akurasi_skor?: number | null
          alamat?: string | null
          catatan?: string | null
          created_at?: string
          created_by?: string | null
          created_by_email?: string | null
          file_path?: string
          file_url?: string
          id?: string
          judul?: string | null
          kode?: string | null
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          lahan_id?: string | null
          nama_petani?: string | null
          petani_id?: string | null
          plus_code?: string | null
          taken_at?: string
          tampilkan_waktu?: boolean
          tipe?: string
          updated_at?: string
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "foto_lahan_lahan_id_fkey"
            columns: ["lahan_id"]
            isOneToOne: false
            referencedRelation: "lahan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "foto_lahan_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: false
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      foto_lahan_riwayat: {
        Row: {
          aksi: string
          changed_at: string
          changed_by: string | null
          changed_by_email: string | null
          foto_id: string
          id: string
          perubahan: Json | null
          snapshot: NonNullable<Json>
          versi: number
        }
        ComputedFields: never
        Insert: {
          aksi: string
          changed_at?: string
          changed_by?: string | null
          changed_by_email?: string | null
          foto_id: string
          id?: string
          perubahan?: Json | null
          snapshot: NonNullable<Json>
          versi?: number
        }
        Update: {
          aksi?: string
          changed_at?: string
          changed_by?: string | null
          changed_by_email?: string | null
          foto_id?: string
          id?: string
          perubahan?: Json | null
          snapshot?: NonNullable<Json>
          versi?: number
        }
        Relationships: []
      }
      gudang_stok: {
        Row: {
          batch_id: string
          catatan: string | null
          created_at: string | null
          id: string
          is_organic: boolean | null
          jumlah_kg: number
          kelembaban: number | null
          kondisi_penyimpanan: string | null
          lokasi_gudang: string
          rak_posisi: string | null
          status: string | null
          suhu_gudang: number | null
          tanggal_keluar: string | null
          tanggal_masuk: string
          tipe_stok: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          catatan?: string | null
          created_at?: string | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg: number
          kelembaban?: number | null
          kondisi_penyimpanan?: string | null
          lokasi_gudang?: string
          rak_posisi?: string | null
          status?: string | null
          suhu_gudang?: number | null
          tanggal_keluar?: string | null
          tanggal_masuk?: string
          tipe_stok?: string | null
          updated_at?: string | null
        }
        Update: {
          batch_id?: string
          catatan?: string | null
          created_at?: string | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg?: number
          kelembaban?: number | null
          kondisi_penyimpanan?: string | null
          lokasi_gudang?: string
          rak_posisi?: string | null
          status?: string | null
          suhu_gudang?: number | null
          tanggal_keluar?: string | null
          tanggal_masuk?: string
          tipe_stok?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gudang_stok_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_panen"
            referencedColumns: ["id"]
          },
        ]
      }
      konten_website: {
        Row: {
          aktif: boolean | null
          created_at: string | null
          gambar_url: string | null
          id: string
          judul: string | null
          konten: string | null
          section: string
          updated_at: string | null
          urutan: number | null
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean | null
          created_at?: string | null
          gambar_url?: string | null
          id?: string
          judul?: string | null
          konten?: string | null
          section: string
          updated_at?: string | null
          urutan?: number | null
        }
        Update: {
          aktif?: boolean | null
          created_at?: string | null
          gambar_url?: string | null
          id?: string
          judul?: string | null
          konten?: string | null
          section?: string
          updated_at?: string | null
          urutan?: number | null
        }
        Relationships: []
      }
      label_settings: {
        Row: {
          background_end: string | null
          background_start: string | null
          created_at: string | null
          custom_fields: Json | null
          font_family: string | null
          id: string
          petani_id: string | null
          primary_color: string | null
          template: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          background_end?: string | null
          background_start?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          font_family?: string | null
          id?: string
          petani_id?: string | null
          primary_color?: string | null
          template?: string | null
          updated_at?: string | null
        }
        Update: {
          background_end?: string | null
          background_start?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          font_family?: string | null
          id?: string
          petani_id?: string | null
          primary_color?: string | null
          template?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "label_settings_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: true
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      lahan: {
        Row: {
          created_at: string | null
          created_by: string | null
          created_by_email: string | null
          estimasi_panen_kg: number | null
          id: string
          is_organic: boolean | null
          jenis_tanah: string | null
          jumlah_pohon_dideres: number | null
          jumlah_pohon_kelapa: number | null
          koordinat: string | null
          lokasi: string | null
          luas: number | null
          nama_lahan: string
          nama_pemilik_lahan: string | null
          petani_id: string | null
          status: string | null
          updated_at: string | null
          updated_by: string | null
          updated_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          created_by_email?: string | null
          estimasi_panen_kg?: number | null
          id?: string
          is_organic?: boolean | null
          jenis_tanah?: string | null
          jumlah_pohon_dideres?: number | null
          jumlah_pohon_kelapa?: number | null
          koordinat?: string | null
          lokasi?: string | null
          luas?: number | null
          nama_lahan: string
          nama_pemilik_lahan?: string | null
          petani_id?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          created_by_email?: string | null
          estimasi_panen_kg?: number | null
          id?: string
          is_organic?: boolean | null
          jenis_tanah?: string | null
          jumlah_pohon_dideres?: number | null
          jumlah_pohon_kelapa?: number | null
          koordinat?: string | null
          lokasi?: string | null
          luas?: number | null
          nama_lahan?: string
          nama_pemilik_lahan?: string | null
          petani_id?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lahan_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: false
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      log_penghapusan_batch: {
        Row: {
          alasan: string | null
          created_at: string
          daftar_terhapus: NonNullable<Json>
          dihapus_oleh: string | null
          id: string
          jumlah_dihapus: number
          ringkasan_cascade: NonNullable<Json>
          tipe: string
        }
        ComputedFields: never
        Insert: {
          alasan?: string | null
          created_at?: string
          daftar_terhapus?: NonNullable<Json>
          dihapus_oleh?: string | null
          id?: string
          jumlah_dihapus?: number
          ringkasan_cascade?: NonNullable<Json>
          tipe: string
        }
        Update: {
          alasan?: string | null
          created_at?: string
          daftar_terhapus?: NonNullable<Json>
          dihapus_oleh?: string | null
          id?: string
          jumlah_dihapus?: number
          ringkasan_cascade?: NonNullable<Json>
          tipe?: string
        }
        Relationships: []
      }
      panen: {
        Row: {
          catatan: string | null
          created_at: string | null
          id: string
          jumlah_kg: number
          kualitas: string | null
          lahan_id: string | null
          petani_id: string | null
          tanggal_panen: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          catatan?: string | null
          created_at?: string | null
          id?: string
          jumlah_kg: number
          kualitas?: string | null
          lahan_id?: string | null
          petani_id?: string | null
          tanggal_panen: string
          updated_at?: string | null
        }
        Update: {
          catatan?: string | null
          created_at?: string | null
          id?: string
          jumlah_kg?: number
          kualitas?: string | null
          lahan_id?: string | null
          petani_id?: string | null
          tanggal_panen?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "panen_lahan_id_fkey"
            columns: ["lahan_id"]
            isOneToOne: false
            referencedRelation: "lahan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "panen_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: false
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      pengambilan_koperasi: {
        Row: {
          batch_id: string | null
          catatan: string | null
          created_at: string | null
          detail_petani: Json | null
          id: string
          is_organic: boolean | null
          jumlah_kg: number
          lot_number: string | null
          pengepul_id: string
          tanggal_ambil: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          catatan?: string | null
          created_at?: string | null
          detail_petani?: Json | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg: number
          lot_number?: string | null
          pengepul_id: string
          tanggal_ambil?: string
          updated_at?: string | null
        }
        Update: {
          batch_id?: string | null
          catatan?: string | null
          created_at?: string | null
          detail_petani?: Json | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg?: number
          lot_number?: string | null
          pengepul_id?: string
          tanggal_ambil?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pengambilan_koperasi_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_panen"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pengambilan_koperasi_pengepul_id_fkey"
            columns: ["pengepul_id"]
            isOneToOne: false
            referencedRelation: "pengepul"
            referencedColumns: ["id"]
          },
        ]
      }
      pengepul: {
        Row: {
          alamat: string | null
          created_at: string | null
          harga_beli: number
          id: string
          kode_pengepul: string
          nama: string
          no_telepon: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          created_at?: string | null
          harga_beli?: number
          id?: string
          kode_pengepul: string
          nama: string
          no_telepon?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          harga_beli?: number
          id?: string
          kode_pengepul?: string
          nama?: string
          no_telepon?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      pengolahan_dokumen: {
        Row: {
          batch_id: string
          catatan: string | null
          created_at: string | null
          file_url: string | null
          id: string
          jenis_dokumen: string
          masa_berlaku: string | null
          nomor_dokumen: string
          penerbit: string | null
          status: string | null
          tanggal_dokumen: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          catatan?: string | null
          created_at?: string | null
          file_url?: string | null
          id?: string
          jenis_dokumen: string
          masa_berlaku?: string | null
          nomor_dokumen: string
          penerbit?: string | null
          status?: string | null
          tanggal_dokumen?: string
          updated_at?: string | null
        }
        Update: {
          batch_id?: string
          catatan?: string | null
          created_at?: string | null
          file_url?: string | null
          id?: string
          jenis_dokumen?: string
          masa_berlaku?: string | null
          nomor_dokumen?: string
          penerbit?: string | null
          status?: string | null
          tanggal_dokumen?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pengolahan_dokumen_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_panen"
            referencedColumns: ["id"]
          },
        ]
      }
      penjualan: {
        Row: {
          alamat_pembeli: string | null
          batch_id: string
          catatan: string | null
          created_at: string | null
          harga_per_kg: number
          id: string
          jumlah_kg: number
          metode_pembayaran: string | null
          nomor_invoice: string
          pembeli: string
          status_pembayaran: string | null
          tanggal_kirim: string | null
          tanggal_penjualan: string
          total_harga: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alamat_pembeli?: string | null
          batch_id: string
          catatan?: string | null
          created_at?: string | null
          harga_per_kg: number
          id?: string
          jumlah_kg: number
          metode_pembayaran?: string | null
          nomor_invoice: string
          pembeli: string
          status_pembayaran?: string | null
          tanggal_kirim?: string | null
          tanggal_penjualan?: string
          total_harga?: never
          updated_at?: string | null
        }
        Update: {
          alamat_pembeli?: string | null
          batch_id?: string
          catatan?: string | null
          created_at?: string | null
          harga_per_kg?: number
          id?: string
          jumlah_kg?: number
          metode_pembayaran?: string | null
          nomor_invoice?: string
          pembeli?: string
          status_pembayaran?: string | null
          tanggal_kirim?: string | null
          tanggal_penjualan?: string
          total_harga?: never
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "penjualan_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_panen"
            referencedColumns: ["id"]
          },
        ]
      }
      penjualan_petani: {
        Row: {
          catatan: string | null
          created_at: string | null
          harga_per_kg: number
          id: string
          is_organic: boolean | null
          jumlah_kg: number
          kualitas: string | null
          pengepul_id: string
          petani_id: string
          tanggal_jual: string
          total_harga: number | null
          updated_at: string | null
          warna_produk: string | null
        }
        ComputedFields: never
        Insert: {
          catatan?: string | null
          created_at?: string | null
          harga_per_kg: number
          id?: string
          is_organic?: boolean | null
          jumlah_kg: number
          kualitas?: string | null
          pengepul_id: string
          petani_id: string
          tanggal_jual?: string
          total_harga?: never
          updated_at?: string | null
          warna_produk?: string | null
        }
        Update: {
          catatan?: string | null
          created_at?: string | null
          harga_per_kg?: number
          id?: string
          is_organic?: boolean | null
          jumlah_kg?: number
          kualitas?: string | null
          pengepul_id?: string
          petani_id?: string
          tanggal_jual?: string
          total_harga?: never
          updated_at?: string | null
          warna_produk?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "penjualan_petani_pengepul_id_fkey"
            columns: ["pengepul_id"]
            isOneToOne: false
            referencedRelation: "pengepul"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "penjualan_petani_petani_id_fkey"
            columns: ["petani_id"]
            isOneToOne: false
            referencedRelation: "petani"
            referencedColumns: ["id"]
          },
        ]
      }
      petani: {
        Row: {
          alamat: string | null
          alamat_rumah: string | null
          created_at: string | null
          created_by: string | null
          created_by_email: string | null
          estimasi_panen_kg: number | null
          foto_url: string | null
          id: string
          is_organic: boolean | null
          jumlah_pohon_dideres: number | null
          kode_petani: string
          koordinat_lat: number | null
          koordinat_lng: number | null
          logo_url: string | null
          nama: string
          no_telepon: string | null
          pengepul_id: string | null
          rata_rata_panen: number | null
          regulasi: string | null
          status: string | null
          tanggal_bergabung: string | null
          updated_at: string | null
          updated_by: string | null
          updated_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          alamat_rumah?: string | null
          created_at?: string | null
          created_by?: string | null
          created_by_email?: string | null
          estimasi_panen_kg?: number | null
          foto_url?: string | null
          id?: string
          is_organic?: boolean | null
          jumlah_pohon_dideres?: number | null
          kode_petani: string
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          logo_url?: string | null
          nama: string
          no_telepon?: string | null
          pengepul_id?: string | null
          rata_rata_panen?: number | null
          regulasi?: string | null
          status?: string | null
          tanggal_bergabung?: string | null
          updated_at?: string | null
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Update: {
          alamat?: string | null
          alamat_rumah?: string | null
          created_at?: string | null
          created_by?: string | null
          created_by_email?: string | null
          estimasi_panen_kg?: number | null
          foto_url?: string | null
          id?: string
          is_organic?: boolean | null
          jumlah_pohon_dideres?: number | null
          kode_petani?: string
          koordinat_lat?: number | null
          koordinat_lng?: number | null
          logo_url?: string | null
          nama?: string
          no_telepon?: string | null
          pengepul_id?: string | null
          rata_rata_panen?: number | null
          regulasi?: string | null
          status?: string | null
          tanggal_bergabung?: string | null
          updated_at?: string | null
          updated_by?: string | null
          updated_by_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "petani_pengepul_id_fkey"
            columns: ["pengepul_id"]
            isOneToOne: false
            referencedRelation: "pengepul"
            referencedColumns: ["id"]
          },
        ]
      }
      produk: {
        Row: {
          aktif: boolean | null
          created_at: string
          deskripsi: string | null
          gambar_url: string | null
          harga: number | null
          id: string
          kategori: string | null
          nama: string
          stok: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aktif?: boolean | null
          created_at?: string
          deskripsi?: string | null
          gambar_url?: string | null
          harga?: number | null
          id?: string
          kategori?: string | null
          nama: string
          stok?: number | null
          updated_at?: string
        }
        Update: {
          aktif?: boolean | null
          created_at?: string
          deskripsi?: string | null
          gambar_url?: string | null
          harga?: number | null
          id?: string
          kategori?: string | null
          nama?: string
          stok?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      profil_perusahaan: {
        Row: {
          alamat: string | null
          created_at: string | null
          custom_fields: Json | null
          deskripsi: string | null
          id: string
          identity_label_font_family: string | null
          identity_label_primary_color: string | null
          identity_label_settings: Json | null
          kontak: string | null
          label_background_end: string | null
          label_background_start: string | null
          label_font_family: string | null
          label_primary_color: string | null
          label_template: string | null
          logo_url: string | null
          nama_perusahaan: string
          production_url: string | null
          qr_error_correction: string | null
          qr_logo_size: number | null
          qr_logo_url: string | null
          qr_size: number | null
          template_settings: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alamat?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          deskripsi?: string | null
          id?: string
          identity_label_font_family?: string | null
          identity_label_primary_color?: string | null
          identity_label_settings?: Json | null
          kontak?: string | null
          label_background_end?: string | null
          label_background_start?: string | null
          label_font_family?: string | null
          label_primary_color?: string | null
          label_template?: string | null
          logo_url?: string | null
          nama_perusahaan: string
          production_url?: string | null
          qr_error_correction?: string | null
          qr_logo_size?: number | null
          qr_logo_url?: string | null
          qr_size?: number | null
          template_settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          alamat?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          deskripsi?: string | null
          id?: string
          identity_label_font_family?: string | null
          identity_label_primary_color?: string | null
          identity_label_settings?: Json | null
          kontak?: string | null
          label_background_end?: string | null
          label_background_start?: string | null
          label_font_family?: string | null
          label_primary_color?: string | null
          label_template?: string | null
          logo_url?: string | null
          nama_perusahaan?: string
          production_url?: string | null
          qr_error_correction?: string | null
          qr_logo_size?: number | null
          qr_logo_url?: string | null
          qr_size?: number | null
          template_settings?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      proses_pengeringan: {
        Row: {
          batch_id: string
          catatan: string | null
          created_at: string | null
          detail_petani: Json | null
          durasi_jam: number | null
          id: string
          is_organic: boolean | null
          jumlah_kg_sebelum: number
          jumlah_kg_sesudah: number | null
          kadar_air_akhir: number | null
          kadar_air_awal: number | null
          lot_number: string | null
          operator: string | null
          penyusutan_kg: number | null
          qc_off: number | null
          status: string | null
          suhu_oven: number | null
          susut_persen: number | null
          susut_qc_off_persen: number | null
          tanggal_mulai: string
          tanggal_selesai: string | null
          total_kering: number | null
          total_kering_packing: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          batch_id: string
          catatan?: string | null
          created_at?: string | null
          detail_petani?: Json | null
          durasi_jam?: number | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg_sebelum: number
          jumlah_kg_sesudah?: number | null
          kadar_air_akhir?: number | null
          kadar_air_awal?: number | null
          lot_number?: string | null
          operator?: string | null
          penyusutan_kg?: never
          qc_off?: number | null
          status?: string | null
          suhu_oven?: number | null
          susut_persen?: number | null
          susut_qc_off_persen?: number | null
          tanggal_mulai?: string
          tanggal_selesai?: string | null
          total_kering?: number | null
          total_kering_packing?: number | null
          updated_at?: string | null
        }
        Update: {
          batch_id?: string
          catatan?: string | null
          created_at?: string | null
          detail_petani?: Json | null
          durasi_jam?: number | null
          id?: string
          is_organic?: boolean | null
          jumlah_kg_sebelum?: number
          jumlah_kg_sesudah?: number | null
          kadar_air_akhir?: number | null
          kadar_air_awal?: number | null
          lot_number?: string | null
          operator?: string | null
          penyusutan_kg?: never
          qc_off?: number | null
          status?: string | null
          suhu_oven?: number | null
          susut_persen?: number | null
          susut_qc_off_persen?: number | null
          tanggal_mulai?: string
          tanggal_selesai?: string | null
          total_kering?: number | null
          total_kering_packing?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proses_pengeringan_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "batch_panen"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      village_prefixes: {
        Row: {
          code: string
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_batch_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_invoice_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_kode_pengepul: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      latest_company_profile_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      refresh_afl_master: { Args: { _petani_id: string }; Returns: undefined }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "auditor"
        | "developer"
        | "pengawas"
        | "staf_lapang"
      batch_status:
        | "penerimaan"
        | "pengeringan"
        | "penyimpanan"
        | "pengolahan"
        | "penjualan"
        | "selesai"
      certification_type: "organik" | "konvensional"
      quality_grade: "premium" | "grade_a" | "grade_b" | "grade_c"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "user",
        "auditor",
        "developer",
        "pengawas",
        "staf_lapang",
      ],
      batch_status: [
        "penerimaan",
        "pengeringan",
        "penyimpanan",
        "pengolahan",
        "penjualan",
        "selesai",
      ],
      certification_type: ["organik", "konvensional"],
      quality_grade: ["premium", "grade_a", "grade_b", "grade_c"],
    },
  },
} as const
