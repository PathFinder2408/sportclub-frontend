// js/login.js

// 1. Base de usuarios (3 roles, 2 cuentas cada uno)
const users = [
    { user: "user1@sportclub.cl", fullname: "user user", password: "1234", role: "user" },
    { user: "user2@sportclub.cl", fullname: "user dos", password: "1234", role: "user" },
    { user: "coach1@sportclub.cl", fullname: "coach coach", password: "1234", role: "coach" },
    { user: "coach2@sportclub.cl", fullname: "coach dos", password: "1234", role: "coach" },
    { user: "admin1@sportclub.cl", fullname: "admin admin", password: "1234", role: "admin" },
    { user: "admin2@sportclub.cl", fullname: "admin dos", password: "1234", role: "admin" }
];

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("login-form");
    const errorMsg = document.getElementById("login-error");

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault(); // Evita que el formulario recargue la página

        const emailInput = document.getElementById("email").value;
        const passwordInput = document.getElementById("password").value;

        // 2. Validación de usuario
        const foundUser = users.find(u => u.user === emailInput && u.password === passwordInput);

        if (foundUser) {
            // 3. Guardar en localStorage
            localStorage.setItem("user", JSON.stringify(foundUser));

            // 4. Redirección según rol
            if (foundUser.role === "user") {
                window.location.href = "dashboard-user.html";
            } else if (foundUser.role === "coach") {
                window.location.href = "dashboard-coach.html";
            } else if (foundUser.role === "admin") {
                window.location.href = "dashboard-admin.html";
            }
        } else {
            // 5. Manejo de errores (Sin alert)
            errorMsg.textContent = "Credenciales incorrectas";
            errorMsg.style.display = "block";
        }
    });
});