// 404.js

const user =
    getCurrentUser();

const links =
    document.getElementById(
        "quickLinks"
    );

links.innerHTML = `
    <a href="${CONFIG.HOME_PAGE}">Home</a>
    <a href="${CONFIG.DASHBOARD_PAGE}">Dashboard</a>
`;

if (!user) {

    links.innerHTML += `
        <a href="${CONFIG.LOGIN_PAGE}">
            Login
        </a>
    `;

}
else {

    links.innerHTML += `
        <a href="${CONFIG.PROFILE_PAGE}">
            Profile
        </a>
    `;

    if (user.role === ROLE.ADMIN) {

        links.innerHTML += `
            <a href="${CONFIG.ADMIN_DASHBOARD_PAGE}">
                Admin Dashboard
            </a>
        `;
    }
}