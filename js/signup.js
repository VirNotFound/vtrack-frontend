// signup.js

const signupBtn =
    document.getElementById(
        "signupBtn");

document.addEventListener(
    "DOMContentLoaded",
    () => {

        signupBtn.addEventListener(
            "click",
            signup);
    });




async function signup() {


    const username =
        document.getElementById(
            "username")
            .value
            .trim();

    const email =
        document.getElementById(
            "email")
            .value
            .trim();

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
        !username ||
        !email ||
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

    try {

        signupBtn.disabled =
            true;

        signupBtn.innerText =
            "Creating Account...";

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/auth/signup`,
                {
                    method: HTTP_METHOD.POST,
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        username,
                        email,
                        password
                    })
                });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Signup failed");
        }

        showToast(
            data.message || "Account created successfully",
            "success");


        setTimeout(() => {

            window.location.href =
                CONFIG.LOGIN_PAGE;

        }, CONFIG.SUCCESS_REDIRECT_DELAY_MS);

    }
    catch (error) {


        console.error(error);

        showToast(
            error.message,
            "error");


    }
    finally {

        signupBtn.disabled =
            false;

        signupBtn.innerText =
            "Create Account";
    }


}
