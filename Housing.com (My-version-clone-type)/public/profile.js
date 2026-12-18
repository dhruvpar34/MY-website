document.addEventListener("DOMContentLoaded", async () => {
    const guestNotice = document.getElementById("guest-notice");
    const profileContent = document.getElementById("profile-content");
    const visitorPanel = document.getElementById("visitor-panel");
    const dealerPanel = document.getElementById("dealer-panel");
    const logoutBtn = document.getElementById("logout-btn");

    const rawUser = localStorage.getItem("loggedInUser");
    if (!rawUser) {
        guestNotice.classList.remove("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        return;
    }

    const user = JSON.parse(rawUser);
    const role = (user.role || "visitor").toLowerCase();

    profileContent.classList.remove("hidden");

    const displayName = user.name || "User";
    document.getElementById("user-avatar").innerText = displayName.charAt(0).toUpperCase();
    document.getElementById("user-name").innerText = displayName;
    document.getElementById("user-role").innerText = role;
    document.getElementById("user-email").innerText = user.email || "Not provided";
    document.getElementById("user-phone").innerText = user.phone || "Not provided";
    document.getElementById("user-age").innerText = user.age || "Not provided";
    document.getElementById("user-gender").innerText = user.gender || "Not provided";

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("loggedInUser");
            localStorage.removeItem("authToken");
            window.location.href = "login.html";
        });
    }

    if (role === "visitor") {
        visitorPanel.classList.remove("hidden");
        renderVisitorFavourites();
    } else {
        dealerPanel.classList.remove("hidden");
        await loadDealerDashboard(user);
    }
});

function renderVisitorFavourites() {
    const favs = JSON.parse(localStorage.getItem("favouriteProperties")) || [];
    const listEl = document.getElementById("visitor-favourites-list");
    document.getElementById("visitor-fav-count").innerText = favs.length;

    if (favs.length === 0) {
        listEl.innerHTML = "<p>No favourite properties saved yet.</p>";
        return;
    }

    listEl.innerHTML = favs.map((prop) => `
        <div class="item-card">
            <img src="${prop.image || "images/house1.jpg"}" alt="${prop.title || "Property"}" onerror="this.src='images/house1.jpg'">
            <div class="item-body">
                <h4>${prop.title || "Property"}</h4>
                <p>${prop.location || ""}</p>
                <div class="item-price">${prop.price || ""}</div>
                <div class="item-actions">
                    <a href="property-detail.html?id=${encodeURIComponent(prop.id)}" class="view-link">View Details</a>
                </div>
            </div>
        </div>
    `).join("");
}

let currentDealerProperties = [];

function renderDealerStatsAndCards(properties) {
    const listEl = document.getElementById("dealer-properties-list");
    const total = properties.length;
    const buyCount = properties.filter((p) => p.category === "Buy").length;
    const rentOrCommCount = properties.filter((p) => p.category !== "Buy").length;

    document.getElementById("dealer-total-count").innerText = total;
    document.getElementById("dealer-buy-count").innerText = buyCount;
    document.getElementById("dealer-rent-count").innerText = rentOrCommCount;

    if (total === 0) {
        listEl.innerHTML = `<p>No properties posted yet. Click <strong>+ Post New Property</strong> to add one.</p>`;
        return;
    }

    listEl.innerHTML = properties.map((prop) => `
        <div class="item-card" id="prop-card-${prop.id}">
            <img src="${prop.image || "images/house1.jpg"}" alt="${prop.title || "Property"}" onerror="this.src='images/house1.jpg'">
            <div class="item-body">
                <h4>${prop.title || "Untitled Property"}</h4>
                <p>${prop.location || ""} • ${prop.category || ""}</p>
                <div class="item-price">${prop.price || ""}</div>
                <div class="item-actions">
                    <a href="property-detail.html?id=${encodeURIComponent(prop.id)}" class="view-link">View</a>
                    <button type="button" class="delete-btn" onclick="deleteProperty('${prop.id}')">Delete</button>
                </div>
            </div>
        </div>
    `).join("");
}

async function loadDealerDashboard(user) {
    const statusEl = document.getElementById("dashboard-status");

    try {
        const res = await fetch("/api/properties");
        if (!res.ok) {
            statusEl.innerText = "Could not load properties from the server.";
            renderDealerStatsAndCards([]);
            return;
        }

        const allProps = await res.json();
        currentDealerProperties = allProps.filter((p) => {
            const emailMatch = user.email && p.email && p.email.toLowerCase() === user.email.toLowerCase();
            const phoneMatch = user.phone && p.phone && String(p.phone) === String(user.phone);
            const ownerMatch = !p.email && user.name && p.owner && p.owner.toLowerCase() === user.name.toLowerCase();
            return emailMatch || phoneMatch || ownerMatch;
        });

        statusEl.innerText = `Showing ${currentDealerProperties.length} property listing(s) for ${user.name || user.email}.`;
        renderDealerStatsAndCards(currentDealerProperties);
    } catch (err) {
        statusEl.innerText = "Backend server not reachable; showing local dealer listings if any.";
        currentDealerProperties = JSON.parse(localStorage.getItem("dealerProperties")) || [];
        renderDealerStatsAndCards(currentDealerProperties);
    }
}

async function deleteProperty(id) {
    try {
        const res = await fetch(`/api/properties/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });
        if (!res.ok) {
            alert("Failed to delete property from server.");
            return;
        }
    } catch (err) {
        alert("Server error while deleting property.");
        return;
    }

    currentDealerProperties = currentDealerProperties.filter((p) => String(p.id) !== String(id));
    renderDealerStatsAndCards(currentDealerProperties);
}