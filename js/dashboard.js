// dashboard.js

let map;
let marker;
let routeLine;

let followMode = true;

const currentUser =
    getCurrentUser();

const authToken =
    getToken();

document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);

function initializeDashboard() {

    if (!requireLogin()) {
        return;
    }

    document.getElementById(
        "dashboardUsername"
    ).innerText =
        currentUser.username;

    initializeMap();

    document
        .getElementById(
            "followMe"
        )
        .addEventListener(
            "click",
            toggleFollowMode
        );

    document
        .getElementById(
            "clearRoute"
        )
        .addEventListener(
            "click",
            clearRoute
        );

    loadLocations();

    setInterval(
        loadLocations,
        CONFIG.DASHBOARD_REFRESH_INTERVAL_MS
    );
}

function initializeMap() {

    map = L.map(
        "map"
    ).setView(
        [
            CONFIG.MAP_DEFAULT_LATITUDE,
            CONFIG.MAP_DEFAULT_LONGITUDE
        ],
        CONFIG.MAP_DEFAULT_ZOOM
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    routeLine =
        L.polyline(
            [],
            {
                color: "#3b82f6",
                weight: 5
            }
        ).addTo(map);
}

function toggleFollowMode() {

    followMode =
        !followMode;

    document.getElementById(
        "followMe"
    ).innerText =
        followMode
            ? "Following"
            : "Follow Me";
}

async function loadLocations() {

    try {

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/location/route`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${authToken}`
                    }
                }
            )

        if (!response.ok) {

            throw new Error(
                "Failed to load route"
            );
        }

        const locations =
            await response.json();

        if (
            !locations ||
            locations.length === 0
        ) {
            return;
        }

        const points =
            locations.map(
                location => [
                    location.latitude,
                    location.longitude
                ]
            );

        routeLine.setLatLngs(
            points
        );

        const latest =
            locations[
            locations.length - 1
            ];

        const latestPosition = [
            latest.latitude,
            latest.longitude
        ];

        if (!marker) {

            marker =
                L.marker(
                    latestPosition
                ).addTo(map);

        } else {

            marker.setLatLng(
                latestPosition
            );
        }

        if (followMode) {

            map.setView(
                latestPosition,
                CONFIG.MAP_FOLLOW_ZOOM
            );
        }

    } catch (error) {

        console.error(
            error
        );
    }
}

async function clearRoute() {
    const clearBtn = document.getElementById("clearRoute");

    try {
        clearBtn.disabled = true;
        clearBtn.innerText = "Clearing...";

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/location/clear`,
                {
                    method: HTTP_METHOD.DELETE,
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );

        if (!response.ok) {
            throw new Error("Failed to clear route");
        }

        routeLine.setLatLngs([]);

        if (marker) {
            map.removeLayer(marker);
            marker = null;
        }

        showToast("Route cleared successfully", "success");
    } catch (error) {
        console.error(error);
        showToast(error.message || "Failed to clear route", "error");
    } finally {
        clearBtn.disabled = false;
        clearBtn.innerText = "Clear Route";
    }
}

const panel =
    document.querySelector(
        ".dashboard-panel"
    );

let isDragging = false;
let offsetX = 0;
let offsetY = 0;

panel.addEventListener(
    "mousedown",
    e => {

        isDragging = true;

        offsetX =
            e.clientX -
            panel.offsetLeft;

        offsetY =
            e.clientY -
            panel.offsetTop;
    });

document.addEventListener(
    "mousemove",
    e => {

        if (!isDragging) {
            return;
        }

        panel.style.left =
            `${e.clientX - offsetX}px`;

        panel.style.top =
            `${e.clientY - offsetY}px`;
    });

document.addEventListener(
    "mouseup",
    () => {

        isDragging = false;
    });