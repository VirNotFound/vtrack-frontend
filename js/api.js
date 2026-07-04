// api.js

async function api(url, options = {}) {

    const response =
        await fetch(url, options);

    if (response.status === HTTP.UNAUTHORIZED) {

        const isAuthRequest =
            url.includes("/api/auth/login") ||
            url.includes("/api/auth/signup") ||
            url.includes("/api/auth/forgot-password") ||
            url.includes("/api/auth/reset-password");

        if (!isAuthRequest) {

            logoutLocal();

            window.location.replace(
                CONFIG.LOGIN_PAGE
            );
        }

        return response;
    }

    if (response.status === HTTP.NOT_FOUND) {

        let error = {};

        try {

            error =
                await response.clone().json();

        } catch { }

        if (error.message === "Endpoint not found") {

            window.location.replace(
                CONFIG.NOT_FOUND_PAGE
            );

            throw new Error(
                "Redirecting"
            );
        }
    }

    return response;
}