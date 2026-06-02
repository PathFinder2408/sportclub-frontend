# Declaración de Uso de Inteligencia Artificial (IA) 🤖

En el desarrollo de este proyecto, se utilizó Inteligencia Artificial como herramienta de apoyo, siguiendo los lineamientos de la evaluación. A continuación, se detalla su uso:

## 🛠️ Herramienta Utilizada
* **Gemini** (Modelo de lenguaje de Google)

## 🗣️ Qué se solicitó a la IA
1. **Refactorización de CSS:** Se solicitó apoyo para trasladar los estilos en línea (`style="..."`) hacia un archivo externo (`style.css`), creando clases específicas (como `tarjeta-plan` o `grid-tarjetas`) para mantener un código más limpio y evitar errores de validación en el editor.
2. **Estructura Semántica de Dashboards:** Se pidió un esqueleto HTML base para los paneles de administración, asegurando el uso correcto de contenedores, barras laterales (`sidebar`) y tablas de datos responsivas.
3. **Gestión de Variables CSS:** Se le solicitó una estructura para manejar temas de colores dinámicos (Azul para Usuario, Verde para Coach, Rojo para Admin) utilizando variables de CSS en el `:root` y clases modificadoras en la etiqueta `<body>`.

## ✍️ Qué se modificó y analizó manualmente (Aporte del Estudiante)
* **Arquitectura de Archivos y Rutas:** La creación manual de las carpetas (`/css`, `/pages`, `/assets`) y la corrección minuciosa de todas las rutas relativas (`../`) para garantizar que hojas de estilo e imágenes carguen correctamente tanto en local como en el servidor.
* **Flujo de Navegación del Sistema:** Se conectaron manualmente todos los enlaces entre la Landing Page, los formularios de acceso y los tres Dashboards, asegurando que la experiencia de usuario cumpla con los flujos exigidos en el requerimiento.
* **Aplicación Estricta de la Identidad Visual:** Se auditaron y corrigieron manualmente los códigos hexadecimales del diseño para cumplir estrictamente con los colores corporativos exigidos por el cliente (Morado #2E1A47 y Amarillo #F2B705).
* **Validaciones Visuales en Formularios:** Se incorporaron las alertas visuales requeridas (mensajes de error en contraseñas y correos) directamente en el maquetado HTML de las páginas de Registro y Recuperación.