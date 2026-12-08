# Sistem Galeri Karya Multimedia Terkurasi Berbasis AI, IPFS, dan NFT ERC-721

Sistem aplikasi web terintegrasi untuk prakurasi karya multimedia (Poster, Ilustrasi, Foto) menggunakan **MobileNetV2 (CNN)** dan **Large Language Model (LLM)**, penyimpanan terdesentralisasi **IPFS (Pinata)** melalui *backend proxy* aman, serta pencatatan kepemilikan dan transfer token **ERC-721 (`GaleriMultimedia.sol`)** berbasis hak akses kurator (`AccessControl`).

## Tim Pengembang & Pembagian Kontribusi (Tim 3 Princess)
- **Dicko Afrillian Hernando (`bailu77`)** — Kurasi dataset & validasi bebas kebocoran data (`manifest.csv`), pelatihan & evaluasi model AI (`MobileNetV2` vs `SVM`), pengembangan backend Python Flask (`/analyze-asset` & `/upload-ipfs`), serta integrasi menyeluruh repositori.
- **Fadilla Eka (`fadillaeka`)** — Perancangan dan implementasi *smart contract* `GaleriMultimedia.sol` (ERC-721 + RBAC), pengujian unit & *coverage* Hardhat, serta *deployment* jaringan uji Ethereum Sepolia.
- **Syarifah Alsya Zahra (`syarifahalsyazahra`)** — Perancangan antarmuka web (`index.html`, `kurasi.html`, `verifikasi.html`, `profil.html`, `style.css`) dan interaksi Web3 (`app.js`) untuk kurasi metadata, galeri publik, verifikasi *on-chain*, dan transfer token.

---

## Tampilan Aplikasi (Demo)

### 1. Galeri Publik (Katalog NFT Terverifikasi)
![Galeri Publik](screenshots/1_galeri_publik.png)
*Halaman utama yang menampilkan katalog karya multimedia terverifikasi langsung dari smart contract ERC-721, dilengkapi fitur filter berdasarkan kategori (Poster, Ilustrasi, Foto), pencarian judul/ID karya, serta detail metadata IPFS dan audit transaksi.*

### 2. Unggah & Prakuras AI (CNN MobileNetV2 + LLM)
![Unggah dan Kurasi AI](screenshots/2_kurasi_ai.png)
*Antarmuka khusus kurator berwenang (`CURATOR_ROLE`) untuk melakukan analisis kategori gambar secara otomatis menggunakan model CNN MobileNetV2, menghasilkan draf deskripsi katalog berbasis LLM, serta mengunggah aset dan metadata ke Pinata IPFS sebelum pencetakan token ERC-721.*

### 3. Verifikasi Keaslian & Transfer Kepemilikan Token
![Verifikasi Kontrak](screenshots/3_verifikasi_kontrak.png)
*Halaman audit on-chain untuk memverifikasi identitas Kreator Asli, Pemilik Saat Ini, dan Token URI berdasarkan ID Karya maupun Token ID, sekaligus mendukung fitur transfer kepemilikan token antar-wallet menggunakan fungsi `safeTransferFrom`.*

---

## Arsitektur & Struktur Direktori

```text
├── contracts/
│   └── GaleriMultimedia.sol       # Smart contract ERC-721URIStorage + AccessControl
├── scripts/
│   ├── deploy.js                  # Skrip deploy & pencatatan gas aktual dari receipt
│   ├── mint_sepolia.js            # Skrip minting & transfer aktual pada jaringan Sepolia
│   └── tambah_kurator.js          # Skrip pemberian hak akses CURATOR_ROLE
├── test/
│   └── GaleriMultimedia.test.js   # Skenario pengujian positif & negatif Hardhat
├── output_deployment/
│   ├── GaleriMultimedia_ABI.json  # ABI kontrak terkompilasi
│   ├── laporan_hardhat.json       # Bukti transaksi & gas aktual jaringan lokal
│   ├── laporan_localhost.json     # Bukti transaksi & gas aktual jaringan localhost
│   └── laporan_sepolia.json       # Bukti transaksi & gas aktual jaringan Sepolia
├── screenshots/                   # Tangkapan layar demo aplikasi untuk dokumentasi
├── 1_prepare_dataset.py           # Pembagian dataset 70:15:15 & pembuatan manifest.csv
├── 2_train_cnn.py                 # Pelatihan & eksperimen terkontrol MobileNetV2 (Frozen vs Fine-Tuned)
├── 3_train_svm.py                 # Pelatihan & evaluasi baseline Support Vector Machine (SVM)
├── 4_test_llm_scenarios.py        # Pengujian 10 skenario draf deskripsi katalog LLM
├── backend_server.py              # API Flask (/health, /analyze-asset, /upload-ipfs)
├── index.html                     # Halaman utama Galeri Publik karya terverifikasi
├── kurasi.html                    # Halaman Unggah & Prakuras AI khusus kurator
├── verifikasi.html                # Halaman Verifikasi Kontrak & Transfer Token ERC-721
├── profil.html                    # Halaman Profil Saya & pengaturan visibilitas karya
├── app.js                         # Logika frontend Ethers.js v6 & pemanggilan API backend
├── style.css                      # Tata letak dan gaya tampilan web
├── manifest.csv                   # Daftar citra, ID grup unik, & rujukan sumber/izin
├── bukti_10_skenario_llm.json     # Log bukti pengujian 10 skenario LLM
├── .env.example                   # Templat variabel lingkungan tanpa kredensial rahasia
├── package.json                   # Konfigurasi proyek Node.js & skrip npm test
└── package-lock.json              # Pengunci versi dependensi Hardhat