# Gestión Académica — Cliente REST con `json-server`

Aplicación web en la **Capa de Cliente (Frontend)** desarrollada con **HTML5, CSS3 y JavaScript modular (ES Modules)** que consume una API REST local simulada con **`json-server`** sobre `db.json`, aplicando **separación estricta de capas**, validaciones de negocio y manejo explícito de códigos de estado HTTP.

---

## 1. Arquitectura y Separación de Capas

El proyecto está organizado separando responsabilidades para evitar código espagueti:

```text
.
├── db.json                        # Capa de persistencia (6 colecciones REST)
├── package.json                   # Dependencias y scripts de ejecución
├── .gitignore                     # Exclusiones de Git (node_modules, logs, etc.)
├── README.md                      # Documentación del proyecto y guía de ejecución
└── public/
    ├── index.html                 # Capa de Vista (estructura semántica HTML5)
    ├── css/
    │   └── styles.css             # Capa de Presentación (estilos responsivos CSS3)
    └── js/
        ├── services/
        │   └── api.js             # Capa de Comunicación HTTP (exclusivamente fetch)
        ├── ui/
        │   └── render.js          # Capa de Renderizado DOM (tablas, tarjetas, toasts, alertas)
        └── app.js                 # Capa de Controlador (eventos, validaciones y estado)
```

| Capa | Archivo(s) | Responsabilidad |
| :--- | :--- | :--- |
| **Persistencia / API** | `db.json` + `json-server` | Expone los endpoints REST y persiste los cambios en disco. |
| **Vista** | `public/index.html` | Estructura semántica de los módulos, formularios, tablas y modal `<dialog>`. |
| **Presentación** | `public/css/styles.css` | Diseño responsivo, variables CSS, estados visuales y resaltado de notas `< 3.0`. |
| **Servicios HTTP** | `public/js/services/api.js` | Encapsula `fetch`, cabeceras JSON, medición de latencia y captura de códigos HTTP (`200`, `201`, `404`). |
| **Renderizado UI** | `public/js/ui/render.js` | Genera el HTML seguro (con escape de caracteres) y actualiza el DOM sin realizar llamadas de red. |
| **Controlador** | `public/js/app.js` | Conecta eventos del usuario, valida duplicados y coordina `api.js` con `render.js`. |

---

## 2. Requisitos Previos

- **Node.js** v18 o superior (incluye `npm`).
- Navegador web moderno (Chrome, Edge, Firefox).

---

## 3. Instalación y Ejecución

### Paso 1: Instalar dependencias

```bash
npm install
```

### Paso 2: Levantar el servidor `json-server` en primer plano (puerto 3000)

```bash
npm run server
```

Este comando ejecuta:

```bash
json-server db.json --port 3000 --static ./public
```

- **API REST disponible en:** `http://localhost:3000`
- **Cliente web disponible en:** `http://localhost:3000/`
- **Consola del servidor:** al ejecutarse en primer plano, cada petición (`GET`, `POST`, `PATCH`, `DELETE`, `404`) queda registrada en tiempo real en la terminal.

> También es posible abrir `public/index.html` mediante **Live Server**; la capa `api.js` apunta explícitamente a `http://localhost:3000`.

---

## 4. Módulos y Endpoints Consumidos

| Módulo | Operación | Método y Endpoint | Código Esperado | Funcionalidad |
| :--- | :--- | :--- | :--- | :--- |
| **Gestión de Aprendices** | Consulta | `GET /aprendices` | `200 OK` | Lista documento, nombre completo, ciudad y estado actual con filtro en vivo. |
| **Registro de Aprendices** | Validación + Creación | `GET /aprendices` y `POST /aprendices` | `200 OK` / `201 Created` | Valida que el número de documento no esté duplicado antes de enviar el `POST`. |
| **Actualización de Estado** | Modificación parcial | `PATCH /aprendices/:id` | `200 OK` | Alterna el estado del aprendiz entre `Activo` e `Inactivo`. |
| **Eliminación de Registros** | Borrado | `DELETE /aprendices/:id` | `200 OK` | Elimina un aprendiz previa confirmación mediante modal `<dialog>`. |
| **Oferta Académica** | Consulta | `GET /programas`, `GET /cursos`, `GET /instructores` | `200 OK` | Muestra programas con su duración en meses y cursos con intensidad horaria e instructor. |
| **Proceso de Matrícula** | Consulta + Creación | `GET /matriculas` y `POST /matriculas` | `200 OK` / `201 Created` | Listas desplegables dinámicas alimentadas desde `/aprendices` y `/cursos`. |
| **Historial de Notas** | Consulta | `GET /calificaciones` | `200 OK` | Lista calificaciones y observaciones resaltando visualmente las notas inferiores a `3.0`. |
| **Prueba de Error 404** | Simulación controlada | `GET /aprendices/99999` | `404 Not Found` | Captura el error `404` y presenta una alerta amigable sin bloquear la aplicación. |

---

## 5. Retroalimentación de Protocolo HTTP

En cada operación la aplicación actualiza:
1. **Banner superior de estado HTTP:** muestra método, código (`200 OK`, `201 Created`, `404 Not Found`), endpoint y latencia en milisegundos.
2. **Notificaciones Toast:** confirman al usuario el resultado de cada acción.
3. **Pestaña "5. Protocolo HTTP y 404":** incluye un monitor histórico de peticiones y el formulario de prueba controlada hacia recursos inexistentes.

---

## 6. Evidencias de Ejecución Simultánea (Cliente + Consola de Servidor)

Para documentar la entrega final, agrega tus capturas en la carpeta `docs/evidencias/` (o reemplaza los enlaces) mostrando:

1. **Cliente web + terminal de `json-server` en paralelo** (evidenciando `GET 200`, `POST 201`, `PATCH 200`, `DELETE 200`).
   - `![Ejecución simultánea cliente y servidor](docs/evidencias/cliente-y-servidor.png)`
2. **Validación de documento duplicado y creación de aprendiz (`201 Created`)**.
   - `![Registro y validación de aprendices](docs/evidencias/registro-aprendiz.png)`
3. **Historial de notas con resaltado visual de calificaciones `< 3.0`**.
   - `![Historial de calificaciones](docs/evidencias/historial-notas.png)`
4. **Captura controlada de error `404 Not Found`** sin bloqueo de la interfaz.
   - `![Prueba controlada 404](docs/evidencias/prueba-404.png)`

---

## 7. Verificación de Persistencia en `db.json`

Todos los cambios realizados desde la interfaz (`POST /aprendices`, `PATCH /aprendices/:id`, `DELETE /aprendices/:id` y `POST /matriculas`) se escriben directamente en el archivo `db.json` administrado por `json-server`, manteniéndose tras recargar el navegador.
