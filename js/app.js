// app.js

let lastLat = null;
let lastLng = null;
let lastSent = 0;

let watchId = null;
let isTracking = false;

window.addEventListener(
    "pageshow",
    function (event) {

        if (
            event.persisted ||
            window.performance
                .navigation
                .type === 2
        ) {

            location.reload();
        }
    }
);

const currentUser =
    getCurrentUser();

const authToken =
    getToken();

const trackingBtn =
    document.getElementById(
        "trackingBtn");

const pauseBtn =
    document.getElementById(
        "pauseBtn");

const clearBtn =
    document.getElementById(
        "clearBtn");

const adminDashboardBtn =
    document.getElementById("adminDashboardBtn");

const drawerAdminDashboard =
    document.getElementById("drawerAdminDashboard");

adminDashboardBtn?.addEventListener(
    "click",
    () => {

        window.open(
            CONFIG.ADMIN_DASHBOARD_PAGE,
            "_blank"
        );

    }
);

drawerAdminDashboard?.addEventListener(
    "click",
    e => {

        e.preventDefault();

        window.open(
            CONFIG.ADMIN_DASHBOARD_PAGE,
            "_blank"
        );

    }
);

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setUserUI();

        pauseBtn.disabled = true;

        trackingBtn.addEventListener(
            "click",
            toggleTracking);

        pauseBtn.addEventListener(
            "click",
            pauseTracking);

        clearBtn.addEventListener(
            "click",
            clearRoute);

        document
            .getElementById("loginLink")
            ?.addEventListener("click", handleAuthRedirect);

        document
            .getElementById("signupLink")
            ?.addEventListener("click", handleAuthRedirect);

        document
            .getElementById("drawerLogin")
            ?.addEventListener("click", handleAuthRedirect);

        document
            .getElementById("drawerSignup")
            ?.addEventListener("click", handleAuthRedirect);

        if (currentUser) {

            if (currentUser.role === ROLE.ADMIN) {
                adminDashboardBtn?.classList.remove("hidden");
                drawerAdminDashboard?.classList.remove("hidden");
            } else {
                adminDashboardBtn?.classList.add("hidden");
                drawerAdminDashboard?.classList.add("hidden");
            }


        } else {
            adminDashboardBtn?.classList.add("hidden");
            drawerAdminDashboard?.classList.add("hidden");
            document
                .getElementById(
                    "profileStatus")
                .innerText =
                "Online";
        }
    });

function setUserUI() {

    const drawerProfile =
        document.getElementById(
            "drawerProfile");

    const drawerLogout =
        document.getElementById(
            "drawerLogout");

    const drawerLogin =
        document.getElementById(
            "drawerLogin");

    const drawerSignup =
        document.getElementById(
            "drawerSignup");

    const drawerUser =
        document.querySelector(
            ".drawer-user");

    const userChip =
        document.getElementById(
            "userChip");

    const logoutBtn =
        document.getElementById(
            "logoutBtn");

    const profileBtn =
        document.getElementById(
            "profileBtn");

    const loginLink =
        document.getElementById(
            "loginLink");

    const signupLink =
        document.getElementById(
            "signupLink");

    const avatar =
        document.querySelector(
            ".drawer-avatar");

    if (avatar && currentUser) {

        avatar.innerText =
            currentUser.username
                .charAt(0)
                .toUpperCase();
    }

    if (currentUser) {

        userChip.classList.remove(
            "hidden");

        logoutBtn.classList.remove(
            "hidden");

        profileBtn.classList.remove(
            "hidden");

        loginLink.classList.add(
            "hidden");

        signupLink.classList.add(
            "hidden");

        userChip.innerText =
            currentUser.username;

        const drawerUsername =
            document.getElementById(
                "drawerUsername");

        if (drawerUsername) {

            drawerUsername.innerText =
                currentUser.username;

            drawerProfile?.classList.remove(
                "hidden");

            drawerLogout?.classList.remove(
                "hidden");

            drawerLogin?.classList.add(
                "hidden");

            drawerSignup?.classList.add(
                "hidden");

            drawerUser?.classList.remove(
                "hidden");
        }

        document
            .getElementById(
                "profileUsername")
            .innerText =
            currentUser.username;

    } else {

        userChip.classList.add(
            "hidden");

        logoutBtn.classList.add(
            "hidden");

        profileBtn.classList.add(
            "hidden");

        loginLink.classList.remove(
            "hidden");

        signupLink.classList.remove(
            "hidden");

        drawerProfile?.classList.add(
            "hidden");

        drawerLogout?.classList.add(
            "hidden");

        drawerLogin?.classList.remove(
            "hidden");

        drawerSignup?.classList.remove(
            "hidden");

        drawerUser?.classList.add(
            "hidden");
    }
}

async function logout(redirectUrl = CONFIG.LOGIN_PAGE) {
    try {
        const token = getToken();

        if (token) {
            await api(`${CONFIG.API_BASE_URL}/api/auth/logout`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
        }
    } catch (error) {
        console.error(error);
    } finally {
        logoutLocal();
        window.location.href = redirectUrl;
    }
}

document
    .getElementById("logoutBtn")
    ?.addEventListener("click", () => logout(CONFIG.LOGIN_PAGE));

document
    .getElementById("drawerLogout")
    ?.addEventListener("click", (e) => {
        e.preventDefault();
        logout(CONFIG.LOGIN_PAGE);
    });

function handleAuthRedirect(event) {

    if (!currentUser) {
        return;
    }

    event.preventDefault();

    logout(
        event.currentTarget.href
    );
}

function toggleTracking() {

    if (isTracking) {

        pauseTracking();

    } else {

        startTracking();
    }
}

function startTracking() {


    console.log("startTracking called");

    if (!currentUser) {

        console.log("No current user");

        showToast(
            "Please Login First",
            "error"
        );

        return;
    }

    if (watchId) {

        navigator.geolocation
            .clearWatch(
                watchId);
    }

    watchId = navigator.geolocation.watchPosition(
        (position) => {
            console.log("Location received", position);
            sendLocation(position);
        },
        (error) => {
            console.error("Geo Error", error);
            handleError(error);
        },
        {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: CONFIG.LOCATION_TIMEOUT_MS
        }
    );

    console.log("Watch ID:", watchId);

    isTracking = true;

    trackingBtn.innerText =
        "Tracking Active";

    trackingBtn.disabled = true;

    pauseBtn.disabled = false;

    setBadge(
        "active",
        "Tracking");
}

function pauseTracking() {

    if (watchId) {

        navigator.geolocation
            .clearWatch(
                watchId);

        watchId = null;
    }

    isTracking = false;

    trackingBtn.innerText =
        "Start Tracking";

    trackingBtn.disabled = false;

    pauseBtn.disabled = true;

    setBadge(
        "paused",
        "Paused");
}

async function clearRoute() {

    if (!currentUser) {

        return;
    }

    try {

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/location/clear`,
                {
                    method: HTTP_METHOD.DELETE,

                    headers: {
                        Authorization:
                            `Bearer ${authToken}`
                    }
                });

        if (!response.ok) {

            throw new Error(
                "Failed to clear route");
        }

        showToast(
            "Route cleared",
            "success"
        );
    }
    catch (error) {

        console.error(
            error);

        showToast(
            error.message,
            "error"
        );
    }
}

function setBadge(
    type,
    text) {

    const badge =
        document.getElementById(
            "trackingState");

    badge.className =
        `badge ${type}`;

    badge.innerText =
        text;
}

function handleError(
    error) {

    console.error(
        error);

    setBadge(
        "idle",
        "Location Error");
}

function calculateDistance(
    lat1,
    lon1,
    lat2,
    lon2) {

    const R = 6371000;

    const dLat =
        (lat2 - lat1) *
        Math.PI / 180;

    const dLon =
        (lon2 - lon1) *
        Math.PI / 180;

    const a =
        Math.sin(
            dLat / 2) ** 2 +

        Math.cos(
            lat1 *
            Math.PI / 180) *

        Math.cos(
            lat2 *
            Math.PI / 180) *

        Math.sin(
            dLon / 2) ** 2;

    return 2 *
        R *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a));
}

async function sendLocation(
    position) {

    if (
        !isTracking ||
        !currentUser) {

        return;
    }

    const now =
        Date.now();

    if (
        now - lastSent < CONFIG.TRACKING_SEND_INTERVAL_MS) {

        return;
    }

    const lat =
        position.coords.latitude;

    const lng =
        position.coords.longitude;

    const accuracy =
        position.coords.accuracy;

    if (
        accuracy > CONFIG.MAX_LOCATION_ACCURACY_METERS) {

        return;
    }

    if (
        lat === lastLat &&
        lng === lastLng) {

        return;
    }

    if (
        lastLat !== null &&
        lastLng !== null) {

        const distance =
            calculateDistance(
                lastLat,
                lastLng,
                lat,
                lng);

        if (
            distance < CONFIG.MIN_MOVEMENT_DISTANCE_METERS) {

            return;
        }
    }

    lastLat = lat;
    lastLng = lng;
    lastSent = now;

    try {

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/location`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        ...(authToken
                            ? {
                                Authorization:
                                    `Bearer ${authToken}`
                            }
                            : {})
                    },

                    body: JSON.stringify({
                        userId:
                            currentUser.username,

                        latitude:
                            lat,

                        longitude:
                            lng,

                        accuracy:
                            accuracy
                    })
                });

        if (!response.ok) {

            throw new Error(
                "Failed to send location");
        }

        document
            .getElementById(
                "lat")
            .innerText =
            lat.toFixed(6);

        document
            .getElementById(
                "lng")
            .innerText =
            lng.toFixed(6);

        document
            .getElementById(
                "accuracy")
            .innerText =
            `${accuracy.toFixed(0)} m`;

        document
            .getElementById(
                "lastSent")
            .innerText =
            new Date()
                .toLocaleTimeString();

        setBadge(
            "active",
            "Tracking");
    }
    catch (error) {

        console.error(
            error);

        showToast(
            error.message,
            "error"
        );

        setBadge(
            "idle",
            "Send Failed");
    }
}

document.getElementById("profileBtn")
    ?.addEventListener(
        "click",
        () => {
            window.location.href =
                CONFIG.PROFILE_PAGE;
        });

const menuBtn =
    document.getElementById("menuBtn");

const mobileMenu =
    document.getElementById("mobileMenu");

const closeBtn =
    document.getElementById("closeMenu");

menuBtn.onclick = () => {

    mobileMenu.classList.add("show");
};

document.querySelectorAll(".drawer a").forEach((link) => {
    if (link.id === "drawerLogout") return;

    link.addEventListener("click", () => {
        mobileMenu.classList.remove("show");
    });
});

closeBtn.onclick = () => {

    mobileMenu.classList.remove("show");
};

mobileMenu.onclick = () => {

    mobileMenu.classList.remove("show");
};

document
    .querySelector(".drawer")
    .onclick = e => {

        e.stopPropagation();
    };