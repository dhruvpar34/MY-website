// WanderWay frontend demo: simple browser-side interactions.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let enquiries = JSON.parse(localStorage.getItem("ww-enquiries") || "[]");
let reviews = JSON.parse(localStorage.getItem("ww-reviews") || "[]");
let users = JSON.parse(localStorage.getItem("ww-users") || "[]");
let itinerary = [];

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function saveData() {
  localStorage.setItem("ww-enquiries", JSON.stringify(enquiries));
  localStorage.setItem("ww-reviews", JSON.stringify(reviews));
  localStorage.setItem("ww-users", JSON.stringify(users));
  updateAdmin();
}

// Mobile navigation
$("#menu-toggle").addEventListener("click", () => $("#main-nav").classList.toggle("open"));
$$(".main-nav a").forEach(link => link.addEventListener("click", () => $("#main-nav").classList.remove("open")));

// Destination filters and search
let activeFilter = "all";
function filterDestinations() {
  const query = $("#search-destination").value.trim().toLowerCase();
  let visible = 0;
  $$(".destination-card").forEach(card => {
    const matchesType = activeFilter === "all" || card.dataset.type === activeFilter;
    const matchesText = !query || card.dataset.name.toLowerCase().includes(query);
    card.style.display = matchesType && matchesText ? "block" : "none";
    if (matchesType && matchesText) visible++;
  });
  $("#empty-destinations").hidden = visible !== 0;
}
$$(".filter").forEach(button => {
  button.addEventListener("click", () => {
    $$(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterDestinations();
  });
});
$("#travel-search").addEventListener("submit", event => {
  event.preventDefault();
  const type = $("#search-type").value;
  activeFilter = type;
  $$(".filter").forEach(item => item.classList.toggle("active", item.dataset.filter === type));
  filterDestinations();
  $("#destinations").scrollIntoView({ behavior: "smooth" });
  showToast("Showing destinations that match your search.");
});

// Auth modal: demonstration only; never use this pattern for real passwords.
let authMode = "register";
function openAuth(mode) {
  authMode = mode;
  $("#auth-title").textContent = mode === "register" ? "Create your account" : "Welcome back";
  $("#auth-submit").textContent = mode === "register" ? "Create account" : "Log in";
  $("#name-field").style.display = mode === "register" ? "block" : "none";
  $("#auth-switch").innerHTML = mode === "register"
    ? 'Already registered? <button type="button" id="switch-auth">Log in</button>'
    : 'New to WanderWay? <button type="button" id="switch-auth">Create account</button>';
  $("#auth-modal").classList.add("open");
  $("#auth-modal").setAttribute("aria-hidden", "false");
  $("#switch-auth").addEventListener("click", () => openAuth(authMode === "register" ? "login" : "register"));
}
$("#register-open").addEventListener("click", () => openAuth("register"));
$("#login-open").addEventListener("click", () => openAuth("login"));
$("#modal-close").addEventListener("click", closeAuth);
$(".modal-backdrop").addEventListener("click", closeAuth);
function closeAuth() {
  $("#auth-modal").classList.remove("open");
  $("#auth-modal").setAttribute("aria-hidden", "true");
}
$("#auth-form").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#auth-email").value.trim().toLowerCase();
  const password = $("#auth-password").value;
  if (authMode === "register") {
    if (users.some(user => user.email === email)) return showToast("An account with this email already exists.");
    users.push({ name: $("#auth-name").value.trim(), email, password });
    showToast("Demo account created. Welcome to WanderWay!");
  } else {
    const user = users.find(item => item.email === email && item.password === password);
    if (!user) return showToast("Demo account not found. Register first.");
    showToast("Welcome back, " + user.name + "!");
  }
  saveData();
  closeAuth();
  $("#auth-form").reset();
});

// Package details
$$(".package-book").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.package;
    showToast(name + " — sample package. Send an enquiry to request details.");
    $("#contact").scrollIntoView({ behavior: "smooth" });
  });
});

// Shared enquiry helper
function addEnquiry(type, details) {
  enquiries.unshift({ type, details, date: new Date().toLocaleDateString() });
  saveData();
}

// Hotel search form
$("#hotel-form").addEventListener("submit", event => {
  event.preventDefault();
  const details = `${$("#hotel-city").value} · ${$("#hotel-checkin").value} to ${$("#hotel-checkout").value} · ${$("#hotel-guests").value}`;
  addEnquiry("Hotel search", details);
  showToast("Hotel search saved as a demo enquiry. No room has been reserved.");
});

// Flight form
$("#swap-flight").addEventListener("click", () => {
  const from = $("#flight-from").value;
  $("#flight-from").value = $("#flight-to").value;
  $("#flight-to").value = from;
});
$("#flight-form").addEventListener("submit", event => {
  event.preventDefault();
  const details = `${$("#flight-from").value} → ${$("#flight-to").value} · ${$("#flight-date").value} · ${$("#flight-travellers").value}`;
  addEnquiry("Flight search", details);
  showToast("Flight search saved as a demo enquiry. No ticket was booked.");
});

// Itinerary planner
$("#itinerary-form").addEventListener("submit", event => {
  event.preventDefault();
  itinerary.push({
    place: $("#itinerary-place").value.trim(),
    activity: $("#itinerary-activity").value.trim(),
    day: $("#itinerary-day").value
  });
  renderItinerary();
  $("#itinerary-activity").value = "";
});
function renderItinerary() {
  const list = $("#itinerary-list");
  list.innerHTML = "";
  if (!itinerary.length) {
    list.innerHTML = '<p class="muted small">Your planned activities will appear here.</p>';
    return;
  }
  itinerary.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "itinerary-item";
    const text = document.createElement("span");
    const day = document.createElement("strong");
    day.textContent = item.day;
    text.append(day, document.createTextNode(item.activity + " · " + item.place));
    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.textContent = "Remove";
    remove.type = "button";
    remove.addEventListener("click", () => {
      itinerary.splice(index, 1);
      renderItinerary();
    });
    row.append(text, remove);
    list.append(row);
  });
}

// Reviews
$("#review-form").addEventListener("submit", event => {
  event.preventDefault();
  reviews.unshift({
    name: $("#review-name").value.trim(),
    rating: Number($("#review-rating").value),
    text: $("#review-text").value.trim()
  });
  saveData();
  $("#review-form").reset();
  showToast("Thank you. Your review has been added to the demo admin panel.");
});

// Contact form
$("#contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = event.currentTarget.querySelector('input[placeholder="Full name"]').value.trim();
  const email = event.currentTarget.querySelector('input[type="email"]').value.trim();
  const message = event.currentTarget.querySelector("textarea").value.trim();
  addEnquiry("Contact message", `${name} (${email}): ${message}`);
  event.currentTarget.reset();
  showToast("Thanks! Your demo message has been recorded in this browser.");
});

// Admin panel
$("#admin-toggle").addEventListener("click", () => {
  const panel = $("#admin-panel");
  panel.hidden = !panel.hidden;
  $("#admin-toggle").textContent = panel.hidden ? "Open admin panel" : "Close admin panel";
  updateAdmin();
});
function updateAdmin() {
  $("#user-count").textContent = users.length;
  $("#booking-count").textContent = enquiries.length;
  $("#review-count").textContent = reviews.length;
  const bookingList = $("#admin-bookings");
  bookingList.innerHTML = "";
  if (!enquiries.length) bookingList.innerHTML = '<li class="muted">No enquiries yet.</li>';
  enquiries.slice(0, 6).forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${item.type}: ${item.details} (${item.date})`;
    bookingList.append(li);
  });
  const reviewList = $("#admin-reviews");
  reviewList.innerHTML = "";
  if (!reviews.length) reviewList.innerHTML = '<li class="muted">No reviews yet.</li>';
  reviews.slice(0, 6).forEach(item => {
    const li = document.createElement("li");
    li.textContent = `${"★".repeat(item.rating)} — ${item.name}: ${item.text}`;
    reviewList.append(li);
  });
}
updateAdmin();

// Set sensible minimum dates for travel date inputs.
const today = new Date().toISOString().split("T")[0];
["search-date", "hotel-checkin", "hotel-checkout", "flight-date"].forEach(id => {
  $("#" + id).min = today;
});
