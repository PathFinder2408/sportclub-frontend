// js/perfil.js
// ============================================================
// BLOQUE 1: CONSTANTES GLOBALES
// API_URL: dirección del backend
// token: JWT guardado en login, necesario para /api/auth/me
// ============================================================
const API_URL = "http://localhost:3000";
const token   = localStorage.getItem("token");


// ============================================================
// BLOQUE 2: VERIFICAR SESIÓN Y CARGAR PERFIL AL INICIAR
// Si no hay token → redirigir al login.
// Si hay token → cargar los datos del perfil desde la API.
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // Cargar datos del perfil al iniciar la página
    cargarPerfil();


    // ========================================================
    // BLOQUE 3: BOTÓN "EDITAR PERFIL"
    // Muestra el formulario de edición con los datos actuales
    // ========================================================
    document.getElementById("btn-editar-perfil").addEventListener("click", () => {
        document.getElementById("seccion-ver-perfil").style.display  = "none";
        document.getElementById("seccion-editar-perfil").style.display = "block";
    });


    // ========================================================
    // BLOQUE 4: BOTÓN "CANCELAR" EDICIÓN
    // Vuelve a mostrar los datos sin guardar cambios
    // ========================================================
    document.getElementById("btn-cancelar-edicion").addEventListener("click", () => {
        document.getElementById("seccion-editar-perfil").style.display = "none";
        document.getElementById("seccion-ver-perfil").style.display  = "block";
        limpiarErroresPerfil();
    });


    // ========================================================
    // BLOQUE 5: SUBMIT FORMULARIO EDITAR PERFIL
    // PUT /api/auth/me — requiere token
    // Solo permite cambiar: full_name, email, birth_date
    // NO permite cambiar: rol (bloqueado por la rúbrica)
    // ========================================================
    document.getElementById("form-editar-perfil").addEventListener("submit", async (e) => {
        e.preventDefault();
        limpiarErroresPerfil();

        const full_name  = document.getElementById("edit-nombre").value.trim();
        const email      = document.getElementById("edit-email").value.trim();
        const birth_date = document.getElementById("edit-fecha").value || null;

        // Validaciones
        let hayError = false;

        if (!full_name || full_name.length < 3) {
            mostrarErrorPerfil("err-edit-nombre", "El nombre es obligatorio (mínimo 3 caracteres).");
            hayError = true;
        }

        if (!email) {
            mostrarErrorPerfil("err-edit-email", "El correo es obligatorio.");
            hayError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarErrorPerfil("err-edit-email", "El correo no tiene un formato válido.");
            hayError = true;
        }

        if (hayError) return;

        // Llamada a la API
        try {
            const response = await fetch(`${API_URL}/api/auth/me`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ full_name, email, birth_date })
            });

            const data = await response.json();

            if (!data.ok) {
                if (data.errors?.email)     mostrarErrorPerfil("err-edit-email", data.errors.email);
                if (data.errors?.full_name) mostrarErrorPerfil("err-edit-nombre", data.errors.full_name);
                if (!data.errors)           mostrarErrorPerfil("err-edit-general", data.message || "Error al actualizar.");
                return;
            }

            // Actualizar localStorage con los nuevos datos
            const userActual = JSON.parse(localStorage.getItem("user") || "{}");
            localStorage.setItem("user", JSON.stringify({
                ...userActual,
                full_name: data.data.full_name,
                email: data.data.email
            }));

            // Volver a cargar el perfil con los datos nuevos
            await cargarPerfil();

            // Mostrar sección de visualización y ocultar formulario
            document.getElementById("seccion-editar-perfil").style.display = "none";
            document.getElementById("seccion-ver-perfil").style.display  = "block";

            mostrarFeedback("perfil-feedback", "✅ Perfil actualizado correctamente.");

        } catch (error) {
            console.error("Error al actualizar perfil:", error);
            mostrarErrorPerfil("err-edit-general", "Error de conexión con el servidor.");
        }
    });


    // ========================================================
    // BLOQUE 6: SUBMIT FORMULARIO CAMBIAR CONTRASEÑA
    // PUT /api/auth/me/password — requiere token
    // Campos: current_password, new_password, confirm_password
    // ========================================================
    document.getElementById("form-cambiar-password").addEventListener("submit", async (e) => {
        e.preventDefault();
        limpiarErroresPassword();

        const current_password  = document.getElementById("pass-actual").value.trim();
        const new_password      = document.getElementById("pass-nueva").value.trim();
        const confirm_password  = document.getElementById("pass-confirmar").value.trim();

        // Validaciones
        let hayError = false;

        if (!current_password) {
            mostrarErrorPerfil("err-pass-actual", "La contraseña actual es obligatoria.");
            hayError = true;
        }

        if (!new_password) {
            mostrarErrorPerfil("err-pass-nueva", "La nueva contraseña es obligatoria.");
            hayError = true;
        } else if (new_password.length < 8) {
            mostrarErrorPerfil("err-pass-nueva", "La contraseña debe tener mínimo 8 caracteres.");
            hayError = true;
        }

        if (!confirm_password) {
            mostrarErrorPerfil("err-pass-confirmar", "Debes confirmar la nueva contraseña.");
            hayError = true;
        } else if (new_password !== confirm_password) {
            mostrarErrorPerfil("err-pass-confirmar", "Las contraseñas no coinciden.");
            hayError = true;
        }

        if (hayError) return;

        // Llamada a la API
        try {
            const response = await fetch(`${API_URL}/api/auth/me/password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ current_password, new_password, confirm_password })
            });

            const data = await response.json();

            if (!data.ok) {
                if (data.errors?.current_password) mostrarErrorPerfil("err-pass-actual", data.errors.current_password);
                if (data.errors?.new_password)     mostrarErrorPerfil("err-pass-nueva", data.errors.new_password);
                if (!data.errors)                  mostrarErrorPerfil("err-pass-general", data.message || "Error al cambiar contraseña.");
                return;
            }

            // Limpiar el formulario tras éxito
            document.getElementById("form-cambiar-password").reset();
            mostrarFeedback("password-feedback", "✅ Contraseña actualizada correctamente.");

        } catch (error) {
            console.error("Error al cambiar contraseña:", error);
            mostrarErrorPerfil("err-pass-general", "Error de conexión con el servidor.");
        }
    });

});


// ============================================================
// BLOQUE 7: CARGAR PERFIL DESDE LA API
// GET /api/auth/me — requiere token Bearer
// Rellena todos los elementos del HTML con los datos reales.
// ============================================================
async function cargarPerfil() {
    try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!data.ok) {
            console.error("Error al cargar perfil:", data.message);
            return;
        }

        const user = data.data;

        // Rellenar sección de visualización
        document.getElementById("perfil-nombre").textContent    = user.full_name;
        document.getElementById("perfil-email").textContent     = user.email.toLowerCase();
        document.getElementById("perfil-rol").innerHTML         = badgeRol(user.role);
        document.getElementById("perfil-fecha").textContent     = formatearFecha(user.birth_date);
        document.getElementById("perfil-registro").textContent  = formatearFecha(user.created_at);

        // Avatar con inicial del nombre
        document.getElementById("perfil-avatar").textContent = user.full_name.charAt(0).toUpperCase();

        // Rellenar formulario de edición con datos actuales
        document.getElementById("edit-nombre").value = user.full_name;
        document.getElementById("edit-email").value  = user.email;
        document.getElementById("edit-fecha").value  = user.birth_date || "";

    } catch (error) {
        console.error("Error de red al cargar perfil:", error);
    }
}


// ============================================================
// BLOQUE 8: FUNCIONES AUXILIARES
// ============================================================

// Badge de rol con colores (igual que en admin.js)
function badgeRol(role) {
    const colores = {
        admin: "background-color:#dc3545; color:#fff;",
        coach: "background-color:#0d6efd; color:#fff;",
        user:  "background-color:#198754; color:#fff;"
    };
    const estilo = colores[role] || "background-color:#6c757d; color:#fff;";
    return `<span style="${estilo} padding: 3px 14px; border-radius: 12px; font-size: 0.82rem; font-weight: bold;">${role}</span>`;
}

// Formatea fecha ISO a dd/mm/yyyy
function formatearFecha(fechaISO) {
    if (!fechaISO) return "No especificada";
    const fecha = new Date(fechaISO);
    const dia   = String(fecha.getDate()).padStart(2, "0");
    const mes   = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio  = fecha.getFullYear();
    return `${dia}/${mes}/${anio}`;
}

// Muestra un mensaje de error bajo un input
function mostrarErrorPerfil(idSpan, mensaje) {
    const span = document.getElementById(idSpan);
    if (span) {
        span.textContent = mensaje;
        span.style.display = "block";
    }

    // Agregar borde rojo al input asociado
    const mapaInputs = {
        "err-edit-nombre":    "edit-nombre",
        "err-edit-email":     "edit-email",
        "err-pass-actual":    "pass-actual",
        "err-pass-nueva":     "pass-nueva",
        "err-pass-confirmar": "pass-confirmar"
    };
    const inputId = mapaInputs[idSpan];
    if (inputId) {
        const input = document.getElementById(inputId);
        if (input) input.style.border = "1.5px solid #dc3545";
    }
}
function limpiarErroresPerfil() {
    ["err-edit-nombre", "err-edit-email", "err-edit-general"].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.textContent = ""; el.style.display = "none"; }
    });
    // Limpiar bordes rojos
    ["edit-nombre", "edit-email"].forEach(id => {
        const input = document.getElementById(id);
        if (input) input.style.border = "1.5px solid #ddd";
    });
}

function limpiarErroresPassword() {
    ["err-pass-actual", "err-pass-nueva", "err-pass-confirmar", "err-pass-general"].forEach(id => {
        const el = document.getElementById(id);
        if (el) { el.textContent = ""; el.style.display = "none"; }
    });
    // Limpiar bordes rojos
    ["pass-actual", "pass-nueva", "pass-confirmar"].forEach(id => {
        const input = document.getElementById(id);
        if (input) input.style.border = "1.5px solid #ddd";
    });
}
// Muestra mensaje de feedback verde que desaparece en 4 segundos
function mostrarFeedback(idDiv, mensaje) {
    const div = document.getElementById(idDiv);
    if (!div) return;
    div.textContent = mensaje;
    div.style.display = "block";
    setTimeout(() => { div.style.display = "none"; }, 4000);
}