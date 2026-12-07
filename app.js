<<<<<<< HEAD
const BACKEND_URL =
  window.location.port === "5500" || !window.location.origin.startsWith("http")
    ? "http://127.0.0.1:5000"
    : window.location.origin;

const CONFIG = {
  API_BASE_URL: BACKEND_URL,
  NETWORKS: {
    local: {
      label: "Lokal Hardhat (31337)",
      chainId: "0x7a69",
      rpcUrl: "http://127.0.0.1:8545",
      contractAddress: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
      explorerTx: "",
    },
    sepolia: {
      label: "Sepolia Testnet",
      chainId: "0xaa36a7",
      rpcUrl: "https://ethereum-sepolia-rpc.publicnode.com",
      contractAddress: "0xF2517341bFA5C6C43f1095315d3D5b23431e4B26",
      explorerTx: "https://sepolia.etherscan.io/tx/",
    },
  },
  CONTRACT_ABI: [
    "function CURATOR_ROLE() view returns (bytes32)",
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function mintKarya(string idKarya, address kreator, string uriMetadata) returns (uint256)",
    "function safeTransferFrom(address from, address to, uint256 tokenId)",
=======
const CONFIG = {
  LIVE_MODE: true,
  API_BASE_URL: "http://127.0.0.1:8000",
  SEPOLIA_CHAIN_ID: "0xaa36a7", // Sepolia (11155111)
  CONTRACT_ADDRESS: "0xF2517341bFA5C6C43f1095315d3D5b23431e4B26",
  CONTRACT_ABI: [
    "function CURATOR_ROLE() view returns (bytes32)",
    "function DEFAULT_ADMIN_ROLE() view returns (bytes32)",
    "function hasRole(bytes32 role, address account) view returns (bool)",
    "function mintKarya(string idKarya, address kreator, string uriMetadata) returns (uint256)",
    "function tambahKurator(address kuratorBaru)",
    "function hapusKurator(address kuratorLama)",
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
    "function getKaryaById(string idKarya) view returns (address kreator, uint256 tokenId, address pemilikSaatIni, string uriMetadata, bool sudahTerbit)",
    "function getIdKaryaByToken(uint256 tokenId) view returns (string)",
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "event KaryaDiterbitkan(string indexed idKaryaHash, string idKarya, address indexed kreator, address indexed kurator, uint256 tokenId, string tokenURI)",
<<<<<<< HEAD
    "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  ],
  IPFS_GATEWAYS: [
    `${BACKEND_URL}/ipfs-image/`,
    "https://gateway.pinata.cloud/ipfs/",
    "https://ipfs.io/ipfs/",
    "https://dweb.link/ipfs/",
    "https://cloudflare-ipfs.com/ipfs/",
  ],
};

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="600" height="400" fill="#2e1065"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#fdf2f8" font-family="sans-serif" font-size="20" font-weight="bold">Karya NFT Terverifikasi</text>
      <text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" fill="#d8b4fe" font-family="sans-serif" font-size="13">Token ERC-721 Galeri Multimedia</text>
    </svg>`
  );

let state = {
  walletAddress: null,
  isCurator: false,
  selectedFile: null,
  analysisResult: null,
  allGalleryItems: [],
  myWorks: [],
  activeFilter: "Semua",
  profileVisFilter: "all",
=======
  ],
  IPFS_GATEWAY: "https://gateway.pinata.cloud/ipfs/",
  PINATA_JWT: "", // Isi JWT Pinata bila unggah langsung dari browser
};

let state = {
  walletAddress: null,
  selectedFile: null,
  analysisResult: null,
  cidAset: null,
  cidMetadata: null,
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
};

const el = (id) => document.getElementById(id);

<<<<<<< HEAD
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractCid(uri) {
  if (!uri) return "";
  const clean = String(uri).trim();
  if (clean.startsWith("ipfs://")) return clean.slice(7);
  const match = clean.match(/\/ipfs\/([^/?#]+)/);
  if (match) return match[1];
  if (/^(Qm[1-9A-Za-z]{44}|bafy[a-zA-Z0-9]+)$/.test(clean)) return clean;
  return "";
}

function getGatewayUrls(uri) {
  const cid = extractCid(uri);
  if (cid) return CONFIG.IPFS_GATEWAYS.map((gw) => gw + cid);
  if (uri && /^https?:\/\//i.test(uri)) return [uri];
  return [];
}

function ipfsToHttp(uri) {
  return getGatewayUrls(uri)[0] || "";
}

window.handleImgFallback = function (img) {
  const list = (img.dataset.fallbacks || "").split("|").filter(Boolean);
  const next = list.shift();
  img.dataset.fallbacks = list.join("|");
  if (next) {
    img.src = next;
  } else {
    img.onerror = null;
    img.src = FALLBACK_IMAGE;
  }
};

function appendLog(msg, isError = false) {
  const box = el("systemLogBox");
  if (!box) return;
  const now = new Date().toLocaleTimeString("id-ID", { hour12: false });
  const line = document.createElement("div");
  line.style.color = isError ? "#be123c" : "#2e1065";
  line.textContent = `[${now}] ${msg}`;
  box.appendChild(line);
  box.scrollTop = box.scrollHeight;
}

function getActiveNetwork() {
  const saved = localStorage.getItem("galeri_net_mode") || "local";
  const select = el("networkModeSelect");
  const mode = select ? select.value : saved;
  return CONFIG.NETWORKS[mode] || CONFIG.NETWORKS.local;
}

function getProviderForNetwork(net) {
  if (net.rpcUrl) return new window.ethers.JsonRpcProvider(net.rpcUrl);
  if (window.ethereum) return new window.ethers.BrowserProvider(window.ethereum);
  return null;
}

/* === PENYIMPANAN DAFTAR KARYA DISEMBUNYIKAN === */
function getHiddenStorageKey() {
  const net = getActiveNetwork();
  return `galeri_hidden_${net.chainId}_${net.contractAddress.toLowerCase()}`;
}

function getHiddenTokenSet() {
  try {
    const raw = JSON.parse(localStorage.getItem(getHiddenStorageKey()) || "[]");
    return new Set(raw.map(String));
  } catch (_) {
    return new Set();
  }
}

function isTokenHiddenForItem(item) {
  try {
    const key = `galeri_hidden_${item.chainId}_${item.contractAddress.toLowerCase()}`;
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set(raw.map(String)).has(String(item.tokenId));
  } catch (_) {
    return false;
  }
}

function toggleHideToken(tokenId) {
  const tid = String(tokenId);
  const hiddenSet = getHiddenTokenSet();
  if (hiddenSet.has(tid)) {
    hiddenSet.delete(tid);
  } else {
    hiddenSet.add(tid);
  }
  localStorage.setItem(getHiddenStorageKey(), JSON.stringify([...hiddenSet]));
  renderProfileWorks();
}

async function syncLocalContractAddress() {
  try {
    const res = await fetch("./output_deployment/laporan_hardhat.json");
    if (res.ok) {
      const data = await res.json();
      if (data.contractAddress) {
        CONFIG.NETWORKS.local.contractAddress = data.contractAddress;
      }
    }
  } catch (_) {}
}

function getReadProvider() {
  return getProviderForNetwork(getActiveNetwork());
}

/* === CACHE METADATA IPFS AGAR TIDAK TERKENA RATE LIMIT GATEWAY === */
function getMetaCache() {
  try {
    return JSON.parse(localStorage.getItem("galeri_meta_cache") || "{}");
  } catch (_) {
    return {};
  }
}

function saveMetaCache(cid, data) {
  if (!cid || !data) return;
  try {
    const cache = getMetaCache();
    cache[cid] = data;
    localStorage.setItem("galeri_meta_cache", JSON.stringify(cache));
  } catch (_) {}
}

async function fetchMetadataSafe(tokenURI) {
  const cid = extractCid(tokenURI);
  if (cid) {
    const cached = getMetaCache()[cid];
    if (cached && typeof cached === "object") return cached;
  }

  const urls = getGatewayUrls(tokenURI);
  for (const url of urls) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (cid) saveMetaCache(cid, json);
        return json;
      }
    } catch (_) {
      clearTimeout(timer);
    }
  }
  return null;
}

async function isCurator(address) {
  if (!address) return false;
  try {
    const net = getActiveNetwork();
    const provider = getReadProvider();
    if (!provider) return false;
    const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, provider);
    const role = await contract.CURATOR_ROLE();
    return Boolean(await contract.hasRole(role, address));
  } catch (_) {
    return false;
  }
}

async function updateWalletUI(address) {
  state.walletAddress = address;
  const curator = await isCurator(address);
  state.isCurator = curator;

  if (el("curatorRoleBadge")) {
    el("curatorRoleBadge").textContent = address
      ? curator
        ? `Wallet: ${address} | Peran: Kurator Berwenang`
        : `Wallet: ${address} | Peran: Non-Kurator`
      : "Peran: Belum Cek Wallet";
  }
  if (el("btnConnect")) {
    el("btnConnect").textContent = address
      ? `${address.slice(0, 6)}...${address.slice(-4)}`
      : "Hubungkan MetaMask";
  }
  if (el("profileRoleBadge")) {
    el("profileRoleBadge").textContent = address
      ? curator
        ? "Peran: Kurator & Kolektor"
        : "Peran: Kolektor / Kreator"
      : "Status: Belum Terhubung";
  }
  if (el("profileWalletText")) {
    el("profileWalletText").textContent = address
      ? `Alamat Wallet Aktif: ${address} — Kelola visibilitas karya Anda di bawah ini.`
      : "Hubungkan wallet MetaMask untuk melihat seluruh karya yang Anda miliki atau terbitkan, serta mengatur visibilitasnya di Galeri Publik.";
  }
  if (el("statMyNetwork")) {
    el("statMyNetwork").textContent = getActiveNetwork().label;
  }
}

async function connectWallet(silent = false) {
  try {
    if (!window.ethereum) {
      if (!silent) throw new Error("MetaMask tidak terdeteksi di browser.");
      return null;
    }
    const net = getActiveNetwork();
    const method = silent ? "eth_accounts" : "eth_requestAccounts";
    const accounts = await window.ethereum.request({ method });
    if (!accounts || accounts.length === 0) {
      await updateWalletUI(null);
      return null;
    }

    if (!silent) {
      const chainId = await window.ethereum.request({ method: "eth_chainId" });
      if (chainId.toLowerCase() !== net.chainId.toLowerCase()) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: net.chainId }],
        });
      }
    }

    await updateWalletUI(accounts[0]);
    appendLog(`Wallet terhubung: ${accounts[0]} pada ${net.label}.`);
    await refreshCurrentPageData();
    return accounts[0];
  } catch (err) {
    if (!silent) appendLog(`Koneksi MetaMask gagal: ${err.message}`, true);
=======
function setStatus(msg, isError = false) {
  const box = el("statusBox");
  if (!box) return;
  box.textContent = msg;
  box.style.color = isError ? "#b91c1c" : "#111827";
}

function getEthersInterface() {
  if (!window.ethers || !window.ethers.Interface) {
    throw new Error(
      'Library ethers.js belum dimuat. Tambahkan <script src="https://cdn.jsdelivr.net/npm/ethers@6.13.4/dist/ethers.umd.min.js"></script> di index.html.'
    );
  }
  if (!Array.isArray(CONFIG.CONTRACT_ABI) || CONFIG.CONTRACT_ABI.length === 0) {
    throw new Error("CONFIG.CONTRACT_ABI masih kosong.");
  }
  return new window.ethers.Interface(CONFIG.CONTRACT_ABI);
}

async function connectWallet() {
  try {
    if (!window.ethereum) {
      throw new Error("MetaMask tidak terdeteksi di browser.");
    }
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    if (!accounts || accounts.length === 0) {
      throw new Error("Tidak ada akun MetaMask yang aktif.");
    }

    const chainId = await window.ethereum.request({ method: "eth_chainId" });
    if (chainId !== CONFIG.SEPOLIA_CHAIN_ID) {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: CONFIG.SEPOLIA_CHAIN_ID }],
      });
    }

    state.walletAddress = accounts[0];
    if (el("walletInfo")) {
      el("walletInfo").textContent = `Wallet: ${state.walletAddress} (Sepolia)`;
    }
    setStatus("Dompet MetaMask terhubung ke jaringan Sepolia.");
    return state.walletAddress;
  } catch (err) {
    setStatus(`Koneksi/transaksi wallet dibatalkan atau gagal: ${err.message}`, true);
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
    return null;
  }
}

<<<<<<< HEAD
async function fetchWorksFromNetwork(netKey) {
  const net = CONFIG.NETWORKS[netKey];
  if (!net || !net.contractAddress) return [];

  const provider = getProviderForNetwork(net);
  if (!provider) return [];

  const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, provider);
  const aiCache = JSON.parse(localStorage.getItem("galeri_ai_cache") || "{}");

  // Membaca langsung state token dari Token ID 1 sampai terakhir (kebal batas rentang blok RPC)
  const rawTokens = [];
  for (let tid = 1; tid <= 500; tid++) {
    try {
      const idKarya = await contract.getIdKaryaByToken(tid);
      if (!idKarya) break;
      const info = await contract.getKaryaById(idKarya);
      if (!info.sudahTerbit) break;

      rawTokens.push({
        tokenId: tid.toString(),
        idKarya,
        kreator: info.kreator,
        ownerWallet: info.pemilikSaatIni,
        tokenURI: info.uriMetadata,
      });
    } catch (_) {
      break;
    }
  }

  // Ambil metadata secara bertahap agar tidak terkena HTTP 429 pada gateway IPFS
  const results = [];
  for (const item of rawTokens.reverse()) {
    const meta = await fetchMetadataSafe(item.tokenURI);
    const cached = aiCache[item.idKarya] || {};
    const confVal = typeof cached === "object" ? cached.confidence : cached;
    const cachedImgCid = typeof cached === "object" ? cached.imageCid : "";

    const rawImgUri =
      meta?.image ||
      meta?.image_url ||
      (meta?.image_cid ? `ipfs://${meta.image_cid}` : "") ||
      (cachedImgCid ? `ipfs://${cachedImgCid}` : "");

    results.push({
      uid: `${netKey}-${item.tokenId}`,
      networkKey: netKey,
      networkLabel: net.label,
      chainId: net.chainId,
      contractAddress: net.contractAddress,
      tokenId: item.tokenId,
      idKarya: item.idKarya,
      title: meta?.name || item.idKarya,
      category: meta?.category || "Foto",
      description:
        meta?.description ||
        "Aset multimedia terverifikasi yang tercatat permanen pada smart contract ERC-721.",
      creatorName: meta?.creator_name || `${item.kreator.slice(0, 6)}...${item.kreator.slice(-4)}`,
      kreatorWallet: item.kreator,
      kuratorWallet: item.kreator,
      ownerWallet: item.ownerWallet,
      licenseRef: meta?.license_reference || "Terverifikasi Kurator",
      aiScore: confVal || meta?.ai_confidence ? `${confVal || meta?.ai_confidence}%` : "Terverifikasi",
      imageUrls: getGatewayUrls(rawImgUri),
      gatewayUrl: ipfsToHttp(item.tokenURI),
    });
  }

  return results;
}

async function fetchAllOnChainWorks() {
  const net = getActiveNetwork();
  const key = net.chainId === "0xaa36a7" ? "sepolia" : "local";
  return fetchWorksFromNetwork(key);
}

/* === MODAL DETAIL KARYA === */
async function openArtDetailModal(item) {
  const modal = el("artDetailModal");
  if (!modal) return;

  const imgEl = el("modalArtImg");
  if (imgEl) {
    imgEl.dataset.fallbacks = item.imageUrls.slice(1).join("|");
    imgEl.onerror = function () {
      window.handleImgFallback(this);
    };
    imgEl.src = item.imageUrls[0] || FALLBACK_IMAGE;
  }

  if (el("modalArtCat")) el("modalArtCat").textContent = item.category;
  if (el("modalArtToken")) el("modalArtToken").textContent = `Token ${item.tokenId}`;
  if (el("modalArtAi")) el("modalArtAi").textContent = `AI: ${item.aiScore}`;
  if (el("modalArtTitle")) el("modalArtTitle").textContent = item.title;
  if (el("modalArtDesc")) el("modalArtDesc").textContent = item.description;
  if (el("modalArtId")) el("modalArtId").textContent = item.idKarya;
  if (el("modalArtCreator")) el("modalArtCreator").textContent = item.creatorName;
  if (el("modalArtLicense")) el("modalArtLicense").textContent = item.licenseRef;
  if (el("modalAuditLink")) el("modalAuditLink").href = `verifikasi.html?q=${encodeURIComponent(item.tokenId)}`;
  if (el("modalIpfsLink")) el("modalIpfsLink").href = item.gatewayUrl || "#";
  if (el("modalArtOwner")) el("modalArtOwner").textContent = item.ownerWallet || item.kreatorWallet;

  modal.hidden = false;
}

function closeArtDetailModal() {
  const modal = el("artDetailModal");
  if (modal) modal.hidden = true;
}

/* === HALAMAN 1: GALERI PUBLIK === */
function renderGalleryCards() {
  const container = el("publicGallery");
  if (!container) return;

  const visibleWorks = state.allGalleryItems.filter((item) => !isTokenHiddenForItem(item));

  if (el("statTotalWorks")) {
    el("statTotalWorks").textContent = String(visibleWorks.length);
  }

  const q = (el("gallerySearchInput")?.value || "").trim().toLowerCase();
  const filtered = visibleWorks.filter((item) => {
    const matchCat =
      state.activeFilter === "Semua" ||
      item.category.toLowerCase() === state.activeFilter.toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.idKarya.toLowerCase().includes(q) ||
      item.creatorName.toLowerCase().includes(q) ||
      (item.networkLabel || "").toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Tidak ada karya yang sesuai dengan filter atau pencarian saat ini.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const primaryImg = item.imageUrls[0] || FALLBACK_IMAGE;
      const fallbackAttr = escapeHtml(item.imageUrls.slice(1).join("|"));
      return `
      <article class="art-card" data-uid="${escapeHtml(item.uid)}" title="Klik untuk melihat detail & deskripsi lengkap">
        <div class="art-thumb-wrap">
          <img
            class="art-thumb"
            src="${escapeHtml(primaryImg)}"
            data-fallbacks="${fallbackAttr}"
            alt="${escapeHtml(item.title)}"
            loading="eager"
            onerror="window.handleImgFallback(this)"
          />
          <span class="badge-tl">${escapeHtml(item.category)}</span>
          <span class="badge-bl">${escapeHtml(item.idKarya)}</span>
          <span class="badge-br">AI: ${escapeHtml(item.aiScore)}</span>
        </div>
        <div class="art-body">
          <h3 class="art-title">${escapeHtml(item.title)}</h3>
          <p class="art-desc">${escapeHtml(item.description)}</p>
          <div class="art-footer">
            <span>Kreator: <strong>${escapeHtml(item.creatorName)}</strong></span>
            <div class="art-actions">
              <a href="verifikasi.html?q=${encodeURIComponent(item.tokenId)}">Audit</a>
              <a href="${escapeHtml(item.gatewayUrl)}" target="_blank" rel="noreferrer">IPFS &rarr;</a>
            </div>
          </div>
        </div>
      </article>
    `;
    })
    .join("");

  container.querySelectorAll(".art-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a") || e.target.closest("button")) return;
      const uid = card.dataset.uid;
      const found = state.allGalleryItems.find((x) => x.uid === uid);
      if (found) openArtDetailModal(found);
    });
  });
}

async function loadPublicGallery() {
  const container = el("publicGallery");
  if (!container) return;

  try {
    const results = await Promise.allSettled([
      fetchWorksFromNetwork("local"),
      fetchWorksFromNetwork("sepolia"),
    ]);

    const combined = [];
    for (const r of results) {
      if (r.status === "fulfilled" && Array.isArray(r.value)) {
        combined.push(...r.value);
      }
    }

    state.allGalleryItems = combined;
    renderGalleryCards();
  } catch (err) {
    container.innerHTML = `<div class="empty-state">Gagal memuat galeri on-chain: ${escapeHtml(err.message)}</div>`;
  }
}

/* === HALAMAN PROFIL PENGGUNA === */
function renderProfileWorks() {
  const container = el("profileGallery");
  if (!container) return;

  if (!state.walletAddress) {
    container.innerHTML = `<div class="empty-state">Hubungkan MetaMask di pojok kanan atas untuk memuat profil dan karya Anda.</div>`;
    return;
  }

  const hiddenSet = getHiddenTokenSet();
  const total = state.myWorks.length;
  const hiddenCount = state.myWorks.filter((w) => hiddenSet.has(w.tokenId)).length;
  const visibleCount = total - hiddenCount;

  if (el("statMyWorks")) el("statMyWorks").textContent = String(total);
  if (el("statMyVisible")) el("statMyVisible").textContent = String(visibleCount);
  if (el("statMyHidden")) el("statMyHidden").textContent = String(hiddenCount);

  const q = (el("profileSearchInput")?.value || "").trim().toLowerCase();
  const filtered = state.myWorks.filter((item) => {
    const isHidden = hiddenSet.has(item.tokenId);
    if (state.profileVisFilter === "visible" && isHidden) return false;
    if (state.profileVisFilter === "hidden" && !isHidden) return false;
    return (
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.idKarya.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">Tidak ada karya pada kategori profil ini.</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const primaryImg = item.imageUrls[0] || FALLBACK_IMAGE;
      const fallbackAttr = escapeHtml(item.imageUrls.slice(1).join("|"));
      const isHidden = hiddenSet.has(item.tokenId);
      const statusLabel = isHidden ? "Disembunyikan" : "Tampil Publik";

      return `
      <article class="art-card ${isHidden ? "is-hidden-work" : ""}" style="cursor: default;">
        <div class="art-thumb-wrap">
          <img
            class="art-thumb"
            src="${escapeHtml(primaryImg)}"
            data-fallbacks="${fallbackAttr}"
            alt="${escapeHtml(item.title)}"
            loading="eager"
            onerror="window.handleImgFallback(this)"
          />
          <span class="badge-tl">${escapeHtml(item.category)}</span>
          <span class="badge-bl">${escapeHtml(item.idKarya)}</span>
          <span class="badge-br">${statusLabel}</span>
        </div>
        <div class="art-body">
          <h3 class="art-title">${escapeHtml(item.title)}</h3>
          <p class="art-desc">${escapeHtml(item.description)}</p>
          <div class="art-footer">
            <span>Status: <strong>${statusLabel}</strong></span>
            <div class="art-actions">
              <a href="verifikasi.html?q=${encodeURIComponent(item.tokenId)}">Audit</a>
              <button type="button" class="${
                isHidden ? "btn-unhide-work" : "btn-hide-work"
              } btn-profile-toggle" data-token-id="${escapeHtml(item.tokenId)}">
                ${isHidden ? "Tampilkan di Publik" : "Sembunyikan"}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
    })
    .join("");

  container.querySelectorAll(".btn-profile-toggle").forEach((btn) => {
    btn.addEventListener("click", () => toggleHideToken(btn.dataset.tokenId));
  });
}

async function loadProfileWorks() {
  const container = el("profileGallery");
  if (!container) return;

  if (!state.walletAddress) {
    renderProfileWorks();
    return;
  }

  try {
    container.innerHTML = `<div class="empty-state">Memuat koleksi karya dari wallet Anda...</div>`;
    const all = await fetchAllOnChainWorks();
    const me = state.walletAddress.toLowerCase();

    state.myWorks = all.filter(
      (item) =>
        item.ownerWallet?.toLowerCase() === me ||
        item.kreatorWallet?.toLowerCase() === me ||
        (state.isCurator && item.kuratorWallet?.toLowerCase() === me)
    );
    renderProfileWorks();
  } catch (err) {
    container.innerHTML = `<div class="empty-state">Gagal memuat profil: ${escapeHtml(err.message)}</div>`;
  }
}

/* === HALAMAN 2: UNGGAH & KURASI === */
async function analyzeImage() {
  try {
    const file = el("fileInput")?.files?.[0];
    if (!file) throw new Error("Pilih berkas gambar terlebih dahulu.");
    state.selectedFile = file;

    const title = el("titleInput")?.value?.trim() || "Karya Multimedia";
    const notes = el("notesInput")?.value?.trim() || "";
=======
async function analyzeImage() {
  try {
    const fileInput = el("fileInput");
    const file = fileInput?.files?.[0];
    if (!file) {
      throw new Error("Pilih berkas gambar terlebih dahulu.");
    }
    state.selectedFile = file;

    const title = el("titleInput")?.value?.trim() || "Karya Galeri";
    const urutan = Number(el("orderInput")?.value || 1);
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
<<<<<<< HEAD
    formData.append("notes", notes);

    if (el("aiServiceStatus")) el("aiServiceStatus").textContent = "Memproses CNN & LLM...";
    appendLog(`Mengirim berkas "${file.name}" ke server AI (${CONFIG.API_BASE_URL}/analyze-asset)...`);

=======
    formData.append("urutan", String(urutan));

    setStatus("Mengirim gambar ke API klasifikasi & draf deskripsi...");
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
    const res = await fetch(`${CONFIG.API_BASE_URL}/analyze-asset`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
<<<<<<< HEAD
    if (!res.ok) throw new Error(data.error || `Server AI status ${res.status}`);

    const predClass = data.predicted_class || data.category || "Foto";
    const conf = Number(data.confidence ?? 0);
    state.analysisResult = data;

    if (el("predClassDisplay")) el("predClassDisplay").textContent = predClass;
    if (el("predConfDisplay")) el("predConfDisplay").textContent = `${conf}%`;
    if (el("confidenceBar")) el("confidenceBar").style.width = `${Math.min(100, conf)}%`;
    if (el("aiServiceStatus")) {
      el("aiServiceStatus").textContent = `Selesai (${data.llm_source || "AI"} • ${data.inference_ms || 0} ms)`;
    }
    if (el("categorySelect")) el("categorySelect").value = predClass;
    if (el("descInput")) el("descInput").value = data.draft_description || "";

    appendLog(`Inferensi selesai: Kategori ${predClass} (${conf}%). Silakan periksa & centang persetujuan kurator.`);
  } catch (err) {
    if (el("aiServiceStatus")) el("aiServiceStatus").textContent = "Gagal analisis";
    appendLog(`Error analisis AI: ${err.message}`, true);
  }
}

async function publishAsset() {
  try {
    const file = state.selectedFile || el("fileInput")?.files?.[0];
    if (!file) throw new Error("Pilih berkas gambar terlebih dahulu.");

    const idKarya = el("idKaryaInput")?.value?.trim();
    const licenseRef = el("licenseInput")?.value?.trim();
    const title = el("titleInput")?.value?.trim();
    const creatorName = el("creatorNameInput")?.value?.trim();
    const category = el("categorySelect")?.value || "Foto";
    const description = el("descInput")?.value?.trim() || "";
    const approved = el("curatorApproveCheck")?.checked;

    if (!idKarya) throw new Error("ID Karya Unik wajib diisi.");
    if (!licenseRef) throw new Error("Lisensi / Sumber Izin wajib diisi.");
    if (!title) throw new Error("Judul Karya wajib diisi.");
    if (!creatorName) throw new Error("Nama Kreator wajib diisi.");
    if (!approved) throw new Error("Centang kotak persetujuan kurator terlebih dahulu.");

    const fromAddress = state.walletAddress || (await connectWallet(false));
    if (!fromAddress) return;

    const net = getActiveNetwork();
    const allowed = await isCurator(fromAddress);
    if (!allowed) {
      throw new Error(`Akun ${fromAddress} tidak memiliki CURATOR_ROLE pada kontrak ${net.contractAddress}.`);
    }

    const kreatorAddress = el("creatorInput")?.value?.trim() || fromAddress;
    if (!window.ethers.isAddress(kreatorAddress)) {
      throw new Error("Alamat Wallet Kreator tidak valid.");
    }

    const aiConf = state.analysisResult?.confidence ?? null;

    const metadata = {
      name: title,
      category,
      description,
      creator_name: creatorName,
      creator_wallet: kreatorAddress,
      license_reference: licenseRef,
      ai_confidence: aiConf,
      attributes: [
        { trait_type: "ID Karya", value: idKarya },
        { trait_type: "Kategori", value: category },
        { trait_type: "Kreator", value: creatorName },
        { trait_type: "Lisensi", value: licenseRef },
      ],
    };

    appendLog("Mengunggah gambar & metadata JSON ke Pinata IPFS...");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("metadata", JSON.stringify(metadata));

    const upRes = await fetch(`${CONFIG.API_BASE_URL}/upload-ipfs`, {
      method: "POST",
      body: formData,
    });
    const ipfsData = await upRes.json();
    if (!upRes.ok || !ipfsData.token_uri) {
      throw new Error(ipfsData.error || "Gagal unggah ke Pinata IPFS.");
    }

    const metaCid = extractCid(ipfsData.token_uri);
    if (metaCid) {
      saveMetaCache(metaCid, {
        ...metadata,
        image: ipfsData.image_cid ? `ipfs://${ipfsData.image_cid}` : "",
        image_cid: ipfsData.image_cid || "",
      });
    }

    const aiCache = JSON.parse(localStorage.getItem("galeri_ai_cache") || "{}");
    aiCache[idKarya] = {
      confidence: aiConf,
      imageCid: ipfsData.image_cid || "",
    };
    localStorage.setItem("galeri_ai_cache", JSON.stringify(aiCache));

    appendLog(`IPFS berhasil! CID Gambar: ${ipfsData.image_cid} | Token URI: ${ipfsData.token_uri}`);
    appendLog(`Mengirim transaksi mintKarya ke ${net.label} (konfirmasi di MetaMask)...`);

    const browserProvider = new window.ethers.BrowserProvider(window.ethereum);
    const signer = await browserProvider.getSigner();
    const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, signer);

    const tx = await contract.mintKarya(idKarya, kreatorAddress, ipfsData.token_uri);
    appendLog(`Tx terkirim: ${tx.hash}. Menunggu konfirmasi blok...`);
    const receipt = await tx.wait();

    appendLog(
      `SUKSES! Karya "${title}" (${idKarya}) diterbitkan pada blok #${receipt.blockNumber} (Gas: ${receipt.gasUsed.toString()}).`
    );
  } catch (err) {
    appendLog(`Gagal penerbitan: ${err.message}`, true);
  }
}

/* === HALAMAN 3: VERIFIKASI & TRANSFER === */
async function verifyOnChain() {
  const box = el("verifyResult");
  if (!box) return;

  try {
    const query = el("verifyInput")?.value?.trim();
    if (!query) throw new Error("Masukkan ID Karya atau Token ID.");

    const net = getActiveNetwork();
    const provider = getReadProvider();
    if (!provider) throw new Error("Provider blockchain tidak tersedia.");

    const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, provider);
    box.textContent = "Membaca data dari smart contract...";

    if (/^\d+$/.test(query)) {
      const tokenId = BigInt(query);
      const [owner, uri, idKarya] = await Promise.all([
        contract.ownerOf(tokenId),
        contract.tokenURI(tokenId),
        contract.getIdKaryaByToken(tokenId),
      ]);
      const gw = ipfsToHttp(uri);
      box.innerHTML = `
        <div><strong>Token ID:</strong> ${tokenId.toString()} &bull; <strong>ID Karya:</strong> <code>${escapeHtml(idKarya)}</code></div>
        <div><strong>Pemilik Sah (ownerOf):</strong> <code>${owner}</code></div>
        <div><strong>Token URI:</strong> <a href="${escapeHtml(gw)}" target="_blank" rel="noreferrer"><code>${escapeHtml(uri)}</code></a></div>
      `;
    } else {
      const res = await contract.getKaryaById(query);
      if (!res.sudahTerbit) {
        box.textContent = `ID Karya "${query}" belum terdaftar pada kontrak ${net.contractAddress}.`;
        return;
      }
      const gw = ipfsToHttp(res.uriMetadata);
      box.innerHTML = `
        <div><strong>ID Karya:</strong> <code>${escapeHtml(query)}</code> &bull; <strong>Token ID:</strong> ${res.tokenId.toString()}</div>
        <div><strong>Kreator Asli:</strong> <code>${res.kreator}</code></div>
        <div><strong>Pemilik Saat Ini:</strong> <code>${res.pemilikSaatIni}</code></div>
        <div><strong>Token URI:</strong> <a href="${escapeHtml(gw)}" target="_blank" rel="noreferrer"><code>${escapeHtml(res.uriMetadata)}</code></a></div>
      `;
    }
  } catch (err) {
    box.textContent = `Verifikasi gagal: ${err.message}`;
  }
}

async function transferToken() {
  const box = el("transferInfo");
  if (!box) return;

  try {
    const tokenIdVal = el("transferTokenIdInput")?.value?.trim();
    const toAddress = el("transferToInput")?.value?.trim();
    if (!tokenIdVal || Number(tokenIdVal) < 1) throw new Error("Masukkan Token ID yang valid.");
    if (!window.ethers.isAddress(toAddress)) throw new Error("Alamat wallet penerima tidak valid.");

    const fromAddress = state.walletAddress || (await connectWallet(false));
    if (!fromAddress) return;

    const net = getActiveNetwork();
    const browserProvider = new window.ethers.BrowserProvider(window.ethereum);
    const signer = await browserProvider.getSigner();
    const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, signer);

    box.textContent = "Mengirim transaksi safeTransferFrom (konfirmasi di MetaMask)...";
    const tx = await contract.safeTransferFrom(fromAddress, toAddress, BigInt(tokenIdVal));
    const receipt = await tx.wait();

    box.innerHTML = `<strong>Transfer berhasil!</strong> Token ${tokenIdVal} dikirim ke <code>${toAddress}</code> pada blok #${receipt.blockNumber} (Tx: <code>${tx.hash}</code>).`;
    await loadTxHistory();
  } catch (err) {
    box.textContent = `Gagal transfer token: ${err.message}`;
  }
}

async function loadTxHistory() {
  const box = el("txHistoryList");
  if (!box) return;

  try {
    const net = getActiveNetwork();
    const provider = getReadProvider();
    if (!provider) return;

    const contract = new window.ethers.Contract(net.contractAddress, CONFIG.CONTRACT_ABI, provider);
    const latestBlock = await provider.getBlockNumber();
    const filter = contract.filters.Transfer();

    let logs = [];
    if (net.chainId === "0xaa36a7") {
      const step = 5000;
      const startBlock = Math.max(0, latestBlock - 50000);
      for (let from = startBlock; from <= latestBlock; from += step + 1) {
        const to = Math.min(latestBlock, from + step);
        try {
          const part = await contract.queryFilter(filter, from, to);
          logs = logs.concat(part);
        } catch (_) {}
      }
    } else {
      logs = await contract.queryFilter(filter, 0, "latest");
    }

    if (logs.length === 0) {
      box.innerHTML = `<p>Belum ada catatan transaksi token di ${net.label}.</p>`;
      return;
    }

    const items = logs
      .slice()
      .reverse()
      .map((ev) => {
        const { from, to, tokenId } = ev.args;
        const isMint = from === "0x0000000000000000000000000000000000000000";
        return `<li><span class="${isMint ? "badge-mint" : "badge-transfer"}">${isMint ? "MINT" : "TRANSFER"}</span> <strong>Token ${tokenId.toString()}</strong> | Dari: <code>${from.slice(0, 8)}...</code> &rarr; Ke: <code>${to.slice(0, 8)}...</code> (Blok #${ev.blockNumber})</li>`;
      })
      .join("");

    box.innerHTML = `<ul class="tx-list">${items}</ul>`;
  } catch (err) {
    box.innerHTML = `<p>Gagal memuat riwayat transaksi: ${escapeHtml(err.message)}</p>`;
  }
}

async function refreshCurrentPageData() {
  const page = document.body.dataset.page;
  if (page === "public-view" || page === "gallery") await loadPublicGallery();
  if (page === "verify") await loadTxHistory();
  if (page === "profile") await loadProfileWorks();
}

window.addEventListener("DOMContentLoaded", async () => {
  await syncLocalContractAddress();

  const savedMode = localStorage.getItem("galeri_net_mode") || "local";
  const modeSelect = el("networkModeSelect");
  if (modeSelect) {
    modeSelect.value = savedMode;
    modeSelect.addEventListener("change", async () => {
      localStorage.setItem("galeri_net_mode", modeSelect.value);
      const net = getActiveNetwork();
      if (el("statMyNetwork")) {
        el("statMyNetwork").textContent = net.label;
      }
      if (window.ethereum && state.walletAddress) {
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: net.chainId }],
          });
        } catch (_) {}
        await updateWalletUI(state.walletAddress);
      }
      await refreshCurrentPageData();
    });
  }

  el("btnConnect")?.addEventListener("click", () => connectWallet(false));

  if (window.ethereum && window.ethereum.on) {
    window.ethereum.on("accountsChanged", async (accounts) => {
      await updateWalletUI(accounts[0] || null);
      await refreshCurrentPageData();
    });
  }

  // Modal listeners
  el("btnCloseModal")?.addEventListener("click", closeArtDetailModal);
  el("artDetailModal")?.addEventListener("click", (e) => {
    if (e.target === el("artDetailModal")) closeArtDetailModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeArtDetailModal();
  });

  // Galeri Publik listeners
  el("btnRefreshGallery")?.addEventListener("click", loadPublicGallery);
  el("gallerySearchInput")?.addEventListener("input", renderGalleryCards);
  document.querySelectorAll("#categoryFilters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#categoryFilters .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeFilter = btn.dataset.cat || "Semua";
      renderGalleryCards();
    });
  });

  // Profil Pengguna listeners
  el("btnRefreshProfile")?.addEventListener("click", loadProfileWorks);
  el("profileSearchInput")?.addEventListener("input", renderProfileWorks);
  document.querySelectorAll("#profileFilterGroup .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#profileFilterGroup .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.profileVisFilter = btn.dataset.vis || "all";
      renderProfileWorks();
    });
  });

  // Kurasi listeners
  el("fileInput")?.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (f && el("fileNameDisplay")) {
      el("fileNameDisplay").textContent = `Berkas terpilih: ${f.name} (${Math.round(f.size / 1024)} KB)`;
      appendLog(`Berkas dipilih: ${f.name}`);
    }
  });
  el("btnAnalyze")?.addEventListener("click", analyzeImage);
  el("btnPublish")?.addEventListener("click", publishAsset);

  // Verifikasi listeners
  el("btnVerify")?.addEventListener("click", verifyOnChain);
  el("btnTransfer")?.addEventListener("click", transferToken);
  el("btnRefreshHistory")?.addEventListener("click", loadTxHistory);

  const params = new URLSearchParams(window.location.search);
  if (params.get("q") && el("verifyInput")) {
    el("verifyInput").value = params.get("q");
    verifyOnChain();
  }

  if (document.body.dataset.page !== "public-view") {
    await connectWallet(true);
  }
  await refreshCurrentPageData();
=======

    if (!res.ok) {
      throw new Error(data.detail || `API mengembalikan status ${res.status}`);
    }

    state.analysisResult = data;
    if (el("categorySelect")) el("categorySelect").value = data.predicted_category;
    if (el("descInput")) el("descInput").value = data.draft_description;
    if (el("confidenceInfo")) {
      el("confidenceInfo").textContent =
        `Prediksi CNN: ${data.predicted_category} (${data.confidence_percent}%) | Sumber deskripsi: ${data.description_source}`;
    }
    setStatus("Analisis selesai. Silakan periksa atau koreksi kategori & deskripsi sebelum unggah IPFS.");
  } catch (err) {
    setStatus(`Gagal menganalisis gambar (cek berkas atau layanan AI): ${err.message}`, true);
  }
}

async function uploadToPinataFile(file) {
  if (!CONFIG.PINATA_JWT) {
    throw new Error("PINATA_JWT belum diisi di CONFIG.");
  }
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { Authorization: `Bearer ${CONFIG.PINATA_JWT}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data.IpfsHash) {
    throw new Error(data.error?.details || data.error || "Gagal mengunggah file gambar ke Pinata IPFS.");
  }
  return data.IpfsHash;
}

async function uploadToPinataJSON(jsonObj, name = "metadata.json") {
  if (!CONFIG.PINATA_JWT) {
    throw new Error("PINATA_JWT belum diisi di CONFIG.");
  }
  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CONFIG.PINATA_JWT}`,
    },
    body: JSON.stringify({
      pinataMetadata: { name },
      pinataContent: jsonObj,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.IpfsHash) {
    throw new Error(data.error?.details || data.error || "Gagal mengunggah metadata JSON ke Pinata IPFS.");
  }
  return data.IpfsHash;
}

async function isCurator(address) {
  if (!window.ethereum || !address) return false;
  const iface = getEthersInterface();

  const curatorRoleHex = await window.ethereum.request({
    method: "eth_call",
    params: [
      {
        to: CONFIG.CONTRACT_ADDRESS,
        data: iface.encodeFunctionData("CURATOR_ROLE", []),
      },
      "latest",
    ],
  });
  const [curatorRole] = iface.decodeFunctionResult("CURATOR_ROLE", curatorRoleHex);

  const hasRoleHex = await window.ethereum.request({
    method: "eth_call",
    params: [
      {
        to: CONFIG.CONTRACT_ADDRESS,
        data: iface.encodeFunctionData("hasRole", [curatorRole, address]),
      },
      "latest",
    ],
  });
  const [allowed] = iface.decodeFunctionResult("hasRole", hasRoleHex);
  return Boolean(allowed);
}

async function mintKaryaSepolia(idKarya, kreatorAddress, uriMetadata) {
  const fromAddress = state.walletAddress || (await connectWallet());
  if (!fromAddress) {
    throw new Error("Wallet MetaMask belum terhubung.");
  }

  const targetKreator = kreatorAddress || fromAddress;
  if (!window.ethers.isAddress(targetKreator)) {
    throw new Error("Alamat kreator tidak valid.");
  }

  const iface = getEthersInterface();
  const dataHex = iface.encodeFunctionData("mintKarya", [
    idKarya,
    targetKreator,
    uriMetadata,
  ]);

  const txHash = await window.ethereum.request({
    method: "eth_sendTransaction",
    params: [
      {
        from: fromAddress,
        to: CONFIG.CONTRACT_ADDRESS,
        data: dataHex,
      },
    ],
  });

  return txHash;
}

async function getKaryaByIdSepolia(idKarya) {
  if (!window.ethereum) {
    throw new Error("MetaMask/provider Ethereum tidak tersedia.");
  }
  const iface = getEthersInterface();
  const callData = iface.encodeFunctionData("getKaryaById", [idKarya]);

  const rawResult = await window.ethereum.request({
    method: "eth_call",
    params: [
      {
        to: CONFIG.CONTRACT_ADDRESS,
        data: callData,
      },
      "latest",
    ],
  });

  const decoded = iface.decodeFunctionResult("getKaryaById", rawResult);
  return {
    kreator: decoded.kreator,
    tokenId: decoded.tokenId.toString(),
    pemilikSaatIni: decoded.pemilikSaatIni,
    uriMetadata: decoded.uriMetadata,
    sudahTerbit: decoded.sudahTerbit,
  };
}

async function publishAsset() {
  try {
    if (!state.selectedFile) {
      throw new Error("Belum ada gambar yang dipilih.");
    }

    const finalTitle = el("titleInput")?.value?.trim() || "Karya Galeri";
    const finalOrder = Number(el("orderInput")?.value || 1);
    const finalCategory = el("categorySelect")?.value || "Foto";
    const finalDesc = el("descInput")?.value?.trim() || "";
    const idKarya = el("idKaryaInput")?.value?.trim() || `KARYA-${finalOrder}`;
    const kreatorAddress = el("creatorInput")?.value?.trim() || state.walletAddress;

    setStatus("Mengunggah gambar ke IPFS...");
    const cidAset = await uploadToPinataFile(state.selectedFile);
    state.cidAset = cidAset;
    const uriAset = `ipfs://${cidAset}`;

    const metadata = {
      name: finalTitle,
      category: finalCategory,
      description: finalDesc,
      image: uriAset,
      attributes: [
        { trait_type: "Kategori", value: finalCategory },
        { trait_type: "Nomor Urut", value: finalOrder },
      ],
    };

    setStatus("Mengunggah metadata JSON final ke IPFS...");
    const cidMetadata = await uploadToPinataJSON(metadata, `metadata_${finalOrder}.json`);
    state.cidMetadata = cidMetadata;
    const uriMetadata = `ipfs://${cidMetadata}`;

    if (el("ipfsInfo")) {
      el("ipfsInfo").innerHTML = `
        <div>ID Karya: <code>${idKarya}</code></div>
        <div>CID Aset: <code>${cidAset}</code> (<code>${uriAset}</code>)</div>
        <div>CID Metadata: <code>${cidMetadata}</code> (<code>${uriMetadata}</code>)</div>
        <div>Preview Gateway: <a href="${CONFIG.IPFS_GATEWAY}${cidMetadata}" target="_blank" rel="noreferrer">Buka Metadata IPFS</a></div>
      `;
    }

    if (CONFIG.LIVE_MODE && window.ethereum) {
      setStatus("Mengirim transaksi mintKarya ke kontrak GaleriMultimedia di Sepolia...");
      const txHash = await mintKaryaSepolia(idKarya, kreatorAddress, uriMetadata);
      if (el("ipfsInfo")) {
        el("ipfsInfo").innerHTML += `
          <div>Tx Hash Sepolia: <code>${txHash}</code> (<a href="https://sepolia.etherscan.io/tx/${txHash}" target="_blank" rel="noreferrer">Lihat di Etherscan</a>)</div>
        `;
      }
      setStatus(`Transaksi mintKarya terkirim (${txHash}).`);
    } else {
      setStatus("CID gambar & metadata JSON berhasil dibuat.");
    }
  } catch (err) {
    setStatus(`Gagal unggah ke IPFS atau transaksi Sepolia: ${err.message}`, true);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  el("btnConnect")?.addEventListener("click", connectWallet);
  el("btnAnalyze")?.addEventListener("click", analyzeImage);
  el("btnPublish")?.addEventListener("click", publishAsset);
>>>>>>> 9b479f4f563012fc635998a0d32ee35896f8312e
});