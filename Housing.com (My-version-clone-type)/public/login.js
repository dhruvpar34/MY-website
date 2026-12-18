const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const title = document.getElementById("form-title");
const subtitle = document.getElementById("form-subtitle");

const loginText = document.getElementById("switch-login");
const signupText = document.getElementById("switch-signup");

const message = document.getElementById("message");

function showSignup() {
    loginForm.classList.add("hidden");
    signupForm.classList.remove("hidden");

    title.innerText = "Create Account";
    subtitle.innerText = "Join us and find your dream home.";

    loginText.classList.add("hidden");
    signupText.classList.remove("hidden");

    message.innerText = "";
}

function showLogin() {
    signupForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    title.innerText = "Welcome Back!";
    subtitle.innerText = "Login to continue your journey.";

    signupText.classList.add("hidden");
    loginText.classList.remove("hidden");

    message.innerText = "";
}

function togglePassword(id) {
    const password = document.getElementById(id);
    password.type = password.type === "password" ? "text" : "password";
}

// Login Form Submit -> Calls Backend /api/login
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    message.style.color = "#555";
    message.innerText = "Logging in...";

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.innerText = data.error || "Login failed.";
            return;
        }

        localStorage.setItem("loggedInUser", JSON.stringify(data.user));
        localStorage.setItem("authToken", data.token);

        message.style.color = "green";
        message.innerText = "Login successful! Redirecting...";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);
    } catch (err) {
        message.style.color = "red";
        message.innerText = "Server error. Make sure Node server is running.";
    }
});

// Signup Form Submit -> Calls Backend /api/signup
signupForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const phone = document.getElementById("signup-phone").value.trim();
    const age = Number(document.getElementById("signup-age").value);
    const gender = document.getElementById("signup-gender").value;
    const role = document.getElementById("signup-role").value;
    const password = document.getElementById("signup-password").value;

    message.style.color = "#555";
    message.innerText = "Creating account...";

    try {
        const response = await fetch("/api/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, phone, age, gender, role, password })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.innerText = data.error || "Signup failed.";
            return;
        }

        localStorage.setItem("loggedInUser", JSON.stringify(data.user));
        localStorage.setItem("authToken", data.token);

        message.style.color = "green";
        message.innerText = "Account created! Redirecting...";

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);
    } catch (err) {
        message.style.color = "red";
        message.innerText = "Server error. Make sure Node server is running.";
    }
});