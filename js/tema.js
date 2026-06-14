// js/tema.js
// ============================================================
// BLOQUE 1: TEMAS DISPONIBLES
// ============================================================
const TEMAS = [
    { id: "claro",     nombre: "Claro",     icono: "☀️" },
    { id: "oscuro",    nombre: "Oscuro",    icono: "🌙" },
    { id: "deportivo", nombre: "Deportivo", icono: "🔥" },
    { id: "imagen",    nombre: "Imagen",    icono: "🖼️" }
];

// ============================================================
// BLOQUE 2: INICIALIZAR TEMA AL CARGAR
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
    const temaGuardado = localStorage.getItem("tema") || "claro";
    aplicarTema(temaGuardado);
    crearSelectorTema();
});

// ============================================================
// BLOQUE 3: APLICAR TEMA
// ============================================================
function aplicarTema(temaId) {
    TEMAS.forEach(t => document.body.classList.remove(`tema-${t.id}`));
    document.body.classList.add(`tema-${temaId}`);
    localStorage.setItem("tema", temaId);
    actualizarBotonesActivos(temaId);
}

// ============================================================
// BLOQUE 4: CREAR SELECTOR EN EL HEADER
// Usa position:fixed para el panel — siempre encima de todo
// ============================================================
function crearSelectorTema() {
    const userActions = document.querySelector(".dash-user-actions");
    if (!userActions) return;

    const contenedor = document.createElement("div");
    contenedor.id = "selector-tema";
    contenedor.style.cssText = `
        position: relative;
        display: inline-flex;
        align-items: center;
        margin-right: 10px;
    `;

    // ── Botón principal — siempre visible en cualquier tema ──
    const btnPrincipal = document.createElement("button");
    btnPrincipal.id = "btn-tema-principal";
    btnPrincipal.title = "Cambiar tema";
    btnPrincipal.style.cssText = `
        background: rgba(255,255,255,0.18);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(255,255,255,0.35);
        border-radius: 24px;
        padding: 6px 16px;
        cursor: pointer;
        font-size: 0.82rem;
        color: #fff;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 7px;
        letter-spacing: 0.3px;
        box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        transition: all 0.2s ease;
        white-space: nowrap;
    `;
    btnPrincipal.innerHTML = `🎨 <span>Tema</span>`;

    btnPrincipal.addEventListener("mouseenter", () => {
        btnPrincipal.style.background = "rgba(255,255,255,0.28)";
        btnPrincipal.style.boxShadow = "0 4px 16px rgba(0,0,0,0.2)";
    });
    btnPrincipal.addEventListener("mouseleave", () => {
        btnPrincipal.style.background = "rgba(255,255,255,0.18)";
        btnPrincipal.style.boxShadow = "0 2px 12px rgba(0,0,0,0.15)";
    });

    // ── Panel con position:fixed para estar siempre encima ──
    const panel = document.createElement("div");
    panel.id = "panel-temas";
    panel.style.cssText = `
        display: none;
        position: fixed;
        top: 62px;
        right: 20px;
        background: #ffffff;
        border-radius: 14px;
        box-shadow: 0 16px 48px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.1);
        padding: 12px 10px;
        z-index: 99999;
        min-width: 200px;
        border: 1px solid rgba(0,0,0,0.06);
    `;

    // Título del panel
    const titulo = document.createElement("p");
    titulo.textContent = "Elige tu tema";
    titulo.style.cssText = `
        font-size: 0.7rem;
        color: #aaa;
        margin: 0 0 10px 8px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 1px;
    `;
    panel.appendChild(titulo);

    const temaActual = localStorage.getItem("tema") || "claro";

    TEMAS.forEach(tema => {
        const btn = document.createElement("button");
        btn.id = `btn-tema-${tema.id}`;
        btn.dataset.tema = tema.id;

        const esActivo = tema.id === temaActual;
        btn.style.cssText = `
            display: flex;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding: 10px 12px;
            border: none;
            border-radius: 9px;
            cursor: pointer;
            font-size: 0.88rem;
            text-align: left;
            background: ${esActivo ? "#f0f4ff" : "transparent"};
            font-weight: ${esActivo ? "700" : "400"};
            color: #222;
            transition: background 0.15s;
            margin-bottom: 3px;
        `;

        btn.innerHTML = `
            <span style="font-size:1.2rem; width:24px; text-align:center;">${tema.icono}</span>
            <span style="flex:1;">${tema.nombre}</span>
            ${esActivo ? '<span style="color:#4a6cf7; font-size:0.9rem;">✔</span>' : ''}
        `;

        btn.addEventListener("click", () => {
            aplicarTema(tema.id);
            panel.style.display = "none";
        });
        btn.addEventListener("mouseenter", () => {
            if (btn.dataset.tema !== (localStorage.getItem("tema") || "claro")) {
                btn.style.background = "#f8f9ff";
            }
        });
        btn.addEventListener("mouseleave", () => {
            if (btn.dataset.tema !== (localStorage.getItem("tema") || "claro")) {
                btn.style.background = "transparent";
            }
        });

        panel.appendChild(btn);
    });

    // Toggle
    btnPrincipal.addEventListener("click", (e) => {
        e.stopPropagation();

        // Calcular posición del botón para ubicar el panel debajo
        const rect = btnPrincipal.getBoundingClientRect();
        panel.style.top  = (rect.bottom + 8) + "px";
        panel.style.right = (window.innerWidth - rect.right) + "px";

        const visible = panel.style.display === "block";
        panel.style.display = visible ? "none" : "block";
    });

    document.addEventListener("click", (e) => {
        if (!contenedor.contains(e.target) && e.target !== btnPrincipal) {
            panel.style.display = "none";
        }
    });

    contenedor.appendChild(btnPrincipal);
    // Panel se agrega al body para evitar clipping
    document.body.appendChild(panel);

    userActions.insertBefore(contenedor, userActions.firstChild);
}

// ============================================================
// BLOQUE 5: ACTUALIZAR BOTONES ACTIVOS
// ============================================================
function actualizarBotonesActivos(temaId) {
    TEMAS.forEach(tema => {
        const btn = document.getElementById(`btn-tema-${tema.id}`);
        if (!btn) return;

        const esActivo = tema.id === temaId;
        btn.style.background = esActivo ? "#f0f4ff" : "transparent";
        btn.style.fontWeight  = esActivo ? "700" : "400";

        btn.innerHTML = `
            <span style="font-size:1.2rem; width:24px; text-align:center;">${tema.icono}</span>
            <span style="flex:1;">${tema.nombre}</span>
            ${esActivo ? '<span style="color:#4a6cf7; font-size:0.9rem;">✔</span>' : ''}
        `;

        btn.onclick = () => {
            aplicarTema(tema.id);
            document.getElementById("panel-temas").style.display = "none";
        };
    });
}