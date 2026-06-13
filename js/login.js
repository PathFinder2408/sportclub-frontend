// js/login.js
// ============================================================
// BLOQUE 1: CONSTANTE DE LA URL BASE DEL BACKEND
// En lugar de tener la URL escrita en cada fetch, la guardamos
// en una constante. Si el backend cambia de puerto, solo
// cambiamos este valor y todo el archivo se actualiza solo.
// ============================================================
const API_URL = "http://localhost:3000";


// ============================================================
// BLOQUE 2: ESPERAR A QUE EL HTML ESTÉ LISTO
// DOMContentLoaded garantiza que cuando el código corra,
// todos los elementos del formulario ya existen en la página.
// Sin esto, document.getElementById podría devolver null.
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    // Capturamos los elementos del HTML que vamos a necesitar
    const loginForm  = document.getElementById("login-form");
    const errorMsg   = document.getElementById("login-error");


    // ==========================================================
    // BLOQUE 3: ESCUCHAR EL SUBMIT DEL FORMULARIO
    // Cuando el usuario hace clic en "Ingresar", el navegador
    // dispara el evento "submit". Con e.preventDefault() le
    // decimos: NO recargues la página, yo me encargo de todo.
    // ==========================================================
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Limpiar error anterior antes de cada intento
        errorMsg.textContent = "";
        errorMsg.style.display = "none";

        // Leer los valores que escribió el usuario
        const email    = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();


        // ======================================================
        // BLOQUE 4: VALIDACIÓN BÁSICA EN EL FRONTEND
        // Antes de llamar a la API verificamos que los campos
        // no estén vacíos. Es la primera línea de defensa.
        // ======================================================
        if (!email || !password) {
            mostrarError("Por favor completa todos los campos.");
            return; // Cortamos la ejecución aquí, no llamamos a la API
        }


        // ======================================================
        // BLOQUE 5: LLAMADA A LA API CON FETCH
        // fetch() hace una petición HTTP al backend.
        // - method: "POST"  → tipo de petición
        // - headers          → le decimos que enviamos JSON
        // - body             → los datos del formulario en JSON
        //
        // try/catch captura cualquier error de red (ej: el
        // backend está apagado o no hay internet).
        // ======================================================
        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            // Convertimos la respuesta HTTP en un objeto JavaScript
            const data = await response.json();


            // ==================================================
            // BLOQUE 6: MANEJAR LA RESPUESTA DEL BACKEND
            // El backend responde con { ok: true/false, data: {...} }
            // Si ok es false (credenciales incorrectas, error 401),
            // mostramos el mensaje de error en pantalla.
            // Si ok es true, guardamos el token y redirigimos.
            // ==================================================
            if (!data.ok) {
                // El backend rechazó el login (credenciales inválidas)
                mostrarError(data.message || "Credenciales incorrectas.");
                return;
            }

            // ==================================================
            // BLOQUE 7: GUARDAR TOKEN Y DATOS EN localStorage
            // Guardamos dos cosas separadas:
            // - "token": el JWT que necesitamos para las rutas
            //   protegidas (CRUD, perfil, etc.)
            // - "user": los datos del usuario para mostrar su
            //   nombre, rol y email en los dashboards.
            //
            // JSON.stringify convierte el objeto a texto porque
            // localStorage solo guarda strings.
            // ==================================================
            localStorage.setItem("token", data.data.token);
            localStorage.setItem("user", JSON.stringify(data.data.user));


            // ==================================================
            // BLOQUE 8: REDIRECCIÓN SEGÚN ROL
            // Leemos el rol del usuario que vino en la respuesta
            // y enviamos a cada uno a su dashboard correspondiente.
            // ==================================================
            const role = data.data.user.role;

            if (role === "user") {
                window.location.href = "dashboard-user.html";
            } else if (role === "coach") {
                window.location.href = "dashboard-coach.html";
            } else if (role === "admin") {
                window.location.href = "dashboard-admin.html";
            } else {
                // Rol desconocido: mostramos error por seguridad
                mostrarError("Rol de usuario no reconocido.");
            }

        } catch (error) {
            // ==================================================
            // BLOQUE 9: ERROR DE RED
            // Este catch solo se activa si fetch falla por un
            // problema de conexión (backend apagado, sin internet).
            // NO se activa por credenciales incorrectas (eso lo
            // maneja el bloque 6 con data.ok === false).
            // ==================================================
            console.error("Error de red:", error);
            mostrarError("No se pudo conectar con el servidor. Verifica que el backend esté activo.");
        }
    });


    // ==========================================================
    // BLOQUE 10: FUNCIÓN AUXILIAR mostrarError()
    // Centraliza la lógica de mostrar errores en pantalla.
    // Así no repetimos las mismas 2 líneas en cada lugar
    // donde necesitemos mostrar un error.
    // ==========================================================
    function mostrarError(mensaje) {
        errorMsg.textContent = mensaje;
        errorMsg.style.display = "block";
    }

});