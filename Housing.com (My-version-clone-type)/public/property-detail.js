document.addEventListener("DOMContentLoaded", async () => {
    const url = new URLSearchParams(window.location.search);
    const propertyId = url.get("id");

    if (propertyId === null) {
        document.querySelector(".property-info").innerHTML =
            "<h2>Property Not Found</h2><p>Please go back and select a property.</p>";
        return;
    }

    try {
        const res = await fetch(`/api/properties/${encodeURIComponent(propertyId)}`);
        if (!res.ok) throw new Error("Not found");
        const property = await res.json();

        document.getElementById("property-title").innerText = property.title;
        document.getElementById("property-category").innerText =
            property.category === "Buy" ? "For Sale" : "For " + property.category;
        document.getElementById("property-location").innerText = property.location;
        document.getElementById("property-price").innerText = property.price;
        document.getElementById("property-image").src = property.image;
        document.getElementById("property-bhk").innerText = property.bhk;
        document.getElementById("property-bathroom").innerText = property.bathroom;
        document.getElementById("property-area").innerText = property.area;
        document.getElementById("property-status").innerText = property.status;
        document.getElementById("property-description").innerText = property.description;
        document.getElementById("property-type").innerText = property.type;
        document.getElementById("property-furnishing").innerText = property.furnishing;
        document.getElementById("property-floor").innerText = property.floor;
        document.getElementById("property-facing").innerText = property.facing;
        document.getElementById("property-parking").innerText = property.parking;
        document.getElementById("owner-name").innerText = property.owner;

        document.getElementById("contact-button").href =
            `contact.html?phone=${encodeURIComponent(property.phone)}&property=${encodeURIComponent(property.title)}`;
    } catch (err) {
        document.querySelector(".property-info").innerHTML =
            "<h2>Property Not Found</h2><p>Please go back and select a property.</p>";
    }
});
