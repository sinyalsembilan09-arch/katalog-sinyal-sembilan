const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfIA9mzMY1HoesKcw7RbxDDCFX4FlSQx5WYFXddd5mWuuznllkbfcuRDnEXivKQT8NIUabchyexHnu/pubhtml?gid=0&single=true&output=csv";

let allProducts = [];
let currentCategory = "Semua";

async function loadProducts() {
  try {
    const res = await fetch(SHEET_CSV_URL);
    const csvText = await res.text();
    allProducts = parseCSV(csvText);
    renderProducts();
  } catch (err) {
    document.getElementById("catalog").innerHTML =
      '<p style="grid-column:1/-1;text-align:center;color:#94a3b8;">Gagal memuat produk.</p>';
  }
}

function parseCSV(text) {
  const rows = [];
  let row = [], col = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], next = text[i + 1];
    if (c === '"' && inQuotes && next === '"') { col += '"'; i++; }
    else if (c === '"') { inQuotes = !inQuotes; }
    else if (c === ',' && !inQuotes) { row.push(col.trim()); col = ""; }
    else if ((c === '\n' || c === '\r') && !inQuotes) {
      if (col !== "" || row.length > 0) { row.push(col.trim()); rows.push(row); }
      row = []; col = "";
      if (c === '\r' && next === '\n') i++;
    } else { col += c; }
  }
  if (col !== "" || row.length > 0) { row.push(col.trim()); rows.push(row); }
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => h.toLowerCase());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => obj[h] = r[idx] || "");
    return obj;
  }).filter(item => item.nama);
}

function renderProducts() {
  const catalog = document.getElementById("catalog");
  const keyword = document.getElementById("searchInput").value.toLowerCase();

  const filtered = allProducts.filter(p => {
    const matchCat = currentCategory === "Semua" ||
      (p.kategori && p.kategori.toLowerCase() === currentCategory.toLowerCase());
    const matchText = (p.nama || "").toLowerCase().includes(keyword) ||
      (p.deskripsi || "").toLowerCase().includes(keyword);
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    catalog.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:30px 0;">Belum ada produk di katalog.</p>';
    return;
  }

  catalog.innerHTML = "";
  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "card";

    const imgHtml = product.gambar
      ? `<img class="card-img" src="${product.gambar}" alt="${product.nama}">`
      : `<div class="card-img">Sinyal Sembilan</div>`;

    card.innerHTML = `
      ${imgHtml}
      <div class="card-body">
        <span class="badge">${product.kategori || "Produk"}</span>
        <div class="card-title">${product.nama}</div>
        <div class="tap-hint">Klik untuk detail →</div>
      </div>
    `;

    card.addEventListener("click", () => openModal(product));
    catalog.appendChild(card);
  });
}

function openModal(product) {
  const modal = document.getElementById("productModal");
  const img = document.getElementById("modalImg");
  if (product.gambar) {
    img.src = product.gambar;
    img.style.display = "block";
  } else {
    img.style.display = "none";
  }
  document.getElementById("modalCategory").textContent = product.kategori || "Produk";
  document.getElementById("modalTitle").textContent = product.nama;
  document.getElementById("modalDesc").textContent = product.deskripsi || "Tidak ada deskripsi tambahan.";
  document.getElementById("modalLink").href = product["link tiktok"] || product.linktiktok || "#";
  modal.classList.remove("hidden");
}

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("productModal").classList.add("hidden");
});

document.getElementById("productModal").addEventListener("click", (e) => {
  if (e.target.id === "productModal") {
    document.getElementById("productModal").classList.add("hidden");
  }
});

document.getElementById("searchInput").addEventListener("input", renderProducts);

document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderProducts();
  });
});

loadProducts();
