# Dashboard Titik Api Karhutla Indonesia (2012–2026)

## **Nama : Hendwi Saputra**
## **NIM  : 2311102218**

Aplikasi visualisasi data berbasis web untuk memantau dan menganalisis sebaran, tren waktu, intensitas panas, dan proporsi titik api (*hotspot*) kebakaran hutan dan lahan (karhutla) di 34 provinsi Indonesia periode Januari 2012 hingga November 2026.

## Link Deployment & Repository
- **Live Demo (Vercel):** [https://GANTI-DENGAN-URL-VERCEL.vercel.app](https://GANTI-DENGAN-URL-VERCEL.vercel.app)
- **Repository GitHub:** [https://github.com/hendwisptr/GANTI-NAMA-REPO](https://github.com/hendwisptr/GANTI-NAMA-REPO)

## Tujuan Dashboard
Dashboard ini dibuat untuk memenuhi tugas **Visualisasi Data Berbasis Web** dengan tujuan menyajikan data historis karhutla Indonesia dalam satu halaman antarmuka yang informatif, interaktif, dan responsif (nyaman diakses melalui desktop maupun smartphone) tanpa perlu menjalankan aplikasi secara lokal.

## Sumber & Deskripsi Dataset
- **Sumber Kaggle:** [Indonesia Fire Hotspots (NASA FIRMS, daily)](https://www.kaggle.com/datasets/danielaijdkx/indonesia-fire-hotspots-nasa-firms)
- **Atribusi Data Asli:** **NASA FIRMS** (produk api aktif VIIRS 375 m satelit **Suomi NPP** / `VNP14IMG`) dan batas administrasi provinsi **geoBoundaries** (lisensi **CC BY 4.0**).
- **Berkas yang Digunakan:** `monthly_province.csv` (diringkas menjadi `public/data/hotspots.json` agar ringan dimuat di browser).
- **Cakupan Data:** Januari 2012 – November 2026 (`179` bulan, `34` provinsi, `5.921` baris, tanpa nilai kosong).
- **Ringkasan Angka Utama (2012–2026):**
  - Total titik api (`hotspots`): **4.149.337**
  - Titik api kepercayaan tinggi (`high_confidence`): **139.762** (3,4%)
  - Total intensitas panas (`frp_sum`): **33.583.570,63 MW**
  - Provinsi tertinggi: **Kalimantan Tengah** (678.797 titik api)

> **Catatan:** Data hanya menggunakan satu satelit (**Suomi NPP**) agar tidak terjadi penghitungan ganda (*double counting*) dengan NOAA-20. Data tahun 2026 mencakup periode Januari–November 2026.

## Penjelasan Visualisasi
1. **Peta Interaktif Indonesia (Choropleth 34 Provinsi)**
   Menampilkan sebaran intensitas titik api di seluruh provinsi Indonesia dengan skala warna rendah hingga tinggi. Tiga provinsi tertinggi disorot dengan penanda visual khusus. Pengguna dapat mengarahkan kursor (atau mengetuk di smartphone) untuk melihat detail angka, melakukan *zoom/reset*, dan mengklik provinsi untuk menyaring seluruh data di dashboard.
2. **Line Chart — Tren Titik Api Tahunan / Bulanan (`Chart.js`)**
   Menampilkan perubahan jumlah titik api (atau total intensitas **FRP** dalam MW melalui tombol *toggle*) dari tahun 2012 hingga 2026. Saat satu tahun tertentu dipilih pada filter, grafik otomatis beralih menampilkan pola bulanan (Januari–Desember).
3. **Pie Chart — Proporsi Titik Api per Wilayah (`Chart.js`)**
   Menunjukkan komposisi distribusi titik api di enam wilayah pulau besar Indonesia (Kalimantan, Sumatra, Papua & Maluku, Bali & Nusa Tenggara, Sulawesi, dan Jawa). Ketika satu wilayah atau provinsi difilter, grafik otomatis berganti menampilkan proporsi titik api *high confidence* dibandingkan nominal/rendah.
4. **Bar Chart — Top 10 Provinsi Titik Api Tertinggi (`Chart.js`)**
   Membandingkan jumlah titik api antarprovinsi dalam bentuk diagram batang horizontal agar peringkat wilayah rawan mudah dibaca.
5. **Tabel Ringkasan Provinsi**
   Menyajikan rincian angka tiap provinsi (`Titik Api`, `High Confidence`, `Total FRP`, dan persentase porsi) yang dapat diurutkan per kolom dan aman digulir secara horizontal di layar smartphone.

## Screenshot Dashboard

### Tampilan Desktop
[./screenshots/desktop-1.png]
[./screenshots/desktop-2.png]

### Tampilan Smartphone
| Peta & KPI | Grafik |
| :---: | :---: |
| <img src="./screenshots/mobile-1.png" width="260" alt="Mobile Peta" /> | <img src="./screenshots/mobile-2.png" width="260" alt="Mobile Grafik" /> |

## Teknologi yang Digunakan
- **Next.js (App Router)**, **React**, & **TypeScript**
- **Tailwind CSS** (tema *dark obsidian glassmorphism* responsif)
- **Chart.js** (`react-chartjs-2`) untuk *Line Chart*, *Pie Chart*, dan *Bar Chart*
- **D3-Geo** & **TopoJSON Client** untuk Peta Interaktif Indonesia
- **Lenis**, **GSAP (`ScrollTrigger`)**, & **Motion** untuk animasi dan *smooth scrolling*
- **Lucide React** untuk ikon antarmuka

## Cara Menjalankan Secara Lokal
```bash
npm install
npm run dev