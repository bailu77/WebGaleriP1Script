<<<<<<< HEAD
# Sistem Galeri Karya Multimedia Terkurasi Berbasis AI, IPFS, dan NFT ERC-721

Sistem aplikasi web terintegrasi untuk prakurasi karya multimedia (Poster, Ilustrasi, Foto) menggunakan **MobileNetV2 (CNN)** dan **Large Language Model (LLM)**, penyimpanan terdesentralisasi **IPFS (Pinata)** melalui *backend proxy* aman, serta pencatatan kepemilikan dan transfer token **ERC-721 (`GaleriMultimedia.sol`)** berbasis hak akses kurator (`AccessControl`).

## Tim Pengembang & Pembagian Kontribusi
* **Dicko Afrillian Hernando (`bailu77`)** Kurasi dataset & validasi bebas kebocoran data (`manifest.csv`), pelatihan & evaluasi model AI (`MobileNetV2` vs `SVM`), pengembangan backend Python Flask (`/analyze-asset` & `/upload-ipfs`), serta integrasi menyeluruh repositori.
* **Fadilla Eka (`fadillaeka`)** Perancangan dan implementasi *smart contract* `GaleriMultimedia.sol` (ERC-721 + RBAC), pengujian unit & *coverage* Hardhat, serta *deployment* jaringan uji Ethereum Sepolia.
* **Syarifah Alsya Zahra (`syarifahalsyazahra`)** Perancangan antarmuka web (`index.html`, `style.css`) dan interaksi Web3 (`app.js`) untuk kurasi metadata, galeri publik, verifikasi *on-chain*, dan transfer token.

---

## Arsitektur & Struktur Direktori

```text
├── contracts/
│   └── GaleriMultimedia.sol       # Smart contract ERC-721URIStorage + AccessControl
├── scripts/
│   ├── deploy.js                  # Skrip deploy & pencatatan gas aktual dari receipt
│   └── mint_sepolia.js            # Skrip minting & transfer aktual pada jaringan Sepolia
├── test/
│   └── GaleriMultimedia.test.js   # 16 skenario pengujian positif & negatif Hardhat
├── output_deployment/
│   ├── GaleriMultimedia_ABI.json  # ABI kontrak terkompilasi
│   ├── laporan_hardhat.json       # Bukti transaksi & gas aktual jaringan lokal
│   └── laporan_sepolia.json       # Bukti transaksi & gas aktual jaringan Sepolia
├── 1_prepare_dataset.py           # Pembagian dataset 70:15:15 & pembuatan manifest.csv
├── 2_train_cnn.py                 # Pelatihan & eksperimen terkontrol MobileNetV2 (Frozen vs Fine-Tuned)
├── 3_train_svm.py                 # Pelatihan & evaluasi baseline Support Vector Machine (SVM)
├── 4_test_llm_scenarios.py        # Pengujian 10 skenario draf deskripsi katalog LLM
├── backend_server.py              # API Flask (/health, /analyze-asset, /upload-ipfs)
├── index.html                     # Antarmuka web galeri, kurasi, verifikasi & transfer
├── app.js                         # Logika frontend Ethers.js v6 & pemanggilan API backend
├── style.css                      # Tata letak dan gaya tampilan web
├── manifest.csv                   # Daftar 150 citra, ID grup unik, & rujukan sumber/izin
├── bukti_10_skenario_llm.json     # Log bukti pengujian 10 skenario LLM
├── .env.example                   # Templat variabel lingkungan tanpa kredensial rahasia
├── package.json                   # Konfigurasi proyek Node.js & skrip npm test
└── package-lock.json              # Pengunci versi dependensi Hardhat
=======
"# WebGaleriP1Script" 
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
