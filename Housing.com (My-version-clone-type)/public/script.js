document.addEventListener("DOMContentLoaded", async () => {
    // Make city cards clickable to search that city
    document.querySelectorAll(".city-card").forEach((card) => {
        card.style.cursor = "pointer";
        card.addEventListener("click", () => {
            const cityName = card.querySelector("h3").innerText.trim();
            window.location.href = "search.html?location=" + encodeURIComponent(cityName);
        });
    });

    // Make banner Post Your Property button navigate properly
    const bannerBtn = document.querySelector("#banner button");
    if (bannerBtn) {
        bannerBtn.addEventListener("click", () => {
            window.location.href = "post-property.html";
        });
    }

    // Fetch properties from backend so newly posted properties appear automatically
    try {
        const res = await fetch("/api/properties");
        if (!res.ok) return;
        const properties = await res.json();

        const featuredContainer = document.getElementById("featured-container");
        const buyContainer = document.getElementById("buy-container");
        const rentContainer = document.getElementById("rent-container");
        const commercialContainer = document.getElementById("commercial-container");

        if (featuredContainer) {
            const featured = properties.filter((p) => p.featured).slice(0, 3);
            if (featured.length > 0) {
                featuredContainer.innerHTML = featured
                    .map(
                        (p) => `
                    <div class="property-card" data-id="${p.id}">
                        <img src="${p.image}" alt="${p.title}" onerror="this.src='images/house1.jpg'">
                        <div class="property-info">
                            <span class="property-type">For ${p.category === "Buy" ? "Sale" : p.category}</span>
                            <h3>${p.title}</h3>
                            <p>${p.location}</p>
                            <h3>${p.price}</h3>
                            <div class="property-details">
                                <span>${p.bhk}</span>
                                <span>${p.area}</span>
                            </div>
                            <a href="property-detail.html?id=${p.id}" class="view-details-btn">View Details</a>
                            <button type="button" class="fav-btn" data-id="${p.id}">♡ Favourite</button>
                        </div>
                    </div>`
                    )
                    .join("");
            }
        }

        function renderCategoryCards(container, list) {
            if (!container || list.length === 0) return;
            container.innerHTML = list
                .map(
                    (p) => `
                <div class="buy-card" data-id="${p.id}">
                    <img src="${p.image}" alt="${p.title}" onerror="this.src='images/house1.jpg'">
                    <div class="buy-info">
                        <h3>${p.title}</h3>
                        <p class="property-location">${p.location}</p>
                        <h3>${p.price}</h3>
                        <a href="property-detail.html?id=${p.id}" class="view-details-btn">View Details</a>
                        <button type="button" class="fav-btn" data-id="${p.id}">♡ Favourite</button>
                    </div>
                </div>`
                )
                .join("");
        }

        const buyList = properties.filter((p) => !p.featured && p.category === "Buy");
        const rentList = properties.filter((p) => !p.featured && p.category === "Rent");
        const commList = properties.filter((p) => !p.featured && p.category === "Commercial");

        renderCategoryCards(buyContainer, buyList);
        renderCategoryCards(rentContainer, rentList);
        renderCategoryCards(commercialContainer, commList);

        if (typeof window.syncFavButtons === "function") {
            window.syncFavButtons();
        }
    } catch (err) {
        console.log("Running in static mode:", err);
    }
});
// ```[cite: 1, 3]