// js/dashboard.js
document.addEventListener("DOMContentLoaded", () => {

    // Obtener usuario del localStorage
    const userStr = localStorage.getItem("user");

    if (!userStr) {
        window.location.href = "login.html";
        return;
    }

    const user = JSON.parse(userStr);

    // Rellenar datos dinámicamente
    const elNombre   = document.getElementById("user-nombre");
    const elFullname = document.getElementById("user-fullname");
    const elEmail    = document.getElementById("user-email");
    const elRol      = document.getElementById("user-rol");

    if (elNombre)   elNombre.textContent   = user.full_name.split(" ")[0];
    if (elFullname) elFullname.textContent = user.full_name;
    if (elEmail)    elEmail.textContent    = user.email;
    if (elRol)      elRol.textContent      = user.role;

    // Botón cerrar sesión
    const logoutBtns = document.querySelectorAll(".btn-logout");
    logoutBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        });
    });

});