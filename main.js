// let key1 = "A123BC";  // h1 = 1415
// let key2 = "B456DE";  // h1 = 1415 (коллизия!)

import { HashTable, isValidKey, hashFunction, hashFunction2 } from "./logic.js";

const ht = new HashTable();
const keyInput = document.getElementById("keyInput");
const valueInput = document.getElementById("valueInput");
const insertBtn = document.getElementById("insertBtn");
const searchBtn = document.getElementById("searchBtn");
const removeBtn = document.getElementById("removeBtn");
const tableBody = document.querySelector("#hashTableDisplay tbody");
const fillPercentage = document.getElementById("fillPercentage");
const fillCount = document.getElementById("fillCount");
const totalSize = document.getElementById("totalSize");
const pagination = document.getElementById("pagination");

const PAGE_SIZE = 100;
let currentPage = 0;
let totalFilled = 0;

function updateStats() {
  const percentage = ((ht.count / ht.size) * 100).toFixed(1);
  fillPercentage.textContent = `${percentage}%`;
  fillCount.textContent = ht.count;
  totalSize.textContent = ht.size;
  totalFilled = ht.count;
}

function renderPage() {
  const start = currentPage * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  tableBody.innerHTML = "";
  const fragment = document.createDocumentFragment();

  let count = 0;
  for (let i = 0; i < ht.size && count < end; i++) {
    const cell = ht.table[i];
    if (cell) {
      if (count >= start) {
        const status = cell.deleted
          ? '<span style="color:#999; font-style:italic;">[удалено]</span>'
          : cell.value;
        const key = cell.deleted ? `<del>${cell.key}</del>` : cell.key;
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${i}</td><td>${key}</td><td>${status}</td>`;
        fragment.appendChild(tr);
      }
      count++;
    }
  }

  tableBody.appendChild(fragment);
  renderPagination(Math.ceil(totalFilled / PAGE_SIZE));
  updateStats();
}

function renderPagination(pages) {
  pagination.innerHTML = "";
  for (let p = 0; p < pages; p++) {
    const btn = document.createElement("button");
    btn.textContent = p + 1;
    btn.disabled = p === currentPage;
    btn.style.margin = "0 2px";
    btn.onclick = () => {
      currentPage = p;
      renderPage();
    };
    pagination.appendChild(btn);
  }
}

function getCollisionStats() {
  const stats = new Array(ht.size).fill(0);
  for (let i = 0; i < ht.size; i++) {
    const cell = ht.table[i];
    if (cell && !cell.deleted) {
      const key = cell.key;
      const h1 = hashFunction(key);
      const h2 = hashFunction2(key);
      let index = h1;
      let collisions = 0;
      while (ht.table[index] && ht.table[index].key !== key) {
        collisions++;
        index = (h1 + collisions * h2) % ht.size;
      }
      stats[i] = collisions;
    }
  }
  return stats;
}

function exportToExcel() {
  const stats = getCollisionStats();
  let csv = "Индекс сегмента;Количество коллизий;Статус;Ключ;Значение\n";
  for (let i = 0; i < ht.size; i++) {
    const cell = ht.table[i];
    const collisions = stats[i];
    let status = "Пусто",
      key = "",
      value = "";
    if (cell) {
      status = cell.deleted ? "Удалено" : "Заполнено";
      key = cell.key;
      value = cell.value;
    }
    csv += `${i};${collisions};${status};${key};${value}\n`;
  }
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hash_table_stats.csv";
  a.click();
  URL.revokeObjectURL(url);
}

insertBtn.addEventListener("click", () => {
  const key = keyInput.value.trim().toUpperCase();
  const value = valueInput.value.trim();
  if (!key || !value) return alert("Введите ключ и значение");
  if (!isValidKey(key)) return alert("Неверный формат ключа: A123BC");
  const success = ht.insert(key, value);
  if (success) {
    keyInput.value = valueInput.value = "";
    currentPage = 0;
    renderPage();
    alert("Добавлено");
  } else alert("Ошибка: переполнено или дубликат");
});

searchBtn.addEventListener("click", () => {
  const key = keyInput.value.trim().toUpperCase();
  if (!key) return alert("Введите ключ");
  const value = ht.search(key);
  alert(value ? `Найдено: ${value}` : "Не найдено");
});

removeBtn.addEventListener("click", () => {
  const key = keyInput.value.trim().toUpperCase();
  if (!key) return alert("Введите ключ");
  const success = ht.remove(key);
  if (success) {
    currentPage = Math.min(
      currentPage,
      Math.ceil((totalFilled - 1) / PAGE_SIZE) - 1 || 0
    );
    renderPage();
    alert("Удалено");
  } else alert("Не найдено");
});

document.getElementById("generateBtn").addEventListener("click", () => {
  for (let i = 0; i < 500; i++) {
    const key =
      String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
      String((Math.random() * 900 + 100) | 0).padStart(3, "0") +
      String.fromCharCode(65 + Math.floor(Math.random() * 26)) +
      String.fromCharCode(65 + Math.floor(Math.random() * 26));
    ht.insert(key, `Значение ${i + 1}`);
  }
  currentPage = 0;
  renderPage();
});

document.getElementById("exportBtn").addEventListener("click", () => {
  exportToExcel();
  alert("Экспорт: hash_table_stats.csv");
});

keyInput.addEventListener(
  "keypress",
  (e) => e.key === "Enter" && valueInput.focus()
);
valueInput.addEventListener(
  "keypress",
  (e) => e.key === "Enter" && insertBtn.click()
);

renderPage(); 
