// auth.js

function getToken() {

    return localStorage.getItem(
        STORAGE.AUTH_TOKEN
    );

}

function getCurrentUser() {

    const user =
        localStorage.getItem(
            STORAGE.CURRENT_USER
        );

    return user
        ? JSON.parse(user)
        : null;

}

function isLoggedIn() {

    return !!getToken();

}

function isAdmin() {

    return getCurrentUser()?.role === ROLE.ADMIN;

}

function saveLogin(data) {

    localStorage.setItem(
        STORAGE.AUTH_TOKEN,
        data.token
    );

    localStorage.setItem(
        STORAGE.CURRENT_USER,
        JSON.stringify({
            username: data.username,
            role: data.role
        })
    );

}

function logoutLocal() {

    localStorage.removeItem(
        STORAGE.AUTH_TOKEN
    );

    localStorage.removeItem(
        STORAGE.CURRENT_USER
    );

}

function requireLogin() {

    if (!isLoggedIn()) {

        window.location.replace(
            CONFIG.LOGIN_PAGE
        );

        return false;

    }

    return true;

}

function requireAdmin() {

    if (!isAdmin()) {

        window.location.replace(
            CONFIG.HOME_PAGE
        );

        return false;

    }

    return true;

}