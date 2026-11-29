const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const laporanPath = path.join(__dirname, "..", "output_deployment", "laporan_sepolia.json");

  if (!fs.existsSync(laporanPath)) {
    throw new Error("File output_deployment/laporan_sepolia.json belum ada. Jalankan deploy.js di Sepolia terlebih dahulu.");
  }

  const laporan = JSON.parse(fs.readFileSync(laporanPath, "utf-8"));
  const alamatKontrak = laporan.alamatKontrak;
  const tokenUriAsli = process.env.SEPOLIA_TOKEN_URI;
  const alamatPenerima = process.env.RECEIVER_ADDRESS;

  if (!tokenUriAsli || !tokenUriAsli.startsWith("ipfs://") || tokenUriAsli.includes("Contoh")) {
    throw new Error("Isi SEPOLIA_TOKEN_URI dengan CID IPFS asli (mis. ipfs://bafkrei...) di file .env terlebih dahulu.");
  }

  console.log("=== MINTING & TRANSFER AKTUAL DI SEPOLIA ===");
  console.log("Alamat Kontrak   :", alamatKontrak);
  console.log("Akun Kurator     :", deployer.address);
  console.log("Token URI Asli   :", tokenUriAsli);

  const GaleriMultimedia = await hre.ethers.getContractFactory("GaleriMultimedia");
  const galeri = GaleriMultimedia.attach(alamatKontrak);

  // 1. Transaksi Minting Aktual
  const idKarya = `KARYA-SEPOLIA-${Date.now()}`;
  const txMint = await galeri.mintKarya(idKarya, deployer.address, tokenUriAsli);
  console.log("Menunggu receipt minting...");
  const receiptMint = await txMint.wait(2);

  // Ambil tokenId dari event KaryaDiterbitkan
  let tokenIdTerbit = 1n;
  for (const log of receiptMint.logs) {
    try {
      const parsed = galeri.interface.parseLog(log);
      if (parsed && parsed.name === "KaryaDiterbitkan") {
        tokenIdTerbit = parsed.args.tokenId;
      }
    } catch (_) {}
  }

  laporan.minting = {
    idKarya: idKarya,
    tokenId: tokenIdTerbit.toString(),
    tokenURI: tokenUriAsli,
    txHash: receiptMint.hash,
    gasUsed: receiptMint.gasUsed.toString(),
  };

  console.log("Tx Hash Minting  :", receiptMint.hash);
  console.log("Gas Used Minting :", receiptMint.gasUsed.toString());

  // 2. Transaksi Transfer Aktual (wajib sesuai proposal)
  if (alamatPenerima && hre.ethers.isAddress(alamatPenerima)) {
    const txTransfer = await galeri.safeTransferFrom(deployer.address, alamatPenerima, tokenIdTerbit);
    console.log("Menunggu receipt transfer...");
    const receiptTransfer = await txTransfer.wait(2);

    laporan.transfer = {
      tokenId: tokenIdTerbit.toString(),
      dari: deployer.address,
      ke: alamatPenerima,
      txHash: receiptTransfer.hash,
      gasUsed: receiptTransfer.gasUsed.toString(),
    };

    console.log("Tx Hash Transfer :", receiptTransfer.hash);
    console.log("Gas Used Transfer:", receiptTransfer.gasUsed.toString());
  } else {
    console.log("Catatan: Isi RECEIVER_ADDRESS di .env untuk mencatat transaksi transfer di Sepolia.");
  }

  fs.writeFileSync(laporanPath, JSON.stringify(laporan, null, 2));
  console.log("\nBerhasil! output_deployment/laporan_sepolia.json diperbarui dengan metrik receipt aktual.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});