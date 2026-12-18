document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    const statusMsg = document.getElementById("contact-message");

    // Pre-fill subject if arriving from a property detail page
    const params = new URLSearchParams(window.location.search);
    const ownerPhone = params.get("phone");
    const propTitle = params.get("property");
    if (propTitle && form.subject) {
        form.subject.value = `Inquiry about: ${propTitle}`;
    } else if (ownerPhone && form.subject) {
        form.subject.value = `Inquiry for Owner (${ownerPhone})`;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const payload = {
            name: form.name.value.trim(),
            email: form.email.value.trim(),
            phone: form.phone.value.trim(),
            subject: form.subject.value.trim(),
            message: form.message.value.trim()
        };

        if (statusMsg) {
            statusMsg.style.color = "#555";
            statusMsg.innerText = "Sending message...";
        }

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (!res.ok) {
                if (statusMsg) {
                    statusMsg.style.color = "red";
                    statusMsg.innerText = data.error || "Failed to send message.";
                }
                return;
            }

            if (statusMsg) {
                statusMsg.style.color = "green";
                statusMsg.innerText = data.message;
            }
            form.reset();
        } catch (err) {
            if (statusMsg) {
                statusMsg.style.color = "red";
                statusMsg.innerText = "Server error. Make sure Node server is running.";
            }
        }
    });
});
