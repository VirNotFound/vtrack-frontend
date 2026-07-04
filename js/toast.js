// toast.js

let toastTimer;

function showToast(
    message,
    type = "success"
) {

    const toast =
        document.getElementById("toast");

    const toastMessage =
        document.getElementById("toastMessage");

    if (!toast || !toastMessage) {
        return;
    }

    toastMessage.innerText =
        message;

    toast.className =
        `toast ${type}`;

    toast.classList.remove(
        "hidden");

    clearTimeout(
        toastTimer);

    toastTimer =
        setTimeout(() => {

            toast.classList.add(
                "hidden");

        }, CONFIG.TOAST_DURATION_MS);
}

document.addEventListener(
    "DOMContentLoaded",
    () => {

        const close =
            document.getElementById(
                "toastClose"
            );

        if (!close) {
            return;
        }

        close.addEventListener(
            "click",
            () => {

                document
                    .getElementById("toast")
                    ?.classList.add("hidden");

            });

    });
