// ELEMENTS
const sidebar = document.getElementById("sidebar");
const toggleBtn = document.getElementById("toggleBtn");
const mobileMenu = document.getElementById("mobileMenu");
const overlay = document.getElementById("overlay");

const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section");

// DESKTOP SIDEBAR COLLAPSE
toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("collapsed");
});

// MOBILE SIDEBAR
function openMobileMenu() {
    sidebar.classList.toggle("mobile-open");
    overlay.classList.toggle("show");

    mobileMenu.textContent =
        sidebar.classList.contains("mobile-open") ? "✕" : "☰";
}

mobileMenu.addEventListener("click", openMobileMenu);

// CLOSE MOBILE MENU
overlay.addEventListener("click", () => {
    sidebar.classList.remove("mobile-open");
    overlay.classList.remove("show");
    mobileMenu.textContent = "☰";
});

// NAVIGATION ACTIVE INDICATOR
navLinks.forEach(link => {
    link.addEventListener("click", () => {

        navLinks.forEach(item =>
            item.classList.remove("active")
        );

        link.classList.add("active");

        sidebar.classList.remove("mobile-open");
        overlay.classList.remove("show");
        mobileMenu.textContent = "☰";
    });
});

// AUTOMATIC ACTIVE SECTION DETECTION
const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            navLinks.forEach(link => {

                link.classList.toggle(
                    "active",
                    link.getAttribute("href") === "#" + entry.target.id
                );

            });

        }

    });

}, {
    threshold: 0.45
});

sections.forEach(section => observer.observe(section));
