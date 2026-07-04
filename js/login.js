// login.js

const loginBtn =
    document.getElementById(
        "loginBtn");

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loginBtn.addEventListener(
            "click",
            login);
    });




async function login() {


    const username =
        document.getElementById(
            "username")
            .value
            .trim();

    const password =
        document.getElementById(
            "password")
            .value
            .trim();

    if (!username || !password) {

        showToast(
            "Username and password are required",
            "error");

        return;
    }

    try {

        loginBtn.disabled = true;

        loginBtn.innerText =
            "Logging In...";

        const response =
            await api(
                `${CONFIG.API_BASE_URL}/api/auth/login`,
                {
                    method: HTTP_METHOD.POST,
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body: JSON.stringify({
                        username,
                        password
                    })
                });

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Login failed");
        }

        saveLogin(data);

        showToast(
            "Login successful",
            "success");

        setTimeout(() => {

            window.location.href =
                CONFIG.HOME_PAGE;

        }, CONFIG.LOGIN_REDIRECT_DELAY_MS);

    }
    catch (error) {


        console.error(error);

        showToast(
            error.message,
            "error");


    }
    finally {

        loginBtn.disabled = false;
        loginBtn.innerText = "Login";
    }



}
