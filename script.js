const WHATSAPP_NUMBER = "94759448230"; // 0759448230

const tabs = document.querySelectorAll(".tab-btn");
const cards = document.querySelectorAll(".glass-card");
const searchInput = document.getElementById("search-input");
const emptyState = document.getElementById("empty-state");

let activeCategory = "all";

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
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeCategory = tab.dataset.category;
    filterCards();
  });
});

searchInput.addEventListener("input", filterCards);

// Modal Preview Logic
const modal = document.getElementById("preview-modal");
const modalBadge = document.getElementById("modal-badge");
const modalHeading = document.getElementById("modal-heading");
const modalSizes = document.getElementById("modal-sizes");
const modalDescription = document.getElementById("modal-description");
const closeModalBtn = document.getElementById("close-modal");
const modalWaBtn = document.getElementById("modal-wa-btn");

document.querySelectorAll(".open-preview").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".glass-card");
    const title = card.dataset.title;
    const sizes = card.dataset.sizes;

    modalBadge.textContent = card.dataset.tag;
    modalHeading.textContent = title;
    modalSizes.innerHTML = `<strong>Available Metric Sizes:</strong><br>${sizes}`;
    modalDescription.textContent = card.dataset.desc;

    const msg = encodeURIComponent(
      `Hello JAYAZ, I would like to inquire about "${title}". Sizes: ${sizes}`
    );
    modalWaBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;

    modal.hidden = false;
  });
});

function closeModal() {
  modal.hidden = true;
}

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// WhatsApp Inquiry Form
const quickForm = document.getElementById("quick-form");
const sealRequestInput = document.getElementById("seal-request");
const sealQtyInput = document.getElementById("seal-qty");
const formFeedback = document.getElementById("form-feedback");

quickForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const sealVal = sealRequestInput.value.trim();
  const extraVal = sealQtyInput.value.trim();

  if (!sealVal) {
    formFeedback.textContent = "Please enter the seal type or size (e.g. NOK TC 35x52x8).";
    return;
  }

  const text = `Hello JAYAZ, I need a seal inquiry:\n• Seal / Size: ${sealVal}${
    extraVal ? `\n• Details / Qty: ${extraVal}` : ""
  }`;
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

  formFeedback.innerHTML = `Opening WhatsApp to 0759448230... <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="color:#818cf8;text-decoration:underline;">Click here if it didn't open</a>`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  quickForm.reset();
});

// Dynamic Footer Year
document.getElementById("year").textContent = new Date().getFullYear();
