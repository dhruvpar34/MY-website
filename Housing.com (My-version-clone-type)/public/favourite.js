document.addEventListener("DOMContentLoaded", () => {
    const FAV_KEY = "favouriteProperties";

    function getFavs() {
        return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    }

    function saveFavs(list) {
        localStorage.setItem(FAV_KEY, JSON.stringify(list));
    }

    function syncFavButtons() {
        const favIds = new Set(getFavs().map((item) => String(item.id)));
        document.querySelectorAll(".fav-btn").forEach((btn) => {
            const isFav = favIds.has(String(btn.dataset.id));
            btn.classList.toggle("is-fav", isFav);
            btn.textContent = isFav ? "♥ Favourited" : "♡ Favourite";
        });
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".fav-btn");
        if (!btn) return;

        const user = JSON.parse(localStorage.getItem("loggedInUser") || "null");
        if (!user) {
            alert("Please log in first to save favourite properties.");
            window.location.href = "login.html";
            return;
        }

        const card = btn.closest(".property-card, .buy-card, .rent-card, .commercial-card");
        const id = String(btn.dataset.id);
        const headings = card ? card.querySelectorAll("h3") : [];
        const title = headings[0]?.innerText.trim() || "Property";
        const price = headings[1]?.innerText.trim() || "";
        const location =
            card?.querySelector(".property-location, .property-info > p, .rent-info > p, .commercial-info > p")?.innerText.trim() || "";
        const image = card?.querySelector("img")?.getAttribute("src") || "images/house1.jpg";

        let favs = getFavs();
        const exists = favs.some((item) => String(item.id) === id);

        if (exists) {
            favs = favs.filter((item) => String(item.id) !== id);
        } else {
            favs.push({ id, title, location, price, image, fav: true });
        }

        saveFavs(favs);
        syncFavButtons();
    });

    syncFavButtons();
    setTimeout(syncFavButtons, 300);
});

document.addEventListener("DOMContentLoaded", () => {
    function getUser() {
        try {
            const u = JSON.parse(localStorage.getItem("loggedInUser") || "null");
            return u && u.email ? u : null;
        } catch {
            return null;
        }
    }

    function getFavKey(user) {
        return `favourites_${user.email}`;
    }

    function getFavs() {
        const user = getUser();
        if (!user) return [];
        return JSON.parse(localStorage.getItem(getFavKey(user))) || [];
    }

    function saveFavs(list) {
        const user = getUser();
        if (!user) return;
        localStorage.setItem(getFavKey(user), JSON.stringify(list));
    }

    function syncFavButtons() {
        const favIds = new Set(getFavs().map((item) => String(item.id)));
        document.querySelectorAll(".fav-btn").forEach((btn) => {
            const isFav = favIds.has(String(btn.dataset.id));
            btn.classList.toggle("is-fav", isFav);
            btn.textContent = isFav ? "♥ Favourited" : "♡ Favourite";
        });
    }

    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".fav-btn");
        if (!btn) return;

        const user = getUser();
        if (!user) {
            alert("Please log in first to save favourite properties.");
            window.location.href = "login.html";
            return;
        }

        const card = btn.closest(".property-card, .buy-card, .rent-card, .commercial-card");
        const id = String(btn.dataset.id);
        const headings = card ? card.querySelectorAll("h3") : [];
        const title = headings[0]?.innerText.trim() || "Property";
        const price = headings[1]?.innerText.trim() || "";
        const location =
            card?.querySelector(".property-location, .property-info > p, .rent-info > p, .commercial-info > p")?.innerText.trim() || "";
        const image = card?.querySelector("img")?.getAttribute("src") || "images/house1.jpg";
        const link = card?.querySelector(".view-details-btn")?.getAttribute("href") || `property-detail.html?id=${id}`;

        let favs = getFavs();
        const exists = favs.some((item) => String(item.id) === id);

        if (exists) {
            favs = favs.filter((item) => String(item.id) !== id);
        } else {
            favs.push({ id, title, location, price, image, link, fav: true });
        }

        saveFavs(favs);
        syncFavButtons();
        if (typeof window.renderFavouritesPage === "function") {
            window.renderFavouritesPage();
        }
    });

    window.getLoggedInFavUser = getUser;
    window.getUserFavs = getFavs;
    window.saveUserFavs = saveFavs;
    window.syncFavButtons = syncFavButtons;

    syncFavButtons();
    setTimeout(syncFavButtons, 300);
});