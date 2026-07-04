// reset-password.js

const resetBtn =
    document.getElementById(
        "resetBtn");

document.addEventListener(
    "DOMContentLoaded",
    () => {
        resetBtn.addEventListener(
            "click",
            resetPassword);
    });

async function resetPassword() {

    const password =
        document.getElementById(
            "password")
            .value
            .trim();

    const confirmPassword =
        document.getElementById(
            "confirmPassword")
            .value
            .trim();

    if (
        !password ||
        !confirmPassword
    ) {

        showToast(
            "All fields are required",
            "error");

        return;
    }

    if (
        password !==
        confirmPassword
    ) {

        showToast(
            "Passwords do not match",
            "error");

        return;
    }

    const token =
        new URLSearchParams(
            window.location.search)
            .get("token");

    if (!token) {

        showToast(
            "Invalid reset link",
            "error");

        return;
    }

    try {

        resetBtn.disabled =
            true;

        resetBtn.innerText =
            "Resetting...";

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/auth/reset-password`,
                {
                    method: HTTP_METHOD.POST,

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        token,
                        newPassword: password,
                        confirmPassword: confirmPassword
                    })
                });

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Reset failed");
        }

        showToast(
            data.message,
            "success");

        setTimeout(() => {

            window.location.href =
                CONFIG.LOGIN_PAGE;

        }, CONFIG.PASSWORD_REDIRECT_DELAY_MS);

    }
    catch (error) {

        console.error(
            error);

        showToast(
            error.message,
            "error");
    }
    finally {

        resetBtn.disabled =
            false;

        resetBtn.innerText =
            "Reset Password";
    }
}