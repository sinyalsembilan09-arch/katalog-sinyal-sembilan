const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQfIA9mzMY1HoesKcw7RbxDDCFX4FlSQx5WYFXddd5mWuuznllkbfcuRDnEXivKQT8NIUabchyexHnu/pub?gid=0&single=true&output=csv";

let allProducts = [];
let currentCategory = "Semua";

async function loadProducts() {
  const catalog = document.getElementById("catalog");
  try {
    const res = await fetch(SHEET_CSV_URL);
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    const csvText = await res.text();
    allProducts = parseCSV(csvText);
    renderProducts();
  } catch (err) {
    catalog.innerHTML =
      '<p class="status-msg">Gagal memuat katalog (' + err.message + '). Periksa koneksi internet.</p>';
  }
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let col = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (c === '"' && inQuotes && next === '"') {
      col += '"';
      i++;
    } else if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === "," && !inQuotes) {
      row.push(col.trim());
      col = "";
    } else if ((c === "\n" || c === "\r") && !inQuotes) {
      if (col !== "" || row.length > 0) {
        row.push(col.trim());
        rows.push(row);
      }
      row = [];
      col = "";
      if (c === "\r" && next === "\n") i++;
    } else {
      col += c;
    }
  }

  if (col !== "" || row.length > 0) {
    row.push(col.trim());
    rows.push(row);
  }

  // Ambil semua baris yang kolom A-nya berisi nama produk (lewati baris header "Nama" atau baris kosong)
  return rows
    .map(r => ({
      nama: (r[0] || "").trim(),
      kategori: (r[1] || "").trim(),
      deskripsi: (r[2] || "").trim(),
      gambar: (r[3] || "").trim(),
      link: (r[4] || "").trim()
    }))
    .filter(item => item.nama !== "" && item.nama.toLowerCase() !== "nama");
}

function renderProducts() {
  const catalog = document.getElementById("catalog");
  const keyword = document.getElementById("searchInput").value.toLowerCase().trim();

  const filtered = allProducts.filter(p => {
    const matchCat =
      currentCategory === "Semua" ||
      p.kategori.toLowerCase() === currentCategory.toLowerCase();
    const matchText =
      p.nama.toLowerCase().includes(keyword) ||
      p.deskripsi.toLowerCase().includes(keyword);
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    catalog.innerHTML =
      '<p class="status-msg">Belum ada produk di katalog.</p>';
    return;
  }

  catalog.innerHTML = "";
  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "card";

    if (product.gambar) {
      const img = document.createElement("img");
      img.className = "card-img";
      img.src = product.gambar;
      img.alt = product.nama;
      img.onerror = function () {
        const fallback = document.createElement("div");
        fallback.className = "card-img";
        fallback.textContent = "Sinyal Sembilan";
        this.replaceWith(fallback);
      };
      card.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "card-img";
      placeholder.textContent = "Sinyal Sembilan";
      card.appendChild(placeholder);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = product.kategori || "Produk";

    const title = document.createElement("div");
    title.className = "card-title";
    title.textContent = product.nama;

    const hint = document.createElement("div");
    hint.className = "tap-hint";
    hint.textContent = "Klik untuk detail →";

    body.appendChild(badge);
    body.appendChild(title);
    body.appendChild(hint);
    card.appendChild(body);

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
    img.onerror = function () {
      this.style.display = "none";
    };
  } else {
    img.style.display = "none";
  }

  document.getElementById("modalCategory").textContent = product.kategori || "Produk";
  document.getElementById("modalTitle").textContent = product.nama;
  document.getElementById("modalDesc").textContent = product.deskripsi || "Tidak ada deskripsi tambahan.";
  document.getElementById("modalLink").href = product.link || "#";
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
