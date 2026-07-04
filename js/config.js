// config.js

const CONFIG = {

    // Environment
    API_BASE_URL: "http://127.0.0.1:8080",

    // Production
    // API_BASE_URL: "https://vtrack.space",

    // Pages
    LOGIN_PAGE: "login.html",
    HOME_PAGE: "index.html",
    PROFILE_PAGE: "profile.html",
    DASHBOARD_PAGE: "dashboard.html",
    ADMIN_DASHBOARD_PAGE: "admin-dashboard.html",
    CHANGE_PASSWORD_PAGE: "change-password.html",
    FORGOT_PASSWORD_PAGE: "forgot-password.html",
    RESET_PASSWORD_PAGE: "reset-password.html",
    SIGNUP_PAGE: "signup.html",
    NOT_FOUND_PAGE: "404.html",

    // Tracking
    TRACKING_SEND_INTERVAL_MS: 5000,
    LOCATION_TIMEOUT_MS: 20000,
    MAX_LOCATION_ACCURACY_METERS: 100,
    MIN_MOVEMENT_DISTANCE_METERS: 2,

    // Dashboard
    DASHBOARD_REFRESH_INTERVAL_MS: 5000,
    MAP_DEFAULT_LATITUDE: 12.9716,
    MAP_DEFAULT_LONGITUDE: 77.5946,
    MAP_DEFAULT_ZOOM: 15,
    MAP_FOLLOW_ZOOM: 17,

    // UI
    TOAST_DURATION_MS: 3000,
    LOGIN_REDIRECT_DELAY_MS: 1000,
    SUCCESS_REDIRECT_DELAY_MS: 1500,
    PASSWORD_REDIRECT_DELAY_MS: 2000
};