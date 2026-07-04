// forgot-password.js

const sendBtn = document.getElementById("sendBtn");

document.addEventListener("DOMContentLoaded", () => {
    sendBtn.addEventListener("click", sendResetLink);
});

async function sendResetLink() {
    const email = document.getElementById("email").value.trim();

    if (!email) {
        showToast("Email is required", "error");
        return;
    }

    try {
        sendBtn.disabled = true;
        sendBtn.innerText = "Sending...";

        const response = await api(`${CONFIG.API_BASE_URL}/api/auth/forgot-password`, {
            method: HTTP_METHOD.POST,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const text = await response.text();
        let data = null;

        try {
            data = text ? JSON.parse(text) : null;
        } catch {
            data = null;
        }

        if (!response.ok) {
            throw new Error(data?.message || text || "Failed to send reset link");
        }

        showToast(
            data?.message || "Reset link sent. Check your email.",
            "success"
        );
    } catch (error) {
        console.error(error);
        showToast(error.message || "Failed to send reset link", "error");
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerText = "Send Reset Link";
    }
}