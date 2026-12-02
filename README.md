# Gestión Académica - Cliente Web con json-server

Aplicación web hecha con HTML, CSS y JavaScript que consume una API REST local con `json-server` usando `db.json` como persistencia.

## Estructura del proyecto

- `db.json`: archivo de datos con las colecciones (`programas`, `aprendices`, `instructores`, `cursos`, `matriculas`, `calificaciones`).
- `public/index.html`: estructura HTML de la interfaz.
- `public/css/styles.css`: estilos y diseño responsivo.
- `public/js/services/api.js`: peticiones `fetch` (`GET`, `POST`, `PATCH`, `DELETE`).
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

- **Aprendices:** listado (`GET`), registro validando documento no repetido (`POST`), cambio de estado Activo/Inactivo (`PATCH`) y eliminación con confirmación (`DELETE`).
- **Oferta Académica:** consulta de programas con su duración y cursos con su intensidad horaria (`GET`).
- **Matrículas:** formulario con listas desplegables cargadas desde aprendices y cursos (`POST`) y tabla de matrículas (`GET`).
- **Calificaciones:** listado de notas y observaciones resaltando en rojo las menores a `3.0` (`GET`).
- **Manejo de códigos HTTP:** mensajes en pantalla con el estado devuelto (`200 OK`, `201 Created`) y sección para probar un recurso inexistente y capturar `404 Not Found` sin bloquear la página.

## Evidencias

### Gestión de Aprendices (`200 OK`)
![Gestión de Aprendices](docs/evidencias/aprendices.png)

### Historial de Notas (resaltado `< 3.0`)
![Historial de Notas](docs/evidencias/calificaciones.png)

### Prueba controlada de error `404 Not Found`
![Prueba 404 Not Found](docs/evidencias/prueba-404.png)
