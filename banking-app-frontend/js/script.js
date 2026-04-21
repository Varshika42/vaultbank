

const API = "http://localhost:8080/api";


function showAlert(id, msg, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = "alert " + type;
}

function clearAlert(id) {
    const el = document.getElementById(id);
    if (el) el.className = "alert hidden";
}

function setLoading(btnId, textId, spinnerId, loading) {
    const btn = document.getElementById(btnId);
    const txt = document.getElementById(textId);
    const spin = document.getElementById(spinnerId);
    if (!btn) return;
    btn.disabled = loading;
    if (txt)  txt.classList.toggle("hidden", loading);
    if (spin) spin.classList.toggle("hidden", !loading);
}

function clearErrors() {
    document.querySelectorAll(".input-error").forEach(el => el.textContent = "");
    document.querySelectorAll("input").forEach(el => el.style.borderColor = "");
}

function markError(inputId, errorId, msg) {
    const input = document.getElementById(inputId);
    const err   = document.getElementById(errorId);
    if (input) input.style.borderColor = "#dc2626";
    if (err)   err.textContent = msg;
}


document.addEventListener("DOMContentLoaded", function () {
    setupToggle("toggle-pw", "password");
    setupToggle("toggle-cpw", "confirm-password");
    setupToggle("toggle-current", "current-password");
    setupToggle("toggle-new", "new-password");
});

function setupToggle(btnId, inputId) {
    const btn   = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;
    btn.addEventListener("click", function () {
        const isPass = input.type === "password";
        input.type = isPass ? "text" : "password";
        btn.textContent = isPass ? "HIDE" : "SHOW";
    });
}


function login() {
    clearErrors();
    clearAlert("alert-msg");

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    
    let valid = true;
    if (!email) {
        markError("email", "email-err", "Email is required.");
        valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        markError("email", "email-err", "Please enter a valid email.");
        valid = false;
    }
    if (!password) {
        markError("password", "pw-err", "Password is required.");
        valid = false;
    }
    if (!valid) return;

    setLoading("login-btn", "login-text", "login-spinner", true);

    fetch(API + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })
    .then(res => {
        if (!res.ok) return res.text().then(t => { throw new Error(t || "Invalid credentials."); });
        return res.json();
    })
    .then(user => {
        
        localStorage.setItem("userId",   user.id);
        localStorage.setItem("userName", user.name || "User");
        localStorage.setItem("userEmail", user.email);
        localStorage.setItem("userBalance", user.balance || 0);

        showAlert("alert-msg", "Login successful! Redirecting…", "success");
        setTimeout(() => { window.location.href = "dashboard.html"; }, 800);
    })
    .catch(err => {
        let msg = err.message;
        
        if (msg.includes("User not found"))  msg = "No account found with this email.";
        if (msg.includes("Invalid password")) msg = "Incorrect password. Please try again.";
        showAlert("alert-msg", msg, "error");
    })
    .finally(() => {
        setLoading("login-btn", "login-text", "login-spinner", false);
    });
}


function register() {
    clearErrors();
    clearAlert("alert-msg");

    const name     = document.getElementById("name").value.trim();
    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirm  = document.getElementById("confirm-password").value;

    let valid = true;

    if (!name) {
        markError("name", "name-err", "Full name is required.");
        valid = false;
    }
    if (!email) {
        markError("email", "email-err", "Email is required.");
        valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        markError("email", "email-err", "Please enter a valid email.");
        valid = false;
    }
    if (!password) {
        markError("password", "pw-err", "Password is required.");
        valid = false;
    } else if (password.length < 6) {
        markError("password", "pw-err", "Password must be at least 6 characters.");
        valid = false;
    }
    if (password !== confirm) {
        markError("confirm-password", "cpw-err", "Passwords do not match.");
        valid = false;
    }
    if (!valid) return;

    setLoading("register-btn", "reg-text", "reg-spinner", true);

    fetch(API + "/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
    })
    .then(res => {
        if (!res.ok) return res.text().then(t => { throw new Error(t || "Registration failed."); });
        return res.json();
    })
    .then(() => {
        showAlert("alert-msg", "Account created! Redirecting to login…", "success");
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
    })
    .catch(err => {
        let msg = err.message;
        if (msg.includes("already exists")) msg = "An account with this email already exists.";
        showAlert("alert-msg", msg, "error");
    })
    .finally(() => {
        setLoading("register-btn", "reg-text", "reg-spinner", false);
    });
}


document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    if (document.getElementById("login-btn"))    login();
    if (document.getElementById("register-btn")) register();
});
