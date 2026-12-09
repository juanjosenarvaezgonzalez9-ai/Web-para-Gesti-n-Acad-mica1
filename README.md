# Gestión Académica - Cliente Web con json-server

Aplicación web hecha con HTML, CSS y JavaScript que consume una API REST local con `json-server` usando `db.json` como persistencia.

## Estructura del proyecto

- `db.json`: archivo de datos con las colecciones (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`).
- `public/index.html`: estructura HTML de la interfaz.
- `public/css/styles.css`: estilos y diseño responsivo.
- `public/js/services/api.js`: peticiones `fetch` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- `public/js/ui/render.js`: renderizado de tablas, selects y mensajes en el DOM.
- `public/js/app.js`: eventos, validaciones y conexión entre la API y la vista.

## Cómo ejecutar el proyecto

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Iniciar `json-server` en el puerto 3000:
   ```bash
   npm run server
   ```

3. Abrir en el navegador:
   ```text
   http://localhost:3000
   ```

## Funcionalidades implementadas

- **Aprendices:** listado (`GET`), búsqueda en tiempo real y contador de registros, registro validando documento no repetido (`POST`), edición completa de datos (`PUT`), cambio rápido de estado Activo/Inactivo (`PATCH`) y eliminación con confirmación (`DELETE`).
- **Oferta Académica:** consulta de programas con su duración y cursos con su intensidad horaria (`GET`).
- **Matrículas:** formulario con listas desplegables cargadas desde aprendices y cursos (`POST`) y tabla de matrículas (`GET`).
- **Calificaciones:** listado de notas y observaciones resaltando en rojo las menores a `3.0` (`GET`).
- **Manejo de códigos HTTP:** mensajes en pantalla con el estado devuelto (`200 OK`, `201 Created`) y sección para probar un recurso inexistente y capturar `404 Not Found` sin bloquear la página.

## Evidencias

### Gestión de Aprendices (`200 OK`)
![Gestión de Aprendices](docs/evidencias/aprendices-sidebar.png)

### Historial de Notas (resaltado `< 3.0`)
![Historial de Notas](docs/evidencias/calificaciones-sidebar.png)

### Prueba controlada de error `404 Not Found`
![Prueba 404 Not Found](docs/evidencias/prueba-404-sidebar.png)

---

## Conceptos clave: HTTP, RESTful, Fetch, Axios y `async`/`await`

### 1. ¿Qué es HTTP?
**HTTP** (*Hypertext Transfer Protocol*) es el protocolo cliente-servidor y sin estado (*stateless*) que permite intercambiar peticiones (*Request*) y respuestas (*Response*) en la web.
- **Estructura de una petición:** método (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), URL/endpoint, cabeceras (`Headers`, ej. `Content-Type: application/json`) y cuerpo (`Body`).
- **Códigos de estado principales:** `200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found` y `500 Internal Server Error`.

### 2. ¿Qué es una API RESTful?
**REST** (*Representational State Transfer*) organiza los datos en recursos accesibles por URL (por ejemplo `/aprendices`) usando los métodos HTTP de forma semántica:
- `GET /aprendices` — consultar registros.
- `POST /aprendices` — crear un nuevo registro.
- `PUT /aprendices/:id` — reemplazar/actualizar completamente un registro.
- `PATCH /aprendices/:id` — actualizar parcialmente un registro.
- `DELETE /aprendices/:id` — eliminar un registro.

### 3. Fetch vs Axios y `async`/`await`
- **`async`/`await`**: permiten escribir operaciones asíncronas basadas en Promesas de forma legible. `async` declara una función asíncrona y `await` espera la resolución de una Promesa (siempre dentro de `try { ... } catch (error) { ... }`).

| Característica | Fetch (API nativa) | Axios (Librería externa) |
| :--- | :--- | :--- |
| **Instalación** | No requiere (integrada en el navegador) | `npm install axios` o CDN |
| **Parseo JSON** | Manual (`await res.json()`) | Automático (`res.data`) |
| **Errores 4xx/5xx** | No lanza error automático (validar `res.ok`) | Rechaza la promesa automáticamente |
| **Interceptores** | No nativo | Sí |

### 4. Ejemplos rápidos contra `http://localhost:3000/aprendices`

```javascript
// GET (Fetch)
const resGet = await fetch('http://localhost:3000/aprendices');
if (!resGet.ok) throw new Error(`HTTP ${resGet.status}`);
const aprendices = await resGet.json();

// POST (Fetch)
await fetch('http://localhost:3000/aprendices', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ documento: '1009998887', nombres: 'María', apellidos: 'Gómez', estado: 'Activo' })
});

// PUT (Fetch)
await fetch('http://localhost:3000/aprendices/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ documento: '1001234567', nombres: 'Juan David', apellidos: 'Pérez López', estado: 'Activo' })
});
```
