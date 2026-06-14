// js/registro-coach.js
// ============================================================
// BLOQUE 1: URL BASE DEL BACKEND
// ============================================================
const API_URL = "http://localhost:3000";


// ============================================================
// BLOQUE 2: ESPERAR A QUE EL HTML ESTÉ LISTO
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    const form = document.querySelector("form");

    // ========================================================
    // BLOQUE 3: SUBMIT DEL FORMULARIO
    // ========================================================
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        limpiarErrores();

        // Leer valores del formulario
        const nombreVal      = document.getElementById("nombre").value.trim();
        const apellidoVal    = document.getElementById("apellido").value.trim();
        const full_name      = `${nombreVal} ${apellidoVal}`;
        const email          = document.getElementById("email").value.trim();
        const password       = document.getElementById("password").value.trim();
        const password2      = document.getElementById("password2").value.trim();
        const fecha          = document.getElementById("fecha_nacimiento").value || null;
        const experiencia    = document.getElementById("experiencia").value;
        const certificacion  = document.getElementById("certificacion").value.trim();
        const biografia      = document.getElementById("biografia").value.trim();

        // Especialidad principal (radio)
        const especialidadEl = document.querySelector('input[name="especialidad"]:checked');
        const especialidad   = especialidadEl ? especialidadEl.value : null;

        // Otras disciplinas (checkboxes)
        const otrasDisciplinas = Array.from(
            document.querySelectorAll('input[name="otras_disciplinas"]:checked')
        ).map(cb => cb.value);


        // ====================================================
        // BLOQUE 4: VALIDACIONES EN EL FRONTEND
        // ====================================================
        let hayError = false;

        if (!nombreVal) {
            mostrarError("error-nombre", "El nombre es obligatorio.");
            hayError = true;
        }
        if (!apellidoVal) {
            mostrarError("error-apellido", "El apellido es obligatorio.");
            hayError = true;
        }
        if (!email) {
            mostrarError("error-email", "El correo es obligatorio.");
            hayError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarError("error-email", "El correo no tiene un formato válido.");
            hayError = true;
        }
        if (!password) {
            mostrarError("error-password", "La contraseña es obligatoria.");
            hayError = true;
        } else if (password.length < 8) {
            mostrarError("error-password", "La contraseña debe tener mínimo 8 caracteres.");
            hayError = true;
        }
        if (!password2) {
            mostrarError("error-password2", "Debes repetir la contraseña.");
            hayError = true;
        } else if (password !== password2) {
            mostrarError("error-password2", "Las contraseñas no coinciden.");
            hayError = true;
        }
        if (!especialidad) {
            mostrarError("error-especialidad", "Debes seleccionar tu especialidad principal.");
            hayError = true;
        }
        if (!experiencia) {
            mostrarError("error-experiencia", "Debes seleccionar tus años de experiencia.");
            hayError = true;
        }

        if (hayError) return;


        // ====================================================
        // BLOQUE 5: ARMAR EL PAYLOAD PARA LA API
        // El rol siempre es "coach".
        // Los datos específicos del coach van en metadata.
        // ====================================================
        const payload = {
            full_name,
            email,
            password,
            role: "coach",
            must_change_password: false,
            birth_date: fecha,
            metadata: {
                especialidad,
                otras_disciplinas: otrasDisciplinas,
                experiencia,
                certificacion,
                biografia,
                sports: otrasDisciplinas.map(d => ({ name: d, frequency_per_week: 0 }))
            }
        };


        // ====================================================
        // BLOQUE 6: LLAMADA A LA API
        // POST /api/auth/register — no requiere token
        // El backend registra con role: "coach"
        // ====================================================
        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();


            // ================================================
            // BLOQUE 7: MANEJAR LA RESPUESTA
            // ================================================
            if (!data.ok) {
                if (data.errors) {
                    if (data.errors.email)     mostrarError("error-email", data.errors.email);
                    if (data.errors.password)  mostrarError("error-password", data.errors.password);
                    if (data.errors.full_name) mostrarError("error-nombre", data.errors.full_name);
                } else {
                    mostrarError("error-general", data.message || "Error al registrar el coach.");
                }
                return;
            }


            // ================================================
            // BLOQUE 8: REGISTRO EXITOSO → REDIRIGIR AL LOGIN
            // ================================================
            sessionStorage.setItem("registro_exitoso", "¡Cuenta Coach creada correctamente! Ya puedes iniciar sesión.");
            window.location.href = "login.html";

        } catch (error) {
            console.error("Error de red:", error);
            mostrarError("error-general", "No se pudo conectar con el servidor. Verifica que el backend esté activo.");
        }
    });


    // ========================================================
    // BLOQUE 9: FUNCIONES AUXILIARES
    // ========================================================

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

});