// admin-dashboard.js

let usersCache = [];
let auditCache = [];
let selectedUser = null;
let roleModalSelect = null;

const currentUser =
    getCurrentUser();

if (!currentUser || currentUser.role !== ROLE.ADMIN) {
    window.location.href = CONFIG.HOME_PAGE;
}

const roleFilter =
    new CustomSelect("#roleEditor");

let auditActionFilter = null;

const token =
    getToken();

const usersTbody =
    document.getElementById("usersTbody");

const auditTbody =
    document.getElementById("auditTbody");

const searchInput =
    document.getElementById("searchInput");

const usersTab =
    document.getElementById("usersTab");

const auditTab =
    document.getElementById("auditTab");

const adminName =
    document.getElementById("adminName");

const statUsers =
    document.getElementById("statUsers");

const statAdmins =
    document.getElementById("statAdmins");

const statNormalUsers =
    document.getElementById("statNormalUsers");

const statAuditLogs =
    document.getElementById("statAuditLogs");

const modalBackdrop =
    document.getElementById("modalBackdrop");

const modalTitle =
    document.getElementById("modalTitle");

const modalBody =
    document.getElementById("modalBody");

const confirmModalBtn =
    document.getElementById("confirmModalBtn");

const closeModalBtn =
    document.getElementById("closeModalBtn");

const cancelModalBtn =
    document.getElementById("cancelModalBtn");

const refreshBtn =
    document.getElementById("refreshBtn");

const loadUsersBtn =
    document.getElementById("loadUsersBtn");

const usersToolbar =
    document.querySelector(".users-toolbar");

const loadAuditBtn =
    document.getElementById("loadAuditBtn");

const logoutBtn =
    document.getElementById("logoutBtn");

const menuBtn =
    document.getElementById("menuBtn");

const mobileDrawer =
    document.getElementById("mobileDrawer");

const drawerBackdrop =
    document.getElementById("drawerBackdrop");

const closeDrawerBtn =
    document.getElementById("closeDrawerBtn");

const drawerUsersBtn =
    document.getElementById("drawerUsersBtn");

const drawerAuditBtn =
    document.getElementById("drawerAuditBtn");

const drawerRefreshBtn =
    document.getElementById("drawerRefreshBtn");

const drawerLogoutBtn =
    document.getElementById("drawerLogoutBtn");

const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
};

let currentModalAction = null;

function openDrawer() {
    mobileDrawer?.classList.add("open");
    drawerBackdrop?.classList.remove("hidden");
}

function closeDrawer() {
    mobileDrawer?.classList.remove("open");
    drawerBackdrop?.classList.add("hidden");
}

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);

async function loadAuditActions() {

    const actions =
        await api("/api/admin/audit-actions") || [];

    const menu =
        document.querySelector(
            "#auditActionFilter .custom-select-menu"
        );

    menu.innerHTML =
        `
        <div class="custom-select-option selected" data-value="">
            All Actions
        </div>
        ` +
        actions.map(action => `
            <div class="custom-select-option" data-value="${action}">
                ${formatAuditActionLabel(action)}
            </div>
        `).join("");

    auditActionFilter =
        new CustomSelect("#auditActionFilter");

    auditActionFilter.onChange =
        filterAuditLogs;
}

function formatAuditActionLabel(action) {
    return String(action)
        .toLowerCase()
        .split("_")
        .map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");
}

async function initializeDashboard() {

    if (!requireLogin()) {
        return;
    }

    if (!requireAdmin()) {
        return;
    }

    adminName.innerText =
        currentUser.username;

    document.getElementById("drawerAdminName").innerText =
        currentUser.username;

    document.getElementById("drawerAdminStatus").innerText =
        currentUser.role;

    bindTabs();

    await loadAuditActions();

    bindEvents();

    loadUsers();
    loadAuditLogs();
}

function bindTabs() {
    document
        .querySelectorAll(".nav-item")
        .forEach(button => {
            button.addEventListener("click", () => {
                switchTab(button.dataset.tab);
            });
        });
}

function switchTab(tabId) {
    document
        .querySelectorAll(".nav-item")
        .forEach(item => item.classList.remove("active"));

    document
        .querySelector(`.nav-item[data-tab="${tabId}"]`)
        ?.classList.add("active");

    document
        .querySelectorAll(".panel")
        .forEach(panel => panel.classList.add("hidden"));

    document
        .getElementById(tabId)
        ?.classList.remove("hidden");

    if (usersToolbar) {
        usersToolbar.style.display =
            tabId === "usersTab" ? "flex" : "none";
    }
    closeDrawer();
}

roleFilter.onChange = filterUsers;

function bindEvents() {
    logoutBtn?.addEventListener("click", logout);
    refreshBtn?.addEventListener("click", refreshAll);
    loadUsersBtn?.addEventListener("click", loadUsers);
    loadAuditBtn?.addEventListener("click", loadAuditLogs);
    searchInput?.addEventListener("input", filterUsers);
    searchBtn?.addEventListener("click", filterUsers);

    auditSearchInput?.addEventListener("input", filterAuditLogs);

    closeModalBtn?.addEventListener("click", closeModal);
    cancelModalBtn?.addEventListener("click", closeModal);

    menuBtn?.addEventListener("click", openDrawer);
    closeDrawerBtn?.addEventListener("click", closeDrawer);
    drawerBackdrop?.addEventListener("click", closeDrawer);

    drawerUsersBtn?.addEventListener("click", () => {
        switchTab("usersTab");
        closeDrawer();
    });

    drawerAuditBtn?.addEventListener("click", () => {
        switchTab("auditTab");
        closeDrawer();
    });

    drawerRefreshBtn?.addEventListener("click", async () => {
        closeDrawer();
        await refreshAll();
    });

    drawerLogoutBtn?.addEventListener("click", async () => {
        closeDrawer();
        await logout();
    });

    modalBackdrop?.addEventListener("click", e => {
        if (e.target === modalBackdrop) {
            closeModal();
        }
    });

    confirmModalBtn?.addEventListener("click", async () => {
        if (!currentModalAction) return;

        try {
            confirmModalBtn.disabled = true;
            confirmModalBtn.innerText = "Working...";
            await currentModalAction();
            closeModal();
            await loadUsers();
            await loadAuditLogs();
            showToast("Action completed", "success");
        } catch (error) {
            console.error(error);
            showToast(error.message || "Action failed", "error");
        } finally {
            confirmModalBtn.disabled = false;
            confirmModalBtn.innerText = "Confirm";
        }
    });
}

function filterAuditLogs() {
    const search = auditSearchInput.value.trim().toLowerCase();
    const action =
        auditActionFilter?.getValue() || "";

    const filtered = auditCache.filter(log => {
        const username = String(log.username || "").toLowerCase();
        const details = String(log.details || "").toLowerCase();
        const logAction = String(log.action || "").toUpperCase();

        const matchesSearch =
            !search ||
            username.includes(search) ||
            details.includes(search) ||
            logAction.toLowerCase().includes(search);

        const matchesAction =
            !action || logAction === action;

        return matchesSearch && matchesAction;
    });

    renderAuditLogs(filtered);
}

async function api(url, options = {}) {

    const response =
        await fetch(
            `${CONFIG.API_BASE_URL}${url}`,
            {
                ...options,
                headers: {
                    ...headers,
                    ...(options.headers || {})
                }
            }
        );

    if (response.status === HTTP.UNAUTHORIZED) {
        logout();
        return null;
    }

    const text =
        await response.text();

    const body =
        text ? JSON.parse(text) : null;

    if (!response.ok) {
        throw new Error(
            body?.message ||
            "Request failed"
        );
    }

    return body;
}

async function loadUsers() {

    try {
        usersTbody.innerHTML =
            `<tr><td colspan="6" class="empty-state">Loading users...</td></tr>`;

        usersCache =
            await api("/api/admin/users") || [];

        renderUsers(
            getFilteredUsers()
        );

        updateStats();
    } catch (error) {
        console.error(error);
        usersTbody.innerHTML =
            `<tr><td colspan="6" class="empty-state">${escapeHtml(error.message || "Failed to load users")}</td></tr>`;
        showToast(
            error.message || "Failed to load users",
            "error"
        );
    }
}

async function loadAuditLogs() {

    try {
        auditTbody.innerHTML =
            `<tr><td colspan="5" class="empty-state">Loading audit logs...</td></tr>`;

        auditCache =
            await api("/api/admin/audit-logs") || [];

        renderAuditLogs(auditCache);

        updateStats();
    } catch (error) {
        console.error(error);
        auditTbody.innerHTML =
            `<tr><td colspan="5" class="empty-state">${escapeHtml(error.message || "Failed to load audit logs")}</td></tr>`;
        showToast(
            error.message || "Failed to load audit logs",
            "error"
        );
    }
}

function updateStats() {
    const totalUsers = usersCache.length;
    const admins =
        usersCache.filter(user =>
            String(user.role).toUpperCase() === ROLE.ADMIN
        ).length;

    const normalUsers =
        usersCache.filter(user =>
            String(user.role).toUpperCase() === ROLE.USER
        ).length;

    statUsers.innerText = totalUsers;
    statAdmins.innerText = admins;
    statNormalUsers.innerText = normalUsers;
    statAuditLogs.innerText = auditCache.length;
}

function renderUsers(users) {

    if (!users.length) {
        usersTbody.innerHTML =
            `<tr><td colspan="6" class="empty-state">No users found</td></tr>`;
        return;
    }

    usersTbody.innerHTML =
        users
            .map(user => `
                <tr>
                    <td>${escapeHtml(user.id)}</td>
                    <td>${escapeHtml(user.username)}</td>
                    <td>${escapeHtml(user.email)}</td>
                    <td>
                        <span class="pill ${String(user.role).toLowerCase()}">
                            ${escapeHtml(user.role)}
                        </span>
                    </td>
                    <td>${formatDate(user.createdDate)}</td>
                    <td>
                        <div class="row-actions">
                            <button class="action-btn primary" data-action="view" data-username="${escapeAttr(user.username)}">View</button>
                            <button class="action-btn warn" data-action="role" data-username="${escapeAttr(user.username)}">Role</button>
                            <button class="action-btn primary" data-action="password" data-username="${escapeAttr(user.username)}">Reset Password</button>
                            <button class="action-btn danger" data-action="delete" data-username="${escapeAttr(user.username)}">Delete</button>
                        </div>
                    </td>
                </tr>
            `)
            .join("");

    usersTbody
        .querySelectorAll("button[data-action]")
        .forEach(button => {
            button.addEventListener("click", () => {
                handleUserAction(
                    button.dataset.action,
                    button.dataset.username
                );
            });
        });
}

function renderAuditLogs(logs) {

    if (!logs.length) {
        auditTbody.innerHTML =
            `<tr><td colspan="5" class="empty-state">No audit logs found</td></tr>`;
        return;
    }

    auditTbody.innerHTML =
        logs
            .map(log => `
                <tr>
                    <td>${escapeHtml(log.id)}</td>
                    <td>${escapeHtml(log.username)}</td>
                    <td><span class="pill action">${escapeHtml(log.action)}</span></td>
                    <td>${escapeHtml(log.details)}</td>
                    <td>${formatDate(log.createdAt)}</td>
                </tr>
            `)
            .join("");
}

function filterUsers() {
    renderUsers(getFilteredUsers());
}

function getFilteredUsers() {

    const q =
        searchInput.value
            .trim()
            .toLowerCase();

    const role =
        roleFilter.getValue();

    return usersCache.filter(user => {
        const username =
            String(user.username || "").toLowerCase();

        const email =
            String(user.email || "").toLowerCase();

        const userRole =
            String(user.role || "").toUpperCase();

        const matchesQuery =
            !q ||
            username.includes(q) ||
            email.includes(q);

        const matchesRole =
            !role ||
            userRole === role;

        return matchesQuery && matchesRole;
    });
}

async function handleUserAction(action, username) {

    selectedUser = username;

    if (action === "view") {
        return viewUser(username);
    }

    if (action === "role") {
        return openRoleModal(username);
    }

    if (action === "password") {
        return openPasswordModal(username);
    }

    if (action === "delete") {
        return openDeleteModal(username);
    }
}

async function viewUser(username) {

    try {
        const user =
            await api(`/api/admin/users/${encodeURIComponent(username)}`);

        openInfoModal(
            `User Details: ${user.username}`,
            `
                <div class="field">
                    <label>ID</label>
                    <input type="text" value="${escapeAttr(user.id)}" readonly>
                </div>
                <div class="field">
                    <label>Username</label>
                    <input type="text" value="${escapeAttr(user.username)}" readonly>
                </div>
                <div class="field">
                    <label>Email</label>
                    <input type="text" value="${escapeAttr(user.email)}" readonly>
                </div>
                <div class="field">
                    <label>Role</label>
                    <input type="text" value="${escapeAttr(user.role)}" readonly>
                </div>
                <div class="field">
                    <label>Created Date</label>
                    <input type="text" value="${escapeAttr(formatDate(user.createdDate))}" readonly>
                </div>
            `
        );
    } catch (error) {
        console.error(error);
        showToast(error.message || "Failed to load user", "error");
    }
}

function openRoleModal(username) {
    const current =
        usersCache.find(user => user.username === username);

    if (!current) {
        showToast("User not found", "error");
        return;
    }

    openConfirmModal(
        `Change Role: ${username}`,
        `
            <div class="field">
                <label>Current Role</label>
                <input type="text" value="${escapeAttr(current.role)}" readonly>
            </div>
            <div class="field">
                <label>New Role</label>
                <div class="custom-select" id="roleModalSelect">
                    <button type="button" class="custom-select-trigger">
                        <span class="custom-select-value">USER</span>
                        <span class="custom-select-arrow">▼</span>
                    </button>

                    <div class="custom-select-menu">
                        <div class="custom-select-option" data-value="USER">USER</div>
                        <div class="custom-select-option" data-value="ADMIN">ADMIN</div>
                    </div>
                </div>
            </div>
            <p class="help-text">Promote or demote this account.</p>
        `,
        async () => {
            const newRole = roleModalSelect.getValue();

            await api(
                `/api/admin/users/${encodeURIComponent(username)}/role`,
                {
                    method: "PUT",
                    body: JSON.stringify({ role: newRole })
                }
            );

            showToast("User role updated", "success");
        }
    );

    roleModalSelect =
        new CustomSelect("#roleModalSelect");

    roleModalSelect.setValue(current.role);
}

function openPasswordModal(username) {
    openConfirmModal(
        `Reset Password: ${username}`,
        `
            <div class="field">
                <label>New Password</label>
                <input id="newPasswordInput" type="password" placeholder="Enter new password">
            </div>
            <div class="field">
                <label>Confirm Password</label>
                <input id="confirmPasswordInput" type="password" placeholder="Confirm new password">
            </div>
            <p class="help-text">This resets the password without the old password.</p>
        `,
        async () => {
            const newPassword =
                document.getElementById("newPasswordInput").value.trim();

            const confirmPassword =
                document.getElementById("confirmPasswordInput").value.trim();

            await api(
                `/api/admin/users/${encodeURIComponent(username)}/password`,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        newPassword,
                        confirmPassword
                    })
                }
            );

            showToast("Password reset successful", "success");
        }
    );
}

function openDeleteModal(username) {
    openConfirmModal(
        `Delete User: ${username}`,
        `
            <p class="help-text">
                This will permanently delete the user account.
                Type DELETE below to confirm.
            </p>
            <div class="field">
                <label>Confirmation</label>
                <input id="deleteConfirmInput" type="text" placeholder="DELETE">
            </div>
        `,
        async () => {
            const confirmValue =
                document.getElementById("deleteConfirmInput").value.trim();

            if (confirmValue !== "DELETE") {
                throw new Error("Type DELETE to confirm");
            }

            await api(
                `/api/admin/users/${encodeURIComponent(username)}`,
                {
                    method: HTTP_METHOD.DELETE
                }
            );

            showToast("User deleted successfully", "success");
        }
    );
}

function openInfoModal(title, bodyHtml) {
    modalTitle.innerText = title;
    modalBody.innerHTML = bodyHtml;

    confirmModalBtn.classList.add("hidden");
    modalBackdrop.classList.remove("hidden");
}

function openConfirmModal(title, bodyHtml, action) {
    modalTitle.innerText = title;
    modalBody.innerHTML = bodyHtml;
    currentModalAction = action;

    confirmModalBtn.classList.remove("hidden");
    confirmModalBtn.innerText = "Confirm";
    confirmModalBtn.disabled = false;
    modalBackdrop.classList.remove("hidden");
}

function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalBody.innerHTML = "";
    modalTitle.innerText = "Action";
    confirmModalBtn.classList.remove("hidden");
    confirmModalBtn.innerText = "Confirm";
    confirmModalBtn.disabled = false;
    currentModalAction = null;
    roleModalSelect = null;
}

async function refreshAll() {
    await loadUsers();
    await loadAuditLogs();
    showToast("Data refreshed", "success");
}

async function logout() {
    try {
        await api("/api/auth/logout", {
            method: "POST"
        });
    } catch (error) {
        console.error(error);
    } finally {
        logoutLocal();
        window.location.href = CONFIG.LOGIN_PAGE;
    }
}

function formatDate(value) {
    if (!value) return "--";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString();
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
    return escapeHtml(value).replaceAll("`", "&#96;");
}

