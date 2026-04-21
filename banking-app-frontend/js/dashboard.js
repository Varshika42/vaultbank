
let currentUser = {
    id:      localStorage.getItem("userId"),
    name:    localStorage.getItem("userName") || "User",
    email:   localStorage.getItem("userEmail") || "",
    balance: parseFloat(localStorage.getItem("userBalance")) || 0
};

let allTransactions = [];


if (!currentUser.id) {
    window.location.href = "login.html";
}


document.addEventListener("DOMContentLoaded", function () {
    renderUserInfo();
    setupNav();
    setupMobileMenu();
    setupLogout();
    setupDeposit();
    setupWithdraw();
    setupHistory();
    setupSettings();
    loadTransactions(); 
});


function renderUserInfo() {
    const initials = getInitials(currentUser.name);

    setText("greet-name",      currentUser.name.split(" ")[0]);
    setText("nav-name",        currentUser.name);
    setInner("nav-avatar",     initials);
    setInner("settings-avatar", initials);
    setText("settings-name",   currentUser.name);
    setText("settings-email",  currentUser.email);
    setInner("hero-id",        currentUser.id);
    setInner("hero-balance",   formatCurrency(currentUser.balance));
    setInner("wd-balance",     formatCurrency(currentUser.balance));
}

function getInitials(name) {
    return name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
}

function formatCurrency(val) {
    return "₹" + parseFloat(val).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function setText(id, val)  { const el = document.getElementById(id); if (el) el.textContent = val; }
function setInner(id, val) { const el = document.getElementById(id); if (el) el.innerHTML = val; }


function updateBalance(newBalance) {
    currentUser.balance = newBalance;
    localStorage.setItem("userBalance", newBalance);
    setInner("hero-balance", formatCurrency(newBalance));
    setInner("wd-balance",   formatCurrency(newBalance));
}


function setupNav() {
    document.querySelectorAll("[data-tab]").forEach(btn => {
        btn.addEventListener("click", function () {
            switchTab(this.dataset.tab);
        });
    });
}

function switchTab(tabId) {
    
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

    
    const tab = document.getElementById("tab-" + tabId);
    if (tab) tab.classList.add("active");

    
    const btn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
    if (btn) btn.classList.add("active");

    
    if (tabId === "history") renderTransactions();

    
    closeSidebar();
}


function setupMobileMenu() {
    const sidebar  = document.getElementById("sidebar");
    const overlay  = createOverlay();
    const hamburger = document.getElementById("hamburger");

    if (hamburger) {
        hamburger.addEventListener("click", () => {
            sidebar.classList.toggle("open");
            overlay.classList.toggle("open");
        });
    }
    overlay.addEventListener("click", closeSidebar);
}

function createOverlay() {
    let overlay = document.getElementById("sidebar-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "sidebar-overlay";
        overlay.className = "sidebar-overlay";
        document.body.appendChild(overlay);
    }
    return overlay;
}

function closeSidebar() {
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("open");
}


function setupLogout() {
    const doLogout = () => {
        localStorage.clear();
        window.location.href = "login.html";
    };
    bindClick("logout-btn",       doLogout);
    bindClick("topbar-logout",    doLogout);
    bindClick("settings-logout",  doLogout);
}


function setupDeposit() {
    
    document.querySelectorAll("#tab-deposit .preset").forEach(btn => {
        btn.addEventListener("click", function () {
            document.getElementById("dep-amount").value = this.dataset.val;
            document.querySelectorAll("#tab-deposit .preset").forEach(b => b.classList.remove("selected"));
            this.classList.add("selected");
        });
    });

    bindClick("dep-btn", doDeposit);
}

function doDeposit() {
    clearAlert("dep-alert");
    const amountStr = document.getElementById("dep-amount").value;
    const err       = document.getElementById("dep-err");

    const amount = parseFloat(amountStr);
    if (!amountStr || isNaN(amount) || amount <= 0) {
        if (err) err.textContent = "Please enter a valid amount greater than 0.";
        return;
    }
    if (err) err.textContent = "";

    setLoading2("dep-btn", "dep-btn-txt", "dep-spin", true);

    const url = `${API}/transaction/deposit?userId=${currentUser.id}&amount=${amount}`;

    fetch(url, { method: "POST" })
    .then(res => {
        if (!res.ok) return res.text().then(t => { throw new Error(t || "Deposit failed."); });
        return res.json();
    })
    .then(user => {
        updateBalance(user.balance);
        document.getElementById("dep-amount").value = "";
        document.querySelectorAll("#tab-deposit .preset").forEach(b => b.classList.remove("selected"));
        showAlertIn("dep-alert", `✓ ₹${formatNum(amount)} deposited successfully! New balance: ${formatCurrency(user.balance)}`, "success");
        loadTransactions(); // refresh recent list
    })
    .catch(err => {
        showAlertIn("dep-alert", err.message, "error");
    })
    .finally(() => {
        setLoading2("dep-btn", "dep-btn-txt", "dep-spin", false);
    });
}


function setupWithdraw() {
    document.querySelectorAll("#tab-withdraw .preset").forEach(btn => {
        btn.addEventListener("click", function () {
            document.getElementById("wd-amount").value = this.dataset.val;
            document.querySelectorAll("#tab-withdraw .preset").forEach(b => b.classList.remove("selected"));
            this.classList.add("selected");
        });
    });

    bindClick("wd-btn", doWithdraw);
}

function doWithdraw() {
    clearAlert("wd-alert");
    const amountStr = document.getElementById("wd-amount").value;
    const err       = document.getElementById("wd-err");

    const amount = parseFloat(amountStr);
    if (!amountStr || isNaN(amount) || amount <= 0) {
        if (err) err.textContent = "Please enter a valid amount greater than 0.";
        return;
    }
    if (amount > currentUser.balance) {
        if (err) err.textContent = "";
        showAlertIn("wd-alert", `Insufficient balance. Your balance is ${formatCurrency(currentUser.balance)}.`, "error");
        return;
    }
    if (err) err.textContent = "";

    setLoading2("wd-btn", "wd-btn-txt", "wd-spin", true);

    const url = `${API}/transaction/withdraw?userId=${currentUser.id}&amount=${amount}`;

    fetch(url, { method: "POST" })
    .then(res => {
        if (!res.ok) return res.text().then(t => { throw new Error(t || "Withdrawal failed."); });
        return res.json();
    })
    .then(user => {
        updateBalance(user.balance);
        document.getElementById("wd-amount").value = "";
        document.querySelectorAll("#tab-withdraw .preset").forEach(b => b.classList.remove("selected"));
        showAlertIn("wd-alert", `✓ ₹${formatNum(amount)} withdrawn successfully! New balance: ${formatCurrency(user.balance)}`, "success");
        loadTransactions();
    })
    .catch(err => {
        let msg = err.message;
        if (msg.includes("Insufficient")) msg = `Insufficient balance. Your balance is ${formatCurrency(currentUser.balance)}.`;
        showAlertIn("wd-alert", msg, "error");
    })
    .finally(() => {
        setLoading2("wd-btn", "wd-btn-txt", "wd-spin", false);
    });
}


function setupHistory() {
    document.querySelectorAll(".filter").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
            this.classList.add("active");
            renderTransactions(this.dataset.filter);
        });
    });
}

function loadTransactions() {
    fetch(`${API}/transaction/history?userId=${currentUser.id}`)
    .then(res => res.json())
    .then(data => {
        allTransactions = data || [];
        renderRecentOnDashboard();
        renderTransactions();
    })
    .catch(() => {
        allTransactions = [];
    });
}

function renderTransactions(filter) {
    filter = filter || document.querySelector(".filter.active")?.dataset.filter || "ALL";
    const list = document.getElementById("txn-list");
    if (!list) return;

    let txns = allTransactions;
    if (filter !== "ALL") txns = txns.filter(t => t.type === filter);

    if (!txns.length) {
        list.innerHTML = `<div class="empty-msg">${filter === "ALL" ? "No transactions yet." : "No " + filter.toLowerCase() + "s yet."}</div>`;
        return;
    }

    list.innerHTML = txns.map(t => txnRowHTML(t)).join("");
}

function renderRecentOnDashboard() {
    const list = document.getElementById("recent-list");
    if (!list) return;

    const recent = allTransactions.slice(0, 5);
    if (!recent.length) {
        list.innerHTML = `<div class="empty-msg">No transactions yet.</div>`;
        return;
    }
    list.innerHTML = recent.map(t => txnRowHTML(t)).join("");
}

function txnRowHTML(t) {
    const isDep  = t.type === "DEPOSIT";
    const sign   = isDep ? "+" : "−";
    const cls    = isDep ? "dep" : "wd";
    const icon   = isDep ? "↑" : "↓";
    const label  = isDep ? "Deposit" : "Withdrawal";
    const dateStr = formatDate(t.date);

    return `
    <div class="txn-row">
        <div class="txn-icon ${cls}">${icon}</div>
        <div class="txn-info">
            <div class="txn-type">${label}</div>
            <div class="txn-date">${dateStr}</div>
        </div>
        <div>
            <div class="txn-amount ${cls}">${sign}${formatCurrency(t.amount)}</div>
            <div class="txn-bal">Bal: ${formatCurrency(t.balanceAfterTransaction)}</div>
        </div>
    </div>`;
}

function formatDate(dateVal) {
    if (!dateVal) return "—";
    const d = new Date(dateVal);
    if (isNaN(d)) return "—";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
           " " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}


function setupSettings() {
    setupToggle2("tog-old", "old-pw");
    setupToggle2("tog-new", "new-pw");
    bindClick("pw-btn", doChangePassword);
}

function doChangePassword() {
    clearAlert("pw-alert");
    const oldPw  = document.getElementById("old-pw").value;
    const newPw  = document.getElementById("new-pw").value;
    const errEl  = document.getElementById("npw-err");

    if (!oldPw) { showAlertIn("pw-alert", "Please enter your current password.", "error"); return; }
    if (!newPw || newPw.length < 6) {
        if (errEl) errEl.textContent = "New password must be at least 6 characters.";
        return;
    }
    if (oldPw === newPw) {
        if (errEl) errEl.textContent = "New password must be different from current password.";
        return;
    }
    if (errEl) errEl.textContent = "";

    setLoading2("pw-btn", "pw-btn-txt", "pw-spin", true);

    const url = `${API}/auth/change-password?userId=${currentUser.id}&oldPassword=${encodeURIComponent(oldPw)}&newPassword=${encodeURIComponent(newPw)}`;

    fetch(url, { method: "PUT" })
    .then(res => {
        if (!res.ok) return res.text().then(t => { throw new Error(t || "Password change failed."); });
        return res.text();
    })
    .then(msg => {
        showAlertIn("pw-alert", "✓ " + msg, "success");
        document.getElementById("old-pw").value = "";
        document.getElementById("new-pw").value = "";
    })
    .catch(err => {
        let msg = err.message;
        if (msg.includes("Old password is incorrect")) msg = "Current password is incorrect. Please try again.";
        showAlertIn("pw-alert", msg, "error");
    })
    .finally(() => {
        setLoading2("pw-btn", "pw-btn-txt", "pw-spin", false);
    });
}


function showAlertIn(id, msg, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = "alert " + type;
}


function bindClick(id, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", fn);
}

function setLoading2(btnId, txtId, spinId, loading) {
    const btn  = document.getElementById(btnId);
    const txt  = document.getElementById(txtId);
    const spin = document.getElementById(spinId);
    if (btn)  btn.disabled  = loading;
    if (txt)  txt.classList.toggle("hidden", loading);
    if (spin) spin.classList.toggle("hidden", !loading);
}

function setupToggle2(btnId, inputId) {
    const btn   = document.getElementById(btnId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;
    btn.addEventListener("click", function () {
        const isPass = input.type === "password";
        input.type = isPass ? "text" : "password";
        btn.textContent = isPass ? "HIDE" : "SHOW";
    });
}

function formatNum(val) {
    return parseFloat(val).toLocaleString("en-IN", {
        minimumFractionDigits: 2, maximumFractionDigits: 2
    });
}