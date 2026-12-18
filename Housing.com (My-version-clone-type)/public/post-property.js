document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("property-form");
    const statusMsg = document.getElementById("post-message");

    // Pre-fill owner name/email if logged in
    const userJson = localStorage.getItem("loggedInUser");
    if (userJson) {
        const user = JSON.parse(userJson);
        if (form.owner && !form.owner.value) form.owner.value = user.name || "";
        if (form.email && !form.email.value) form.email.value = user.email || "";
        if (form.phone && !form.phone.value && user.phone) form.phone.value = user.phone;
    }

    // Read selected image as base64 if uploaded
    let selectedImageBase64 = "";
    const fileInput = form.querySelector('input[name="images"]');
    if (fileInput) {
        fileInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                selectedImageBase64 = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const payload = {
            category: formData.get("category"),
            title: formData.get("title"),
            type: formData.get("type"),
            bedrooms: formData.get("bedrooms"),
            bathrooms: formData.get("bathrooms"),
            area: formData.get("area"),
            price: formData.get("price"),
            city: formData.get("city"),
            location: formData.get("location"),
            address: formData.get("address"),
            description: formData.get("description"),
            owner: formData.get("owner"),
            phone: formData.get("phone"),
            email: formData.get("email"),
            imageData: selectedImageBase64
        };

        if (statusMsg) {
            statusMsg.style.color = "#555";
            statusMsg.innerText = "Posting your property...";
        }

        try {
            const res = await fetch("/api/properties", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (!res.ok) {
                if (statusMsg) {
                    statusMsg.style.color = "red";
                    statusMsg.innerText = data.error || "Failed to post property.";
                }
                return;
            }

            if (statusMsg) {
                statusMsg.style.color = "green";
                statusMsg.innerText = "Property posted successfully! Redirecting to details...";
            }

            setTimeout(() => {
                window.location.href = `property-detail.html?id=${data.property.id}`;
            }, 800);
        } catch (err) {
            if (statusMsg) {
                statusMsg.style.color = "red";
                statusMsg.innerText = "Server error. Make sure Node server is running.";
            }
        }
    });
});
