// js/admin.js
// ============================================================
// BLOQUE 1: CONSTANTES GLOBALES
// ============================================================
const API_URL = "http://localhost:3000";
const token   = localStorage.getItem("token");

// ============================================================
// BLOQUE 2: VERIFICAR SESIÓN Y CARGAR DATOS AL INICIAR
// ============================================================
document.addEventListener("DOMContentLoaded", () => {

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    // Mostrar nombre del admin en el header
    const userStr = localStorage.getItem("user");
    if (userStr) {
        const user = JSON.parse(userStr);
        const el = document.getElementById("admin-nombre");
        if (el) el.textContent = user.full_name;
    }

    cargarUsuarios();

    // ========================================================
    // BLOQUE 3: ABRIR MODAL "NUEVO USUARIO"
    // ========================================================
    document.getElementById("btn-nuevo-usuario").addEventListener("click", () => {
        limpiarFormulario();
        document.getElementById("modal-titulo").textContent = "➕ Nuevo Usuario";
        document.getElementById("usuario-id").value = "";
        abrirModal("modal-usuario");
    });

    // ========================================================
    // BLOQUE 4: CERRAR MODAL (botón X y botón Cancelar)
    // ========================================================
    document.getElementById("btn-modal-cerrar").addEventListener("click", () => {
        cerrarModal("modal-usuario");
    });

    document.getElementById("btn-cancelar").addEventListener("click", () => {
        cerrarModal("modal-usuario");
    });

    // Cerrar modal al hacer clic fuera de la card
    document.getElementById("modal-usuario").addEventListener("click", (e) => {
        if (e.target === document.getElementById("modal-usuario")) {
            cerrarModal("modal-usuario");
        }
    });

    // ========================================================
    // BLOQUE 5: SUBMIT DEL FORMULARIO (CREAR O EDITAR)
    // ========================================================
    document.getElementById("form-usuario").addEventListener("submit", async (e) => {
        e.preventDefault();
        limpiarErroresForm();

        const id        = document.getElementById("usuario-id").value;
        const full_name = document.getElementById("form-nombre").value.trim();
        const email     = document.getElementById("form-email").value.trim();
        const password  = document.getElementById("form-password").value.trim();
        const password2 = document.getElementById("form-password2").value.trim();
        const role      = document.getElementById("form-rol").value;

        let hayError = false;

        if (!full_name) {
            mostrarErrorForm("err-nombre", "El nombre es obligatorio.");
            hayError = true;
        }
        if (!email) {
            mostrarErrorForm("err-email", "El correo es obligatorio.");
            hayError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            mostrarErrorForm("err-email", "El correo no tiene formato válido.");
            hayError = true;
        }

        // Contraseña obligatoria solo al crear
        if (!id) {
            if (!password) {
                mostrarErrorForm("err-password", "La contraseña es obligatoria.");
                hayError = true;
            } else if (password.length < 8) {
                mostrarErrorForm("err-password", "Mínimo 8 caracteres.");
                hayError = true;
            }
            if (password !== password2) {
                mostrarErrorForm("err-password2", "Las contraseñas no coinciden.");
                hayError = true;
            }
        } else if (password && password.length < 8) {
            mostrarErrorForm("err-password", "Mínimo 8 caracteres.");
            hayError = true;
        }

        if (hayError) return;

        const payload = { full_name, email, role };
        if (password) payload.password = password;

        if (id) {
            await editarUsuario(id, payload);
        } else {
            await crearUsuario(payload);
        }
    });

});


// ============================================================
// BLOQUE 6: CARGAR Y RENDERIZAR TABLA
// ============================================================
async function cargarUsuarios() {
    try {
        const response = await fetch(`${API_URL}/api/users`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await response.json();
        if (!data.ok) {
            mostrarAlerta("error", "No se pudieron cargar los usuarios.");
            return;
        }
        renderizarTabla(data.data);
    } catch (error) {
        console.error("Error al cargar usuarios:", error);
        mostrarAlerta("error", "Error de conexión con el servidor.");
    }
}


// ============================================================
// BLOQUE 7: RENDERIZAR TABLA CON DATOS DE LA API
// ============================================================
function renderizarTabla(usuarios) {
    const tbody = document.getElementById("tabla-usuarios-body");
    tbody.innerHTML = "";

    if (usuarios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#888;">No hay usuarios registrados.</td></tr>`;
        return;
    }

    usuarios.forEach(usuario => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${usuario.id}</td>
            <td>${usuario.full_name}</td>
            <td>${usuario.email.toLowerCase()}</td>
            <td>${badgeRol(usuario.role)}</td>
            <td>${formatearFecha(usuario.created_at)}</td>
            <td>
                <button class="btn-editar" onclick="abrirEdicion(${usuario.id})">✏️ Editar</button>
                <button class="btn-eliminar" onclick="confirmarEliminar(${usuario.id}, '${usuario.full_name}')">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}


// ============================================================
// BLOQUE 8: BADGE DE ROL CON COLORES
// ============================================================
function badgeRol(role) {
    const colores = {
        admin: "background-color:#dc3545; color:#fff;",
        coach: "background-color:#0d6efd; color:#fff;",
        user:  "background-color:#198754; color:#fff;"
    };
    const estilo = colores[role] || "background-color:#6c757d; color:#fff;";
    return `<span style="${estilo} padding:3px 10px; border-radius:12px; font-size:0.78rem; font-weight:bold;">${role}</span>`;
}


// ============================================================
// BLOQUE 9: FORMATEAR FECHA ISO → dd/mm/yyyy
// ============================================================
function formatearFecha(fechaISO) {
    if (!fechaISO) return "—";
    const fecha = new Date(fechaISO);
    const dia   = String(fecha.getDate()).padStart(2, "0");
    const mes   = String(fecha.getMonth() + 1).padStart(2, "0");
    const anio  = fecha.getFullYear();
    return `${dia}/${mes}/${anio}`;
}


// ============================================================
// BLOQUE 10: CREAR USUARIO — POST /api/users
// ============================================================
async function crearUsuario(payload) {
    try {
        const response = await fetch(`${API_URL}/api/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.ok) { manejarErroresAPI(data); return; }
        cerrarModal("modal-usuario");
        mostrarAlerta("exito", "✅ Usuario creado correctamente.");
        cargarUsuarios();
    } catch (error) {
        console.error("Error al crear usuario:", error);
        mostrarErrorForm("err-general", "Error de conexión.");
    }
}


// ============================================================
// BLOQUE 11: ABRIR EDICIÓN — GET /api/users/:id
// ============================================================
async function abrirEdicion(id) {
    try {
        const response = await fetch(`${API_URL}/api/users/${id}`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await response.json();
        if (!data.ok) { mostrarAlerta("error", "No se pudo cargar el usuario."); return; }

        const usuario = data.data;
        document.getElementById("usuario-id").value     = usuario.id;
        document.getElementById("form-nombre").value    = usuario.full_name;
        document.getElementById("form-email").value     = usuario.email;
        document.getElementById("form-rol").value       = usuario.role;
        document.getElementById("form-password").value  = "";
        document.getElementById("form-password2").value = "";

        document.getElementById("modal-titulo").textContent = "✏️ Editar Usuario";
        abrirModal("modal-usuario");
    } catch (error) {
        console.error("Error al cargar usuario:", error);
        mostrarAlerta("error", "Error de conexión.");
    }
}


// ============================================================
// BLOQUE 12: EDITAR USUARIO — PUT /api/users/:id
// ============================================================
async function editarUsuario(id, payload) {
    try {
        const response = await fetch(`${API_URL}/api/users/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data.ok) { manejarErroresAPI(data); return; }
        cerrarModal("modal-usuario");
        mostrarAlerta("exito", "✅ Usuario actualizado correctamente.");
        cargarUsuarios();
    } catch (error) {
        console.error("Error al editar usuario:", error);
        mostrarErrorForm("err-general", "Error de conexión.");
    }
}


// ============================================================
// BLOQUE 13: CONFIRMAR Y ELIMINAR — DELETE /api/users/:id
// ============================================================
function confirmarEliminar(id, nombre) {
    document.getElementById("confirmar-msg").textContent =
        `¿Estás seguro que deseas eliminar a "${nombre}"? Esta acción no se puede deshacer.`;
    abrirModal("panel-confirmar");

    document.getElementById("btn-confirmar-si").onclick = async () => {
        cerrarModal("panel-confirmar");
        await eliminarUsuario(id);
    };
    document.getElementById("btn-confirmar-no").onclick = () => {
        cerrarModal("panel-confirmar");
    };
}

async function eliminarUsuario(id) {
    try {
        const response = await fetch(`${API_URL}/api/users/${id}`, {
            method: "DELETE",
            headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await response.json();
        if (!data.ok) { mostrarAlerta("error", data.message || "No se pudo eliminar."); return; }
        mostrarAlerta("exito", "✅ Usuario eliminado correctamente.");
        cargarUsuarios();
    } catch (error) {
        console.error("Error al eliminar:", error);
        mostrarAlerta("error", "Error de conexión.");
    }
}


// ============================================================
// BLOQUE 14: FUNCIONES AUXILIARES — MODAL Y UI
// ============================================================

// Abre un modal añadiendo la clase "activo"
function abrirModal(id) {
    document.getElementById(id).classList.add("activo");
    document.body.style.overflow = "hidden"; // Evita scroll del fondo
}

// Cierra un modal removiendo la clase "activo"
function cerrarModal(id) {
    document.getElementById(id).classList.remove("activo");
    document.body.style.overflow = "";
}

function limpiarFormulario() {
    document.getElementById("form-usuario").reset();
    limpiarErroresForm();
}

function mostrarErrorForm(idSpan, mensaje) {
    const span = document.getElementById(idSpan);
    if (span) { span.textContent = mensaje; span.style.display = "block"; }
}

function limpiarErroresForm() {
    document.querySelectorAll(".err-form").forEach(span => {
        span.textContent = "";
        span.style.display = "none";
    });
}

function mostrarAlerta(tipo, mensaje) {
    const alerta = document.getElementById("alerta-crud");
    alerta.textContent = mensaje;
    alerta.style.display = "block";
    alerta.style.backgroundColor = tipo === "exito" ? "#d4edda" : "#f8d7da";
    alerta.style.color            = tipo === "exito" ? "#155724" : "#721c24";
    alerta.style.border           = tipo === "exito" ? "1px solid #c3e6cb" : "1px solid #f5c6cb";
    setTimeout(() => { alerta.style.display = "none"; }, 4000);
}

function manejarErroresAPI(data) {
    if (data.errors) {
        if (data.errors.email)     mostrarErrorForm("err-email", data.errors.email);
        if (data.errors.full_name) mostrarErrorForm("err-nombre", data.errors.full_name);
        if (data.errors.password)  mostrarErrorForm("err-password", data.errors.password);
    } else {
        mostrarErrorForm("err-general", data.message || "Ocurrió un error.");
    }
}