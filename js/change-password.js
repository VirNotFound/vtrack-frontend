// change-password.js

const changePasswordBtn =
    document.getElementById(
        "changePasswordBtn");

document.addEventListener(
    "DOMContentLoaded",
    () => {

        if (!requireLogin()) {
            return;
        }

        const token = getToken();

        changePasswordBtn
            .addEventListener(
                "click",
                changePassword);
    });

async function changePassword() {

    const oldPassword =
        document.getElementById(
            "oldPassword")
            .value
            .trim();

    const newPassword =
        document.getElementById(
            "newPassword")
            .value
            .trim();

    const confirmPassword =
        document.getElementById(
            "confirmPassword")
            .value
            .trim();

    if (
        !oldPassword ||
        !newPassword ||
        !confirmPassword
    ) {

        showToast(
            "All fields are required", "error");

        return;
    }

    if (
        newPassword !==
        confirmPassword
    ) {

        showToast(
            "Passwords do not match", "error");

        return;
    }

    try {

        changePasswordBtn.disabled =
            true;

        changePasswordBtn.innerText =
            "Updating...";

        const token =
            getToken();

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/auth/change-password`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        oldPassword,
                        newPassword,
                        confirmPassword
                    })
                });

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Password change failed");
        }

        showToast(
            data.message ||
            "Password changed successfully",
            "success");

        setTimeout(
            () => {

                window.location.href =
                    CONFIG.PROFILE_PAGE;

            },
            CONFIG.PASSWORD_REDIRECT_DELAY_MS);
    }
    catch (error) {

        console.error(
            error);

        showToast(
            error.message,
            "error");
    }
    finally {

        changePasswordBtn.disabled =
            false;

        changePasswordBtn.innerText =
            "Change Password";
    }
}