// Módulo dedicado exclusivamente a las peticiones HTTP hacia json-server

const API_URL = 'http://localhost:3000';

async function peticion(ruta, opciones = {}) {
  const metodo = (opciones.method || 'GET').toUpperCase();
  const headers = { Accept: 'application/json' };

  if (opciones.body) {
    headers['Content-Type'] = 'application/json';
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      method: metodo,
      headers
    });
  } catch (error) {
    throw {
      status: 0,
      statusText: 'Sin conexión',
      metodo,
      ruta,
      mensaje: 'No se pudo conectar con json-server en http://localhost:3000'
    };
  }

  let datos = null;
  const tipo = respuesta.headers.get('content-type') || '';
  if (tipo.includes('application/json')) {
    datos = await respuesta.json();
  }

  if (!respuesta.ok) {
    throw {
      status: respuesta.status,
      statusText: respuesta.statusText || 'Error',
      metodo,
      ruta,
      mensaje:
        respuesta.status === 404
          ? `Recurso no encontrado en ${ruta}`
          : `Error al ejecutar ${metodo} ${ruta}`
    };
  }

  return {
    status: respuesta.status,
    statusText: respuesta.statusText || 'OK',
    metodo,
    ruta,
    datos
  };
}

export function obtenerAprendices() {
  return peticion('/aprendices');
}

export function crearAprendiz(aprendiz) {
  return peticion('/aprendices', {
    method: 'POST',
    body: JSON.stringify(aprendiz)
  });
}

export function actualizarEstadoAprendiz(id, estado) {
  return peticion(`/aprendices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado })
  });
}

export function eliminarAprendiz(id) {
  return peticion(`/aprendices/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

export function obtenerProgramas() {
  return peticion('/programas');
}

export function obtenerCursos() {
  return peticion('/cursos');
}

export function obtenerInstructores() {
  return peticion('/instructores');
}

export function obtenerMatriculas() {
  return peticion('/matriculas');
}

export function crearMatricula(matricula) {
  return peticion('/matriculas', {
    method: 'POST',
    body: JSON.stringify(matricula)
  });
}

export function obtenerCalificaciones() {
  return peticion('/calificaciones');
}

export function buscarRecursoPorId(coleccion, id) {
  return peticion(`/${encodeURIComponent(coleccion)}/${encodeURIComponent(id)}`);
}
