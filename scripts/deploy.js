const hre = require("hardhat");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function main() {
  const signers = await hre.ethers.getSigners();
  const deployer = signers[0];
  const kreator = signers[2] || deployer;
  const kolektor = signers[3] || null;

  console.log("=== MULAI DEPLOYMENT GALERI MULTIMEDIA ===");
  console.log("Jaringan aktif   :", hre.network.name);
  console.log("Akun Deployer    :", deployer.address);

  // 1. Deploy Smart Contract & ambil receipt aktual
  const GaleriMultimedia = await hre.ethers.getContractFactory("GaleriMultimedia");
  const galeri = await GaleriMultimedia.deploy(deployer.address, deployer.address);
  await galeri.waitForDeployment();

  const alamatKontrak = await galeri.getAddress();
  const deployTx = galeri.deploymentTransaction();
  const deployReceipt = await deployTx.wait();

  console.log("Alamat Kontrak   :", alamatKontrak);
  console.log("Tx Hash Deploy   :", deployReceipt.hash);
  console.log("Gas Used Deploy  :", deployReceipt.gasUsed.toString());

  const outputDir = path.join(__dirname, "..", "output_deployment");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  const artifact = await hre.artifacts.readArtifact("GaleriMultimedia");
  fs.writeFileSync(
    path.join(outputDir, "GaleriMultimedia_ABI.json"),
    JSON.stringify(artifact.abi, null, 2)
  );

  const ringkasan = {
    jaringan: hre.network.name,
    alamatKontrak: alamatKontrak,
    adminDanKurator: deployer.address,
    deploy: {
      txHash: deployReceipt.hash,
      gasUsed: deployReceipt.gasUsed.toString(),
    },
    minting: null,
    transfer: null,
  };

  // Jalankan simulasi mint + transfer otomatis hanya pada jaringan lokal (hardhat/localhost)
  if (hre.network.name === "hardhat" || hre.network.name === "localhost") {
    const txMint = await galeri.mintKarya(
      "KARYA-LOKAL-01",
      kreator.address,
      "ipfs://bafkreilokaltestmetadata000000000000000000000000001"
    );
    const receiptMint = await txMint.wait();
    ringkasan.minting = {
      txHash: receiptMint.hash,
      gasUsed: receiptMint.gasUsed.toString(),
    };

    if (kolektor) {
      const txTransfer = await galeri
        .connect(kreator)
        .safeTransferFrom(kreator.address, kolektor.address, 1);
      const receiptTransfer = await txTransfer.wait();
      ringkasan.transfer = {
        txHash: receiptTransfer.hash,
        gasUsed: receiptTransfer.gasUsed.toString(),
      };
    }
  }

  fs.writeFileSync(
    path.join(outputDir, `laporan_${hre.network.name}.json`),
    JSON.stringify(ringkasan, null, 2)
  );

  console.log(`\nLaporan tersimpan ke: output_deployment/laporan_${hre.network.name}.json`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});