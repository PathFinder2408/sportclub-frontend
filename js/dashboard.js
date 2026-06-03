// js/dashboard.js

document.addEventListener("DOMContentLoaded", () => {
    // 1. Obtener usuario del localStorage
    const userStr = localStorage.getItem("user");

    if (userStr) {
        const user = JSON.parse(userStr);
        
        // 2. Mostrar el nombre del usuario en el dashboard
        const welcomeElement = document.getElementById("user-fullname");
        if (welcomeElement) {
            welcomeElement.textContent = user.fullname;
        }
    } else {
        // Opcional: Si no hay usuario en localStorage, devolver al login
        window.location.href = "login.html";
    }

    // 3. Lógica para el botón de cerrar sesión
    const logoutBtns = document.querySelectorAll(".btn-logout");
    logoutBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            localStorage.removeItem("user");
        });
    });
});