// Shared Authentication & Profile Menu Handler across all pages
document.addEventListener("DOMContentLoaded", () => {
    const userJson = localStorage.getItem("loggedInUser");
    const user = userJson ? JSON.parse(userJson) : null;

    const navBtnContainer = document.getElementById("nav-btn");
    const profileArea = document.getElementById("profile-area");
    const loginNavLink = document.getElementById("login-nav-link");

    if (user) {
        if (profileArea && navBtnContainer) {
            profileArea.style.display = "block";
            if (loginNavLink) loginNavLink.style.display = "none";

            const userNameEl = document.getElementById("user-name");
            const userEmailEl = document.getElementById("user-email");
            if (userNameEl) userNameEl.innerText = user.name;
            if (userEmailEl) userEmailEl.innerText = user.email;
        } else if (loginNavLink) {
            loginNavLink.innerText = `Hi, ${user.name.split(" ")[0]}`;
            loginNavLink.href = "#";
            loginNavLink.title = "Click to logout";
            loginNavLink.addEventListener("click", (e) => {
                e.preventDefault();
                if (confirm("Do you want to logout?")) {
                    logoutUser();
                }
            });
        }
    }

    const profileBtn = document.getElementById("profile-btn");
    const profileMenu = document.getElementById("profile-menu");
    if (profileBtn && profileMenu) {
        profileBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            profileMenu.style.display =
                profileMenu.style.display === "block" ? "none" : "block";
        });

        document.addEventListener("click", () => {
            profileMenu.style.display = "none";
        });
    }

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", logoutUser);
    }
});

async function logoutUser() {
    const token = localStorage.getItem("authToken");
    try {
        await fetch("/api/logout", {
            method: "POST",
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
    } catch (e) {}
    localStorage.removeItem("loggedInUser");
    localStorage.removeItem("authToken");
    window.location.href = "index.html";
}
