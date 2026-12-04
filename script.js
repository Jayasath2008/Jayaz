const tabs = document.querySelectorAll(".tab-btn");
const cards = document.querySelectorAll(".glass-card");
const searchInput = document.getElementById("search-input");
const emptyState = document.getElementById("empty-state");

let activeCategory = "all";

function filterCards() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  cards.forEach((card) => {
    const category = card.dataset.category;
    const title = card.dataset.title.toLowerCase();
    const desc = card.dataset.desc.toLowerCase();

    const matchesCategory = activeCategory === "all" || category === activeCategory;
    const matchesSearch = !query || title.includes(query) || desc.includes(query);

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
const modalDescription = document.getElementById("modal-description");
const closeModalBtn = document.getElementById("close-modal");
const modalDoneBtn = document.getElementById("modal-done");

document.querySelectorAll(".open-preview").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".glass-card");
    modalBadge.textContent = card.dataset.tag;
    modalHeading.textContent = card.dataset.title;
    modalDescription.textContent = card.dataset.desc;
    modal.hidden = false;
  });
});

function closeModal() {
  modal.hidden = true;
}

closeModalBtn.addEventListener("click", closeModal);
modalDoneBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// Quick Form Feedback
const quickForm = document.getElementById("quick-form");
const visitorEmail = document.getElementById("visitor-email");
const formFeedback = document.getElementById("form-feedback");

quickForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = visitorEmail.value.trim();

  if (!value || !value.includes("@")) {
    formFeedback.textContent = "Please enter a valid email address.";
    return;
  }

  formFeedback.textContent = `Invite noted for ${value}!`;
  quickForm.reset();
});

// Dynamic Footer Year
document.getElementById("year").textContent = new Date().getFullYear();
