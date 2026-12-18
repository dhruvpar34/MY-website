let searchInput = document.getElementById("location-input");
let searchForm = document.getElementById("result-search");
let resultContainer = document.getElementById("result-container");
let resultCount = document.getElementById("result-count");
let noResults = document.getElementById("no-results");

let url = new URLSearchParams(window.location.search);
let searchWord = url.get("location") || "";
searchInput.value = searchWord;

function createCard(property) {
    return `
        <div class="result-card">
            <img src="${property.image}" alt="${property.title}" onerror="this.src='images/house1.jpg'">
            <div class="result-info">
                <span class="result-category">
                    For ${property.category === "Buy" ? "Sale" : property.category}
                </span>
                <h3>${property.title}</h3>
                <p>${property.location}</p>
                <div class="result-price">
                    ${property.price}
                </div>
                <div class="result-details">
                    <span>${property.bhk || property.type}</span>
                    <span>${property.area || property.category}</span>
                </div>
                <a href="property-detail.html?id=${property.id}" style="text-decoration:none;">
                    <button type="button">View Details</button>
                </a>
            </div>
        </div>
    `;
}

async function searchProperties(word) {
    try {
        const res = await fetch(`/api/properties?location=${encodeURIComponent(word)}`);
        const filteredProperties = await res.json();

        resultCount.innerText = filteredProperties.length + " Properties Found";

        if (filteredProperties.length > 0) {
            resultContainer.style.display = "grid";
            noResults.style.display = "none";
            resultContainer.innerHTML = filteredProperties.map(createCard).join("");
        } else {
            resultContainer.innerHTML = "";
            resultContainer.style.display = "none";
            noResults.style.display = "block";
            resultCount.innerText = "0 Properties Found";
        }
    } catch (err) {
        resultCount.innerText = "Error loading properties. Make sure server is running.";
    }
}

searchProperties(searchWord);

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    let value = searchInput.value.trim();
    let newURL = "search.html?location=" + encodeURIComponent(value);
    window.location.href = newURL;
});
