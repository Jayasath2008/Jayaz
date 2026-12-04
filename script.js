const WHATSAPP_NUMBER = "94759448230"; // 0759448230
const SEARCH_COUNT_KEY = "jayaz_nok_search_count";

const tabs = document.querySelectorAll(".tab-btn");
const cards = document.querySelectorAll(".glass-card");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search-btn");
const emptyState = document.getElementById("empty-state");
const showingCountText = document.getElementById("showing-count-text");
const searchCountDisplay = document.getElementById("search-count-display");
const heroSearchCount = document.getElementById("hero-search-count");

const selectedItemsBox = document.getElementById("selected-items-box");
const customerNoteInput = document.getElementById("customer-note");
const selectionBar = document.getElementById("selection-bar");
const selectedCountEl = document.getElementById("selected-count");
const selectedSummaryEl = document.getElementById("selected-summary");
const clearSelectionBtn = document.getElementById("clear-selection-btn");
const barBuyBtn = document.getElementById("bar-buy-btn");

let activeCategory = "all";
let selectedTitles = [];
let searchDebounceTimer = null;

// Load & render search counter
function getSearchCount() {
  const raw = localStorage.getItem(SEARCH_COUNT_KEY);
  const num = parseInt(raw, 10);
  return Number.isNaN(num) ? 0 : num;
}

function renderSearchCount(count) {
  searchCountDisplay.textContent = String(count);
  heroSearchCount.textContent = String(count);
}

let totalSearches = getSearchCount();
renderSearchCount(totalSearches);

function normalizeText(str) {
  return (str || "")
    .toLowerCase()
    .replace(/×/g, "x")
    .replace(/\s+/g, " ");
}

function filterCards() {
  const query = normalizeText(searchInput.value.trim());
  let visibleCount = 0;

  cards.forEach((card) => {
    const category = card.dataset.category;
    const searchable = normalizeText(
      `${card.dataset.title} ${card.dataset.tag} ${card.dataset.sizes} ${card.dataset.desc}`
    );

    const matchesCategory = activeCategory === "all" || category === activeCategory;
    const matchesSearch = !query || searchable.includes(query);

    const show = matchesCategory && matchesSearch;
    card.style.display = show ? "flex" : "none";
    if (show) visibleCount++;
  });

  emptyState.hidden = visibleCount > 0;
  showingCountText.textContent = `Showing ${visibleCount} of ${cards.length} seal items`;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeCategory = tab.dataset.category;
    filterCards();
  });
});

searchInput.addEventListener("input", () => {
  filterCards();

  const val = searchInput.value.trim();
  clearTimeout(searchDebounceTimer);
  if (val.length > 0) {
    searchDebounceTimer = setTimeout(() => {
      totalSearches += 1;
      localStorage.setItem(SEARCH_COUNT_KEY, String(totalSearches));
      renderSearchCount(totalSearches);
    }, 500);
  }
});

clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  activeCategory = "all";
  tabs.forEach((t) => t.classList.toggle("active", t.dataset.category === "all"));
  filterCards();
  searchInput.focus();
});

// Multi-Selection Logic
function syncSelectionUI() {
  cards.forEach((card) => {
    const title = card.dataset.title;
    const isSelected = selectedTitles.includes(title);
    card.classList.toggle("is-selected", isSelected);

    const btn = card.querySelector(".toggle-select");
    if (btn) {
      btn.classList.toggle("selected", isSelected);
      btn.textContent = isSelected ? "✓ Selected" : "Select Item";
    }
  });

  if (selectedTitles.length > 0) {
    selectionBar.hidden = false;
    selectedCountEl.textContent = `${selectedTitles.length} item${selectedTitles.length > 1 ? "s" : ""} selected`;
    selectedSummaryEl.textContent = selectedTitles.join(" • ");
    selectedItemsBox.value = selectedTitles.map((t, i) => `${i + 1}. ${t}`).join("\n");
  } else {
    selectionBar.hidden = true;
    selectedSummaryEl.textContent = "";
    if (!selectedItemsBox.dataset.manualEdit) {
      selectedItemsBox.value = "";
    }
  }
}

function toggleSelectItem(title) {
  const idx = selectedTitles.indexOf(title);
  if (idx > -1) {
    selectedTitles.splice(idx, 1);
  } else {
    selectedTitles.push(title);
  }
  selectedItemsBox.dataset.manualEdit = "";
  syncSelectionUI();
}

document.querySelectorAll(".toggle-select").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".glass-card");
    toggleSelectItem(card.dataset.title);
  });
});

clearSelectionBtn.addEventListener("click", () => {
  selectedTitles = [];
  selectedItemsBox.dataset.manualEdit = "";
  syncSelectionUI();
});

selectedItemsBox.addEventListener("input", () => {
  selectedItemsBox.dataset.manualEdit = "true";
});

function buildWhatsAppUrl(itemsText, noteText) {
  const cleanItems = (itemsText || "").trim() || "General NOK Oil Seal Inquiry";
  const cleanNote = (noteText || "").trim();
  const message = `Hello JAYAZ (0759448230), I want to buy/inquire about:\n${cleanItems}${
    cleanNote ? `\n\nNotes / Qty / Location: ${cleanNote}` : ""
  }`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

barBuyBtn.addEventListener("click", () => {
  const url = buildWhatsAppUrl(selectedItemsBox.value, customerNoteInput.value);
  window.open(url, "_blank", "noopener,noreferrer");
});

// Modal Preview Logic
const modal = document.getElementById("preview-modal");
const modalBadge = document.getElementById("modal-badge");
const modalHeading = document.getElementById("modal-heading");
const modalSizes = document.getElementById("modal-sizes");
const modalDescription = document.getElementById("modal-description");
const closeModalBtn = document.getElementById("close-modal");
const modalSelectBtn = document.getElementById("modal-select-btn");
const modalWaBtn = document.getElementById("modal-wa-btn");

let activeModalCard = null;

document.querySelectorAll(".open-preview").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".glass-card");
    activeModalCard = card;
    const title = card.dataset.title;

    modalBadge.textContent = card.dataset.tag;
    modalHeading.textContent = title;
    modalSizes.innerHTML = `<strong>Size (ID × OD × W):</strong> ${card.dataset.sizes}`;
    modalDescription.textContent = card.dataset.desc;

    const isSelected = selectedTitles.includes(title);
    modalSelectBtn.textContent = isSelected ? "✓ Selected (Click to Remove)" : "Select This Seal";
    modalWaBtn.href = buildWhatsAppUrl(title, customerNoteInput.value);

    modal.hidden = false;
  });
});

modalSelectBtn.addEventListener("click", () => {
  if (!activeModalCard) return;
  const title = activeModalCard.dataset.title;
  toggleSelectItem(title);
  const isSelected = selectedTitles.includes(title);
  modalSelectBtn.textContent = isSelected ? "✓ Selected (Click to Remove)" : "Select This Seal";
});

function closeModal() {
  modal.hidden = true;
}

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// Order Form Submit -> Open WhatsApp
const quickForm = document.getElementById("quick-form");
const formFeedback = document.getElementById("form-feedback");

quickForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const itemsVal = selectedItemsBox.value.trim();
  const noteVal = customerNoteInput.value.trim();
  const url = buildWhatsAppUrl(itemsVal, noteVal);

  formFeedback.innerHTML = `Opening WhatsApp to 0759448230... <a href="${url}" target="_blank" rel="noopener noreferrer" style="color:#22d3ee;text-decoration:underline;">Open WhatsApp</a>`;
  window.open(url, "_blank", "noopener,noreferrer");
});

// Dynamic Year
document.getElementById("year").textContent = new Date().getFullYear();
