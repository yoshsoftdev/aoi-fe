# Audit UI/UX — aoi-fe

Tanggal: 2026-12-17 · Acuan: Vercel Web Interface Guidelines (skill `web-design-guidelines`) + `ui-ux-pro-max`.
Cakupan: `aoi-fe/src` (React 18 + Tailwind 3 + Radix). Backend/API tidak disentuh.

Metode: baca shell app (`App.tsx`), token tema (`index.css`, `tailwind.config.js`), primitif `components/ui/*`, lalu scan pola di semua `.tsx`. Halaman tidak dijalankan di browser; temuan visual/kontras perlu dicek ulang di layar.

## Ringkasan

| # | Area | Keparahan | Temuan |
|---|------|-----------|--------|
| 1 | Navigasi | Tinggi | View dipilih lewat `useState` + `history` manual, bukan router. Sidebar pakai `<Button onClick>` bukan link → tidak bisa Ctrl/middle-click, back/forward rapuh. |
| 2 | Aksesibilitas | Tinggi | 28 tombol `size="icon"` tanpa `aria-label`; hanya 3 `aria-label` di seluruh app. |
| 3 | Dialog | Tinggi | `ui/dialog.tsx` buatan sendiri: tanpa `role="dialog"`, tanpa `aria-modal`, tanpa tutup via Esc, tanpa focus trap / kembali fokus. Radix sudah terinstall tapi tidak dipakai di sini. |
| 4 | Feedback | Tinggi | Validasi & error pakai `alert()` (10+ tempat, mis. `workflow-form.tsx:455`, `set-point-view.tsx:70`). Toast ada tapi tanpa `aria-live`. |
| 5 | Mode IMC | Tinggi | Akses admin chrome di IMC lewat zona tak terlihat 160×56px, tap 4× (`App.tsx` ~line 600). Tidak bisa ditemukan, tidak bisa keyboard, z-index 2147483000 menutupi konten kiri atas. |
| 6 | Tema | Sedang | 3 set token (`:root`, `.imc-theme`, `.dark`); `.dark` tidak pernah dipasang (kode mati). Token `--destructive` = oranye (hue 25), bukan merah → aksi hapus kurang terbaca sebagai bahaya. |
| 7 | Warna | Sedang | 404 kelas warna hardcode (`red-500`, `green-500`, `gray-300`…) di luar token. Contoh: `alarm-list.tsx:72` kartu `bg-red-50` terang di tema gelap; `status-badge.tsx` pakai `green/yellow-500` langsung. |
| 8 | Fokus | Sedang | `focus:` bukan `focus-visible:` di badge/select/dialog close; input native di `write-log-list.tsx:131` pakai gaya sendiri. |
| 9 | Responsif | Sedang | Lebar tetap `w-64` sidebar + `w-96` panel log; hanya 54 breakpoint di seluruh app. Layar < 1024px sempit/terpotong. |
| 10 | Konsistensi bahasa | Sedang | Campur ID/EN: "Admin Mode" vs "Mode Admin", "Logout" vs "Keluar", "Saving..." (IMC) vs "Menyimpan...". Judul header berupa ternary 9 tingkat. |
| 11 | Animasi | Rendah | 10× `transition-all` (termasuk sidebar collapse `w-64→w-0`, animasi width = layout thrash). Nol dukungan `prefers-reduced-motion`. |
| 12 | Tipografi angka | Rendah | Nol `tabular-nums` padahal app penuh nilai realtime → angka "goyang" saat update. 24× `toFixed`, format tanggal/angka tidak konsisten. |
| 13 | Copy | Rendah | 35× `...` alih-alih `…` pada state loading. |
| 14 | Form | Rendah | `<input>`/`<select>` native tersebar (27/10) di samping `ui/input` & `ui/select`; `autoFocus` di 2 tempat. |
| 15 | Kode mati | Rendah | 16 file tidak di-import: `components/layout/*` (Layout/Header/Sidebar lama), `pages/Devices/*`, `pages/Modbus/*`, `pages/SNMP/*`, `pages/Parameters/ParameterForm.tsx` (1561 baris, 120 kelas `gray-*` tema terang), `pages/Write/*`, `bypass-view.tsx`, `write-*-step.tsx`, `ui/slider.tsx`. |
| 16 | Meta | Rendah | `index.html`: favicon `/vite.svg`, `lang="en"` padahal UI Bahasa Indonesia, tanpa `color-scheme: dark` / `theme-color`. |

## Audit runtime (Playwright) — 2026-12-17

Setup: Playwright 1.57 + axe-core 4.10 (tag WCAG 2.0/2.1 A+AA + best-practice), Chromium headless, frontend dev `:3100`, backend e2e lokal `:8071` dengan data uji (3 write log, 1 device mock). Login admin dengan password uji backend e2e. 10 view diaudit pada lebar 1440 / 1024 / 768 / 390px.

### Hasil axe (pelanggaran unik)

| Rule | Dampak | View | Node | Penyebab terkonfirmasi |
|---|---|---|---|---|
| `button-name` | critical | 9 dari 10 | 21 | Tombol toggle sidebar (header) + icon button lain tanpa nama. IMC lolos karena chrome tersembunyi. |
| `color-contrast` | serious | 9 dari 10 | 29 | (a) Tombol aktif `bg-primary`: putih di atas ungu `#9c6ce0` = **3.57:1** (min 4.5). (b) Chip "Admin Mode" ungu di atas gelap = **3.69:1**. (c) Kolom Message/Error di Write Log `text-gray-700` di atas `#242424` = **1.5:1** — praktis tak terbaca (terlihat di screenshot). |
| `label` / `select-name` | critical | set-point, write-log | 3 | Input angka & select tanpa label terhubung. |
| `heading-order` | moderate | 5 | 5 | `CardTitle` dirender `h3` langsung setelah `h1`. |
| `aria-valid-attr-value` | critical | trend | 1 | Tab "minutes": `aria-controls` menunjuk panel yang tidak dirender. |
| `landmark-unique` | moderate | tester, write | 2 | Dua `<aside>` (sidebar + panel log) tanpa label pembeda. |
| `page-has-heading-one` | moderate | imc | 1 | Mode IMC tanpa `h1`. |

### Cek DOM per view

| View | h1 | Tombol tanpa nama | Kontrol tanpa label | Overflow horizontal 768 / 390px |
|---|---|---|---|---|
| dashboard | 2 | 1 | 0 | 0 / 251px |
| imc | 0 | 0 | 0 | 0 / 0 |
| trend | 2 | 1 | 0 | 133 / 213px |
| tester | 2 | 3 | 0 | 176 / 645px |
| write | 2 | 3 | 0 | 176 / 645px |
| workflow | 2 | 2 | 0 | 0 / 302px |
| set-point | 2 | 2 | **6** (semua field form) | 0 / 205px |
| write-log | 2 | 1 | **3** (cari, limit, status) | 197 / 575px |
| read-write | **3** | 3 | **4** select | 0 / 255px |
| http-parameter-read | **3** | 1 | 0 | 0 / 249px |

- Semua view admin punya 2+ `h1` (logo sidebar "CTG IMC" juga `h1`).
- `tabular-nums`: 0 dari semua sel numerik di semua view.
- 1024px aman di semua view; 768px overflow di 4 view; 390px overflow di 9 view. Di 390px sidebar tetap terbuka dan memakan ~60% layar (screenshot `tester-390.png`).

### Cek interaksi

| Cek | Hasil |
|---|---|
| Fokus keyboard terlihat | ✓ ring tampil pada 15 Tab pertama |
| Skip link | ✗ tidak ada; Tab pertama langsung masuk 10 item sidebar |
| Sidebar sebagai link | ✗ 0 `<a>`, 10 `<button>`, tidak ada `aria-current` |
| Tombol Back browser | ✓ dashboard → trend → Back kembali ke dashboard |
| Dialog login: `role="dialog"` / `aria-modal` | ✗ / ✗ |
| Dialog login: tutup dengan Esc | ✗ |
| Dialog login: autofocus ke input password | ✓ |
| Password salah | Pesan "Password salah. Silakan coba lagi." tampil, tapi tidak `aria-live` → tidak diumumkan screen reader |
| Non-admin buka `/workflow` | ✓ layar "Mode Admin Diperlukan" + tombol kembali |
| IMC hotspot tersembunyi | Ada, tidak bisa difokus keyboard, **menutupi kartu "Lembap Ambien"** di pojok kiri atas |
| `prefers-reduced-motion` | ✗ tidak ada aturan |
| Meta | `lang="en"`, favicon `/vite.svg`, tanpa `theme-color`, `color-scheme: normal` |
| Console | Tiap view: `WebSocket ... closed before the connection is established` ke `ws://localhost:8071/api/v1/ws`. Kemungkinan double-mount React StrictMode di dev; perlu dicek di build produksi. |

### Temuan visual (screenshot)

- **IMC**: kartu status pompa/kipas menampilkan `0.00%` padahal isinya status on/off, dan statusnya hanya ditandai glow merah tanpa teks (warna saja). Angka besar tanpa satuan di bawah (satuan hanya di label atas).
- **Write Log**: kolom Message/Error hilang ke latar; nilai `55.00` tidak rata kanan / tidak tabular; badge workflow putih-ungu kontras dengan tema gelap.
- Copy campur bahasa terlihat di layar yang sama: "Admin Mode"/"Logout" (header) vs "Cari Log"/"Semua" (konten).

### Status perbaikan

- ✅ 2026-12-17 — `color-contrast`: 29 → **0** node di semua view (axe ulang). `--primary` jadi `265 65% 72%` + `--primary-foreground` gelap; `write-log-list.tsx` 3 kelas `gray-*` → `text-muted-foreground`.
- ✅ 2026-12-17 — `button-name` / `label` / `select-name`: 24 → **0** node (axe ulang). `aria-label` Bahasa Indonesia pada toggle sidebar (+ `aria-expanded`), tombol hapus (koneksi, set-point, workflow — menyebut nama objek), bersihkan log, kembali, tutup dialog; `htmlFor`/`id` pada form Set-Point, filter Write Log, select Trend & Read/Write. Icon button yang hanya punya `title` (IMC, dashboard) lolos axe dan tidak diubah.
- ✅ 2026-12-17 — Dialog: `ui/dialog.tsx` kini membungkus Radix Dialog (`radix-ui`), API props sama, 6 pemakai tidak diubah. Terverifikasi Playwright pada dialog login & config IMC: `role="dialog"` + `aria-modal`, judul/deskripsi terhubung, focus trap (10× Tab tetap di dalam), Esc & klik overlay menutup, fokus kembali ke pemicu, axe 0 pelanggaran, tema IMC tetap (tanpa Portal). `DialogClose` sekarang benar-benar menutup (sebelumnya `onClick` tertimpa `{...props}` sehingga tombol X di dialog edit dashboard tidak berfungsi). Dialog konfirmasi hapus memakai primitif yang sama tapi belum diuji langsung (data workflow di backend e2e dihapus oleh sesi lain saat pengujian).
- ✅ 2026-12-17 — Feedback: 30 `alert()` di 5 file aktif (set-point, workflow-form, workflow-builder, imc-page, ReadWriteParameterForm) → toast (`warning` 6 dtk untuk validasi, `error` tetap sampai ditutup); pesan Inggris di ReadWriteParameterForm diterjemahkan. Toast container selalu ter-mount sebagai `aria-live="polite"`, item `role="status"`/`role="alert"`, tombol tutup berlabel, latar `bg-card` (sebelumnya `bg-*-50` terang karena kelas `dark:` tidak pernah aktif), `transition-all` → opacity/transform + `motion-reduce`. Terverifikasi Playwright: validasi set-point memunculkan toast di live region, 0 dialog native, axe 0. Sisa `alert`/`confirm` hanya di file mati (`bypass-view.tsx`, `ParameterForm.tsx`).
- ✅ 2026-12-17 — Navigasi & responsif: sidebar jadi `<nav>` berisi 10 `<a href>` (via `buttonClass` yang diekspor dari `ui/button.tsx`) dengan `aria-current="page"`; Ctrl/⌘-klik membuka tab baru. Bug diperbaiki: Dashboard dulu menulis URL `/` yang dialihkan ke `/imc` (refresh/tab baru Dashboard membuka IMC) → sekarang `/dashboard`. Logo sidebar bukan lagi `h1` (1 `h1` per view). < 1024px sidebar jadi overlay (tertutup saat awal, tutup setelah navigasi atau klik backdrop), panel log Tester/Write menumpuk di bawah, stepper header bisa di-scroll, filter Write Log menumpuk. Overflow horizontal: **0px di 10 view × 1440/1024/768/390** (sebelumnya 9 view overflow di 390px, hingga 645px). Back/refresh/Ctrl-klik terverifikasi Playwright. Sisa axe di dashboard: `heading-order` (CardTitle `h3` setelah `h1`).
- ✅ 2026-12-17 — Token & dasar: token `--success/--warning/--danger/--info` di kedua tema (+ Tailwind), `--destructive` jadi merah terang + foreground gelap (dulu oranye). `status-badge`, `alarm-list` (dulu kartu `bg-red-50` terang; tombol hapus alarm juga belum berlabel → kini `aria-label`), `toast` pakai token. `tabular-nums` global di `body` + diwariskan ke `button/input/select/textarea` → semua sel numerik yang terdeteksi tabular (dulu 0). `prefers-reduced-motion` global, `color-scheme: dark`, `index.html`: `lang="id"`, favicon logo CTG (`public/logoctg1.png`), `theme-color`. Pesan "Password salah" kini `role="alert"`.

### Ringkasan runtime: awal vs sekarang (axe, 10 view, 1440px)

| Rule | Awal | Sekarang |
|---|---|---|
| `button-name` | 21 | 0 |
| `color-contrast` | 29 | 0 |
| `label` + `select-name` | 3 | 0 |
| `landmark-unique` | 2 | 0 |
| `heading-order` | 5 | 0 |
| `page-has-heading-one` (IMC) | 1 | 0 |
| `aria-valid-attr-value` (Trend tabs) | 1 | 0 |
| Overflow horizontal di 390px | 9 view | 0 |

- ✅ 2026-12-17 — Heading & ARIA: `CardTitle` jadi `h2` (langsung di bawah `h1` halaman; tampilan sama karena preflight Tailwind), `h1` ganda di HTTP Parameter Read & Read/Write jadi `h2`, IMC dapat `h1` `sr-only`, tab Resolusi Trend menunjuk ke card grafik (`aria-controls="trend-chart"`) + label grup, input tanggal Trend berlabel. **axe: 0 pelanggaran di 10 view** (tag WCAG 2.0/2.1 A+AA + best-practice), termasuk Trend mode Per Jam.

- ✅ 2026-12-17 — Kiosk IMC & keyboard: area tak terlihat 160×56px (z-index 2147483000, menutupi kartu "Lembap Ambien") diganti tombol ikon 28px di pojok kiri atas (opacity 20%, penuh saat hover/fokus) dengan `aria-label` yang menghitung sisa tekanan. Gerbang 4× tekan **dipertahankan** sebagai keputusan produk; kini bisa via keyboard (Tab + Enter 4×). 11 tombol konfigurasi IMC yang hanya muncul saat hover kini juga muncul saat fokus keyboard. Skip link "Lewati ke konten" → `#main-content` (disembunyikan di mode kiosk). Terverifikasi Playwright.
- ✅ 2026-12-17 — Atas permintaan pemilik: merek "CTG IMC" → **AOI** (sidebar & `<title>`), logo/ikon CTG dihapus (sidebar & favicon), **mode kiosk dihapus** — IMC tampil dengan sidebar/header (judul "IMC"), `/` → `/dashboard`, tombol gerbang 4× dan state-nya dihapus. Ikut diperbaiki: judul header IMC dulu jatuh ke "Write Log", pemisah menu menggantung untuk non-admin, angka IMC dikecilkan agar muat bersama sidebar. Terverifikasi Playwright (1024/1440/1920, admin & tamu), axe IMC 0.

Belum dikerjakan: helper `Intl` (`lib/format.ts`), migrasi sisa 364 kelas warna mentah (sebagian besar di file mati), file mati.

### Dampak ke prioritas

Temuan runtime menguatkan audit statis. Tambahan di urutan perbaikan:
- Naikkan kontras `--primary` (mis. `265 65% 55%` dengan foreground putih ≈ 4.8:1) — perubahan satu token, efeknya ke semua tombol aktif.
- `text-gray-700` di `write-log-list.tsx` → `text-muted-foreground` (fix 1 baris, kasus kontras terburuk).
- Sidebar jadi overlay di < 1024px (overflow 390px di 9 view).
- Logo sidebar bukan `h1`.

Artefak: screenshot & `report.json` di `/tmp/claude-1000/-home-yosh-dev-aoi/c8561f46-3fb1-49f4-9e0d-1d31dc3717bc/scratchpad/pw/out/`, skrip di `/tmp/claude-1000/-home-yosh-dev-aoi/c8561f46-3fb1-49f4-9e0d-1d31dc3717bc/scratchpad/pw/audit.mjs` (hilang saat sesi berakhir).

## Audit susunan layout (Playwright, 1440px) — 2026-12-17

Dipicu laporan: form "Koneksi Baru" melebar, form Read/Write Parameter di tengah. Diukur posisi & lebar blok konten (relatif ke area konten 1184px, padding 24px) di 10 view + 3 form.

### Lebar & perataan konten

| View / form | Pola | Lebar blok utama | Perataan |
|---|---|---|---|
| Dashboard, Set-Point, Write Log, Trend, Workflow | Penuh | 1136px | kiri |
| Read Parameter → **Koneksi Baru** | Card form di grid 2/3 | 752px (kartu koneksi 368px) | kiri |
| Write / Control → Koneksi Baru | sama dengan di atas | 752px | kiri |
| **Read/Write Parameter** | `container mx-auto max-w-4xl` | 848px | **tengah** (offset 168px) |
| HTTP Parameter Read | `max-w-7xl`, 2 kolom | 556 + 556px | kiri |
| Set-Point (form buat) | grid 4 kolom, tombol ikut di grid | 1086px | kiri |
| Workflow → Buat | builder layar penuh (sidebar & header hilang) | 1440px | — |

**Ada 5 pola form buat/edit yang berbeda** untuk tugas yang sama (membuat konfigurasi): kartu inline di atas daftar, halaman sempit di tengah, 2 kolom, grid horizontal, dan builder layar penuh.

### Judul halaman

| Masalah | Contoh |
|---|---|
| Judul diulang 2× (header `h1` + `h2` besar di konten) | Trend "Trend Data"/"Trend Data", HTTP "HTTP Parameter Read" ×2, Workflow "Workflow"/"Workflows", Write Log, Set-Point, Dashboard |
| Nama menu ≠ judul header | Menu "Read Parameter" → header "Communication Tester"; "Trend" → "Trend Data" |
| 3 gaya judul konten | `h2` 24px di luar card (Trend, Tester, HTTP, Workflow, R/W) · judul card 16px (Set-Point, Write Log) · ikon + judul (HTTP) · panah kembali + judul (hanya R/W) |

### Posisi aksi utama

| Pola | Dipakai di |
|---|---|
| Kanan atas, sejajar judul | Koneksi Baru, Buat Workflow |
| Di akhir grid form, lebar otomatis | Buat Set-Point |
| Penuh selebar form di bawah + "Batal" kecil | Buat (Koneksi Baru) |
| Card terpisah "Save Parameter" di kolom kanan | HTTP Parameter Read |
| Bawah halaman panjang (perlu scroll ±1000px) | Test Connect/Read/Write di R/W |

### Lain-lain

- **Bahasa**: Read/Write Parameter & HTTP Parameter Read seluruhnya Inggris ("Basic Information", "Parameter Name", "Save Parameter"); view lain Indonesia.
- **Gaya input**: HTTP Parameter Read memakai input berlatar terisi (abu), view lain input outline transparan.
- **Select tanpa placeholder**: "Device *" di R/W tampil kosong.
- **Empty state 4 variasi**: teks polos di bawah garis (Set-Point), card tengah + tombol (Workflow), ikon + teks (Dashboard), teks di dalam card (Trend).
- **Padding**: Write & Workflow tidak lewat wrapper `p-6` App (padding dibuat sendiri), R/W punya `container p-6` sendiri → titik awal konten berbeda per view.

Standar yang mengikat ada di `UI_CONTRACT.md` §3.2.

### Status penerapan — 2026-12-17 ✅

| Temuan | Sesudah |
|---|---|
| 5 pola form | **Daftar**: Koneksi Baru & Buat Set-Point → Dialog dari tombol kanan atas. **Form**: Read/Write & HTTP → satu kolom `max-w-3xl` rata kiri (x=24, dulu R/W x=168 di tengah), section card bertumpuk, aksi `[Batal] [Simpan …]` kanan bawah. |
| Judul ganda / nama menu ≠ header | Header diambil dari `NAV_ITEMS` (label + deskripsi); `h2` judul ganda dihapus di Dashboard, Trend, Workflow, Write Log, Set-Point, HTTP, R/W. Terverifikasi: header = menu aktif di 9 view, 0 judul ganda. |
| 5 posisi aksi utama | Satu aksi utama per halaman: kanan atas (daftar) atau kanan bawah (form). Tombol uji di R/W & HTTP jadi `outline` di section-nya. |
| Bahasa Inggris di R/W & HTTP | Diterjemahkan (label, placeholder, status uji, toast); istilah Modbus tetap asli. |
| Input HTTP berlatar abu | Pakai gaya `ui/input` standar. |
| Select Device tanpa placeholder | "Pilih device…" tampil. |
| 4 gaya empty state | Satu komponen `ui/empty-state.tsx` di Dashboard, Workflow, Set-Point, Write Log, Read Parameter (koneksi kosong). |
| Write Log | Card judul dihapus; tombol "Muat ulang" masuk baris filter. |

Ikut ditemukan & diperbaiki: overlay & isi Dialog bergeser 24px ke bawah bila Dialog berada di dalam container `space-y-*` (margin dari `space-y` mengenai elemen `fixed`) → `!m-0` di `ui/dialog.tsx`.

Verifikasi Playwright (1440px, admin): axe 0 di 9 view + 2 dialog; dialog terpusat, judul terhubung, tombol `[Batal] [Buat …]`. Tidak diubah: langkah wizard Write/Control selain langkah 1 (file besar, mengikuti boy-scout), Workflow Builder (pengecualian).

## Yang sudah baik

- Primitif `components/ui/*` (Button, Card, Select Radix, Tabs, Switch) sudah berbasis token dan `Button` punya `focus-visible:ring`.
- Token HSL via CSS variable → tema bisa diganti tanpa sentuh komponen.
- `DeleteConfirmationDialog` sudah ada untuk aksi destruktif.
- Toast context sudah terpusat.

## Prioritas perbaikan (tanpa ubah API)

1. Dialog → Radix Dialog (`radix-ui` sudah terpasang); ganti semua `alert()` dengan toast/inline error.
2. `aria-label` untuk semua icon button; `aria-live` di toast container.
3. Sidebar pakai `react-router-dom` `<NavLink>` (router sudah terpasang, `BrowserRouter` sudah membungkus app).
4. Tambah token status (`--success`, `--warning`, `--danger`, `--info`) lalu migrasi kelas warna hardcode bertahap.
5. Hapus 16 file mati setelah dikonfirmasi.

Semua poin di atas hanya menyentuh layer presentasi; lihat `UI_CONTRACT.md` untuk aturan mengikat.
