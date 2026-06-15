// js/Registro.js
// ============================================================
// BLOQUE 1: URL BASE DEL BACKEND
// ============================================================
const API_URL = "http://localhost:3000";


// ============================================================
// BLOQUE 2: ESPERAR A QUE EL HTML ESTÉ LISTO
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    const form = document.querySelector("form");

    // ==========================================================
    // BLOQUE 3: ESCUCHAR EL SUBMIT
    // ==========================================================
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Limpiar todos los errores anteriores antes de validar
        limpiarErrores();

        // Leer los valores del formulario
        const nombreVal   = document.getElementById("nombre").value.trim();
        const apellidoVal = document.getElementById("apellido").value.trim();
        const full_name   = nombreVal + " " + apellidoVal;
        const email       = document.getElementById("email").value.trim();
        const password    = document.getElementById("password").value.trim();
        const password2   = document.getElementById("password2").value.trim();
        const edad        = document.getElementById("edad").value.trim();
        const birth_date  = edad ? calcularFechaNacimiento(edad) : null;

        // ======================================================
        // BLOQUE 4: VALIDACIONES EN EL FRONTEND
        // ======================================================
        let hayError = false;

        // Validar nombre y apellido
        if (!nombreVal) {
            mostrarError("error-nombre", "El nombre es obligatorio.");
            hayError = true;
        }
        if (!apellidoVal) {
            mostrarError("error-apellido", "El apellido es obligatorio.");
            hayError = true;
        }

        // Validar email
        if (!email) {
            mostrarError("error-email", "El correo es obligatorio.");
            hayError = true;
        } else if (!esEmailValido(email)) {
            mostrarError("error-email", "El correo no tiene un formato válido.");
            hayError = true;
        }

        // Validar contraseña: solo mínimo 8 caracteres
        if (!password) {
            mostrarError("error-password", "La contraseña es obligatoria.");
            hayError = true;
        } else if (password.length < 8) {
            mostrarError("error-password", "La contraseña debe tener mínimo 8 caracteres.");
            hayError = true;
        }

        // Validar confirmación de contraseña
        if (!password2) {
            mostrarError("error-password2", "Debes repetir la contraseña.");
            hayError = true;
        } else if (password !== password2) {
            mostrarError("error-password2", "Las contraseñas no coinciden.");
            hayError = true;
        }

        // Si hay algún error, no seguimos
        if (hayError) return;

        // ======================================================
        // BLOQUE 5: ARMAR EL BODY PARA LA API
        // ======================================================
        const payload = {
            full_name,
            email,
            password,
            role: "user",
            must_change_password: false,
            birth_date,
            metadata: {
                sports: []
            }
        };

        // ======================================================
        // BLOQUE 6: LLAMADA A LA API CON FETCH
        // ======================================================
        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            // ==================================================
            // BLOQUE 7: MANEJAR LA RESPUESTA
            // ==================================================
            if (!data.ok) {
                if (data.errors) {
                    if (data.errors.email)     mostrarError("error-email", data.errors.email);
                    if (data.errors.password)  mostrarError("error-password", data.errors.password);
                    if (data.errors.full_name) mostrarError("error-nombre", data.errors.full_name);
                } else {
                    mostrarError("error-general", data.message || "Error al registrar el usuario.");
                }
                return;
            }

            // ==================================================
            // BLOQUE 8: REGISTRO EXITOSO → REDIRIGIR AL LOGIN
            // ==================================================
            sessionStorage.setItem("registro_exitoso", "¡Cuenta creada correctamente! Ya puedes iniciar sesión.");
            window.location.href = "login.html";

        } catch (error) {
            // ==================================================
            // BLOQUE 9: ERROR DE RED
            // ==================================================
            console.error("Error de red:", error);
            mostrarError("error-general", "No se pudo conectar con el servidor. Verifica que el backend esté activo.");
        }
    });

    // ==========================================================
    // BLOQUE 10: FUNCIONES AUXILIARES
    // ==========================================================

    function mostrarError(idSpan, mensaje) {
        const span = document.getElementById(idSpan);
        if (span) {
            span.textContent = mensaje;
            span.style.display = "block";
        }
    }

    function limpiarErrores() {
        document.querySelectorAll(".error-msg").forEach(span => {
            span.textContent = "";
            span.style.display = "none";
        });
    }

    function esEmailValido(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function calcularFechaNacimiento(edad) {
        const hoy  = new Date();
        const anio = hoy.getFullYear() - parseInt(edad);
        const mes  = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia  = String(hoy.getDate()).padStart(2, "0");
        return `${anio}-${mes}-${dia}`;
    }

});