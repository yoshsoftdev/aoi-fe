# Kontrak UI/UX — aoi-fe

Versi 1.0 · 2026-12-17 · Status: berlaku untuk semua perubahan UI berikutnya.
Turunan dari `UI_AUDIT.md`. Kata **WAJIB / DILARANG / SEBAIKNYA** mengikat sesuai artinya.

---

## 0. Batas: API dibekukan

Pekerjaan UI/UX **DILARANG** mengubah kontrak dengan backend.

| Beku (jangan diubah) | Bebas diubah |
|---|---|
| `src/services/*.ts` — URL endpoint, method, payload, query param | `src/components/**` (kecuali pemanggilan service) |
| Tipe yang dikirim/diterima backend di `src/types/*` (nama field, bentuk, enum value) | `src/index.css`, `tailwind.config.js` |
| `src/hooks/useWebSocket.ts` — format pesan & event | Teks label, layout, gaya, state lokal UI |
| `aoi-be/**` seluruhnya | `index.html` (meta, favicon, `lang`) |
| Kunci query React Query yang dipakai untuk invalidasi | File mati yang tercantum di audit #15 (setelah dikonfirmasi) |

Aturan:
- Butuh data baru untuk UI? Turunkan di komponen dari respons yang ada. Jika benar-benar tidak ada, catat sebagai permintaan API terpisah — **bukan** bagian pekerjaan UI.
- Mapping tampilan (label enum, format angka) dilakukan di komponen, bukan dengan mengubah tipe.
- PR UI yang men-diff `services/`, `types/`, atau `aoi-be/` **WAJIB** ditolak.

---

## 1. Token desain

Sumber kebenaran tunggal: CSS variable HSL di `src/index.css`, diekspos lewat `tailwind.config.js`.

### 1.1 Tema
| Tema | Selector | Dipakai di |
|---|---|---|
| Default (gelap netral, aksen ungu) | `:root` | Semua view admin |
| IMC (gelap biru-teal, aksen hijau) | `.imc-theme` | View `imc` saja |

- `.dark` tidak dipakai → **SEBAIKNYA** dihapus. Tidak ada tema terang; kelas `bg-white`, `text-gray-900`, `bg-*-50` **DILARANG**.
- `color-scheme: dark` sudah dipasang pada `:root`.
- Pasangan `--primary` / `--primary-foreground` **WAJIB** ≥ 4.5:1. Nilai lama (`265 65% 65%` + putih) hanya 3.57:1 (terukur axe). Diperbaiki: `--primary: 265 65% 72%` + `--primary-foreground: 0 0% 9%` (teks gelap) → 6.47:1 untuk tombol, 4.80:1 untuk teks `text-primary` di atas `bg-primary/10`. Menggelapkan primary ke 55% justru menjatuhkan kasus kedua ke 2.53:1.

### 1.2 Token status (sudah ada sejak 2026-12-17)
Didefinisikan di `:root` dan `.imc-theme` (`src/index.css`), terdaftar di Tailwind sebagai `success` / `warning` / `danger` / `info` (mendukung `/opacity`). Angka kontras = teks/ikon di atas `bg-card` / di atas tint `/10`.

| Token | Makna | `:root` | `.imc-theme` | Kontras root · imc |
|---|---|---|---|---|
| `--success` | Online, normal, tersimpan | `142 60% 50%` | `160 100% 42%` | 6.19 · 5.79 |
| `--warning` | Connecting, mendekati threshold | `38 92% 58%` | `45 100% 55%` | 6.70 · 6.85 |
| `--danger` | Alarm, gagal, hapus | `0 85% 72%` | `0 85% 75%` | 5.06 · 4.82 |
| `--info` | Informasi netral | `210 85% 65%` | `190 90% 60%` | 5.13 · 6.23 |

- `--destructive` = `--danger` (merah terang) dengan `--destructive-foreground` gelap (sama seperti primary), karena `text-destructive` juga dipakai sebagai warna teks di atas latar gelap. Oranye hanya untuk `--warning`.
- Sudah dimigrasi: `status-badge.tsx`, `alarm-list.tsx`, `ui/toast.tsx`. Sisanya ikut aturan boy-scout §1.3.
- Pola pakai: latar `bg-<status>/10`, border `border-<status>/30`, teks/ikon `text-<status>`.

### 1.3 Larangan warna
- **DILARANG** kelas palet Tailwind mentah (`red-500`, `green-600`, `gray-300`, …) dan hex di komponen baru/yang disentuh. Pakai token.
- Kode lama dimigrasi saat file itu disentuh (boy-scout rule), tidak perlu big-bang.
- Status **DILARANG** dikomunikasikan hanya dengan warna: sertakan ikon atau teks.

### 1.4 Tipografi & spasi
- Font: system stack (tidak ada webfont). Ukuran: `text-xs` meta, `text-sm` isi/form, `text-lg` judul halaman, `text-2xl` judul state kosong/blocked.
- Semua nilai numerik realtime/tabel **WAJIB** `tabular-nums`.
- Radius: `rounded-md` kontrol, `rounded-lg` card/dialog.
- Padding halaman `p-6`; jarak antar section `space-y-6`; dalam card `gap-4`.

---

## 2. Komponen

- **WAJIB** pakai primitif `src/components/ui/*` (Button, Input, Select, Label, Card, Tabs, Switch, Dialog, Badge, Toast). `<input>`, `<select>`, `<button>` native dengan gaya sendiri **DILARANG** di kode baru.
- Varian Button: `default` = aksi utama (maks 1 per area), `outline`/`secondary` = sekunder, `ghost` = navigasi/toolbar, `destructive` = hapus/stop.
- Icon-only button (`size="icon"`) **WAJIB** `aria-label` berbahasa Indonesia; ikon dekoratif di samping teks **WAJIB** `aria-hidden="true"`.
- **Dialog** **WAJIB** memenuhi: `role="dialog"` + `aria-modal`, judul terhubung (`aria-labelledby`), tutup via Esc & klik overlay, focus trap, fokus kembali ke pemicu. Implementasi: bungkus `Dialog` dari paket `radix-ui` yang sudah terpasang, pertahankan API props `open`/`onOpenChange` sekarang agar pemanggil tidak berubah.
- `StatusBadge` adalah satu-satunya cara menampilkan status koneksi/perangkat, memakai token §1.2.

---

## 3. Layout & navigasi

- Shell: sidebar `w-64` + header `h-16` sticky + konten. Panel samping (log tester) maks `w-96`.
- Navigasi sidebar **WAJIB** elemen link (`NavLink` dari `react-router-dom`, sudah terpasang) dengan `aria-current="page"` untuk item aktif. Path tetap seperti sekarang: `/dashboard`, `/imc`, `/trend`, `/tester`, `/write`, `/workflow`, `/set-point`, `/write-log`, `/read-write`, `/http-parameter-read`.
- Judul & deskripsi halaman diambil dari satu tabel konfigurasi rute (bukan ternary bertingkat).
- Responsif minimum: ≥ 1280px penuh; 1024–1279px panel log jadi collapsible; < 1024px sidebar jadi overlay (tutup otomatis setelah navigasi). Tidak boleh ada scroll horizontal halaman; tabel lebar dibungkus `overflow-x-auto`.
- Collapse sidebar **DILARANG** menganimasikan `width` dengan `transition-all`; pakai `transform` atau tanpa animasi.

### 3.2 Template halaman (WAJIB — dari audit susunan)

Setiap view memakai salah satu dari 3 template. Tidak ada pola lain.

**Aturan umum semua template**
- Judul halaman hanya di header app (`h1` + deskripsi). Konten **DILARANG** mengulang judul yang sama sebagai `h2`. Nama menu sidebar = judul header (satu sumber: `NAV_ITEMS`).
- Area konten: padding `p-6` dari App, rata **kiri**. `mx-auto` / konten di tengah **DILARANG** (kecuali empty state).
- Bagian konten = `Card` dengan `CardTitle` (16px). `h2` besar di luar card hanya untuk judul langkah wizard.
- Empty state = satu komponen: ikon + kalimat + aksi utama opsional, di dalam card, rata tengah.

**A. Daftar** (Dashboard, Write Log, Workflow, Set-Point, Koneksi)
- Baris toolbar: filter/pencarian kiri, aksi utama (`+ Buat …`) kanan. Satu aksi utama per halaman.
- Konten lebar penuh (`w-full`). Grid kartu: `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`.
- Buat/edit item dari halaman daftar → **Dialog** (form ≤ 8 field) atau pindah ke template B (form panjang). Form inline di atas daftar **DILARANG**.

**B. Form** (Read/Write Parameter, HTTP Parameter Read, form panjang lain)
- Kolom form `max-w-3xl` rata kiri; section = card bertumpuk vertikal; field 1 kolom, boleh 2 kolom (`sm:grid-cols-2`) untuk field pendek berpasangan.
- Panel bantu (preview JSON, hasil uji) boleh di kolom kanan pada `xl:` saja.
- Bar aksi di bawah form, rata kanan: `[Batal] [Simpan …]`; tombol lebar otomatis, bukan full-width. Aksi uji (Test Connect/Read/Write) berada di section-nya masing-masing.
- Tombol kembali (`←`, `aria-label="Kembali"`) hanya bila form dibuka dari halaman lain.

**C. Wizard** (Read Parameter, Write / Control)
- Stepper di header (sudah ada). Isi tiap langkah mengikuti template B; judul langkah = `h2` 24px.
- Panel log samping `lg:w-96`, menumpuk di bawah pada < 1024px (sudah ada).

**Pengecualian**: IMC (dashboard grafis) dan Workflow Builder (kanvas layar penuh).

**Input**: satu gaya — `ui/input` outline transparan. Select wajib punya placeholder (`Pilih device…`).

### 3.1 Mode IMC
- Mode kiosk dihapus (2026-12-17, permintaan pemilik): IMC adalah view biasa dengan sidebar & header, dan `/` langsung ke `/dashboard`.
- Ukuran angka IMC memakai `clamp(…vw…)`; karena kini berbagi lebar dengan sidebar, nilai `vw` dijaga (4.5vw nilai besar, 3.5vw nilai atas) agar angka tidak mepet tepi kartu di 1024–1920px.

---

## 4. State & feedback

Setiap view yang memuat data **WAJIB** punya 4 state:

| State | Tampilan |
|---|---|
| Loading | Skeleton atau teks `Memuat…` (pakai `…`, bukan `...`) |
| Kosong | Ikon + 1 kalimat penjelas + aksi utama bila relevan |
| Error | Pesan apa yang gagal + langkah perbaikan + tombol `Coba lagi` |
| Sukses/data | Konten |

- `alert()`, `confirm()`, `prompt()` **DILARANG**. Ganti: validasi → error inline di bawah field; hasil aksi → toast; konfirmasi → `DeleteConfirmationDialog`/Dialog.
- Toast container **WAJIB** `aria-live="polite"`; toast error `role="alert"`. Toast sukses hilang otomatis 4 dtk; toast error tetap sampai ditutup.
- Aksi destruktif (hapus, stop workflow, write ke perangkat) **WAJIB** konfirmasi yang menyebut nama objek dan akibatnya.
- Tombol submit tetap aktif sampai request jalan; saat jalan: disabled + label progres (`Menyimpan…`).
- Nilai realtime yang berubah **SEBAIKNYA** diberi highlight singkat (opacity, ≤ 600ms), dimatikan di `prefers-reduced-motion`.

---

## 5. Form

- Setiap kontrol **WAJIB** punya `Label` dengan `htmlFor` (atau `aria-label`).
- `type`/`inputMode` sesuai: angka → `inputMode="decimal"`, IP/host → `spellCheck={false}`, `autoComplete="off"` pada field non-auth.
- Placeholder berupa contoh, diakhiri `…` (mis. `192.168.1.10…`).
- Error inline di bawah field (`text-danger text-xs`), fokus pindah ke error pertama saat submit gagal.
- `autoFocus` hanya di dialog login admin.
- Form panjang (wizard tester/write) **SEBAIKNYA** memperingatkan sebelum pindah halaman bila ada perubahan belum tersimpan.

---

## 6. Aksesibilitas (minimum, WAJIB)

- Kontras teks ≥ 4.5:1 (teks besar ≥ 3:1) di kedua tema; cek terutama `.imc-theme` dengan `text-shadow` glow.
- Fokus terlihat: `focus-visible:ring-2 ring-ring ring-offset-2`. `outline-none` tanpa pengganti `focus-visible` **DILARANG**; `focus:` diganti `focus-visible:`.
- Semua aksi bisa via keyboard; elemen klik = `<button>`/`<a>`, bukan `<div onClick>`.
- Hierarki heading: satu `h1` per view (judul header). Logo sidebar bukan `h1`.
- `index.html`: `lang="id"`, favicon logo CTG, `<meta name="theme-color">` sesuai `--background`.
- Hormati `prefers-reduced-motion`: tambahkan aturan global di `index.css` yang mematikan transition/animation.

---

## 7. Data & angka

- Angka & tanggal **WAJIB** lewat `Intl.NumberFormat('id-ID')` / `Intl.DateTimeFormat('id-ID')` dari satu helper di `src/lib/format.ts`. `toFixed` langsung di JSX **DILARANG** di kode baru.
- Satuan ditampilkan terpisah dengan spasi tak-putus: `24,5&nbsp;°C`.
- Nilai tidak tersedia ditampilkan `—`, bukan `0`, `NaN`, atau string kosong.
- Grafik (recharts): warna seri dari token, tooltip memakai helper format yang sama, ada legenda bila > 1 seri.

---

## 8. Bahasa & copy

- Bahasa UI: **Bahasa Indonesia**. Istilah teknis tetap asli: Modbus, SNMP, Set-Point, Workflow, Threshold, Register.
- Kosakata baku (pakai persis):

| Pakai | Jangan |
|---|---|
| Mode Admin | Admin Mode |
| Keluar | Logout |
| Simpan / Menyimpan… | Save / Saving... |
| Batal | Cancel |
| Hapus | Delete |
| Memuat… | Loading... |
| Coba lagi | Retry |

- Label tombol spesifik: `Simpan Threshold`, bukan `OK`/`Lanjut`.
- Pesan error: apa yang terjadi + apa yang harus dilakukan. Contoh: `Gagal terhubung ke 192.168.1.10. Periksa kabel atau alamat IP, lalu coba lagi.`
- Kalimat aktif, sapaan orang kedua tanpa "saya/kami".

---

## 9. Checklist PR UI

Setiap PR yang menyentuh UI **WAJIB** lolos:

- [ ] Tidak ada diff di `src/services/`, `src/types/`, `src/hooks/useWebSocket.ts`, `aoi-be/`
- [ ] Tidak ada kelas palet mentah / hex baru (`grep -E '(red|green|blue|yellow|gray|orange)-[0-9]{2,3}'` pada file yang disentuh)
- [ ] Tidak ada `alert(` / `confirm(` baru
- [ ] Icon button punya `aria-label`
- [ ] Loading / kosong / error ditangani
- [ ] Copy sesuai §8
- [ ] Angka realtime `tabular-nums`
- [ ] Dicek keyboard-only (Tab, Enter, Esc) dan di lebar 1024px
- [ ] `pnpm build` lolos

---

## 10. Urutan implementasi yang disarankan

1. Token status + `--destructive` merah + reduced-motion + `index.html` (hanya CSS/HTML).
2. `ui/dialog.tsx` → Radix, API props tetap.
3. Toast `aria-live`; ganti semua `alert()`.
4. `aria-label` icon button.
5. Sidebar → `NavLink`, tabel konfigurasi judul rute.
6. Helper `lib/format.ts` + `tabular-nums`.
7. Migrasi warna hardcode per file saat disentuh.
8. Hapus file mati (audit #15) setelah dikonfirmasi pemilik.
