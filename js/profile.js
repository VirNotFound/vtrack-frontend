// profile.js

document.addEventListener(
    "DOMContentLoaded",
    loadProfile);

async function loadProfile() {

    if (!requireLogin()) {
        return;
    }

    const currentUser =
        getCurrentUser();

    if (currentUser.role === ROLE.ADMIN) {

        const deleteButton =
            document.getElementById(
                "deleteAccountBtn"
            );

        deleteButton.disabled = true;
        deleteButton.innerText = "Cannot Delete Admin";
    }

    try {

        const token =
            getToken();

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/auth/profile`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                });


        if (!response.ok) {

            throw new Error(
                "Failed to load profile");
        }

        const data = await response.json();

        document
            .getElementById(
                "username")
            .innerText =
            data.username;

        document
            .getElementById(
                "email")
            .innerText =
            data.email;

        document
            .getElementById(
                "createdDate")
            .innerText =
            new Date(
                data.createdDate)
                .toLocaleString();

        document
            .getElementById(
                "status")
            .innerText =
            "Active";

    }
    catch (error) {

        console.error(
            error);

        showToast(
            error.message,
            "error");
    }
}

document
    .getElementById(
        "changePasswordBtn")
    .addEventListener(
        "click",
        () => {

            window.location.href =
                CONFIG.CHANGE_PASSWORD_PAGE;
        });

const modal =
    document.getElementById(
        "confirmModal");

document
    .getElementById(
        "deleteAccountBtn")
    .addEventListener(
        "click",
        () => {

            if (isAdmin()) {

                showToast(
                    "Admin account cannot be deleted",
                    "error"
                );

                return;
            }

            modal.classList.remove(
                "hidden");
        });

document
    .getElementById(
        "cancelDelete")
    .addEventListener(
        "click",
        () => {

            modal.classList.add(
                "hidden");
        });

document
    .getElementById(
        "confirmDelete")
    .addEventListener(
        "click",
        deleteAccount);

async function deleteAccount() {

    try {

        if (isAdmin()) {

            showToast(
                "Admin account cannot be deleted",
                "error"
            );

            return;
        }

        const token =
            getToken();

        const response = await api(
            `${CONFIG.API_BASE_URL}/api/auth/delete`,
            {
                method: HTTP_METHOD.DELETE,

                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            });

        if (!response.ok) {

            throw new Error(
                "Delete failed");
        }

        showToast(
            "Account deleted",
            "success");

        logoutLocal();

        setTimeout(
            () => {

                window.location.href =
                    CONFIG.SIGNUP_PAGE;

            },
            CONFIG.SUCCESS_REDIRECT_DELAY_MS);
    }
    catch (error) {

        showToast(
            error.message,
            "error");
    }
}