// ==========================================
// LINK CSV GOOGLE SHEET SUDAH TERPASANG
// ==========================================
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfIA9mzMY1HoesKcw7RbxDDCFX4FlSQx5WYFXddd5mWuuznllkbfcuRDnEXivKQT8NIUabchyexHnu/pub?gid=0&single=true&output=csv";

let produkList = [];
const grid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
let kategoriAktif = "Semua";

// Parser CSV aman (mendukung tanda koma di dalam teks deskripsi)
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") i++;
      row.push(cell.trim());
      if (row.some(col => col !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some(col => col !== "")) rows.push(row);
  }
  return rows;
}

async function muatProdukDariSheet() {
  grid.innerHTML = `<div class="empty">Memuat katalog produk...</div>`;

  try {
    const response = await fetch(`${SHEET_CSV_URL}&t=${Date.now()}`);
    const csvText = await response.text();
    const rows = parseCSV(csvText);

    // Baris 0 adalah header (Nama, Kategori, Deskripsi, Gambar, Link TikTok)
    // Baris kosong otomatis dilewati
    produkList = rows.slice(1)
      .filter(cols => cols[0] && cols[4])
      .map(cols => ({
        nama: cols[0] || "",
        kategori: cols[1] || "Umum",
        deskripsi: cols[2] || "",
        gambar: cols[3] || "https://via.placeholder.com/300x200/1e293b/38bdf8?text=Sinyal+Sembilan",
        linkTiktok: cols[4] || "#"
      }));

    renderProduk();
  } catch (error) {
    grid.innerHTML = `<div class="empty">Gagal memuat data. Periksa koneksi atau link Google Sheet.</div>`;
  }
}

function renderProduk() {
  const kataKunci = searchInput.value.toLowerCase();
  grid.innerHTML = "";

  const hasil = produkList.filter(item => {
    const cocokKategori = kategoriAktif === "Semua" || item.kategori === kategoriAktif;
    const cocokTeks = item.nama.toLowerCase().includes(kataKunci) || 
                      item.deskripsi.toLowerCase().includes(kataKunci);
    return cocokKategori && cocokTeks;
  });

  if (hasil.length === 0) {
    grid.innerHTML = `<div class="empty">Belum ada produk di katalog.</div>`;
    return;
  }

  hasil.forEach(item => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${item.gambar}" alt="${item.nama}" loading="lazy">
      <div class="card-body">
        <div class="tag">${item.kategori}</div>
        <div class="card-title">${item.nama}</div>
        <div class="card-desc">${item.deskripsi}</div>
        <a href="${item.linkTiktok}" target="_blank" rel="noopener noreferrer" class="buy-btn">
          Cek di TikTok Shop
        </a>
      </div>
    `;
    grid.appendChild(card);
  });
}

searchInput.addEventListener("input", renderProduk);

filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    kategoriAktif = btn.dataset.kategori;
    renderProduk();
  });
});

muatProdukDariSheet();
