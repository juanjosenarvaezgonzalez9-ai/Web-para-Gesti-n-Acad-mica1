const API = 'http://localhost:3000';

async function consultar(ruta, opciones = {}) {
  const res = await fetch(API + ruta, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones
  });

  if (!res.ok) {
    const error = new Error(res.status === 404 ? 'Recurso no encontrado' : 'Error en la petición');
    error.status = res.status;
    error.statusText = res.statusText || 'Error';
    throw error;
  }

  const data = await res.json();
  return {
    status: res.status,
    statusText: res.statusText || 'OK',
    data
  };
}

export function getAprendices() {
  return consultar('/aprendices');
}

export function crearAprendiz(aprendiz) {
  return consultar('/aprendices', {
    method: 'POST',
    body: JSON.stringify(aprendiz)
  });
}

export function actualizarAprendiz(id, aprendiz) {
  return consultar(`/aprendices/${id}`, {
    method: 'PUT',
    body: JSON.stringify(aprendiz)
  });
}

export function cambiarEstadoAprendiz(id, estado) {
  return consultar(`/aprendices/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado })
  });
}

export function borrarAprendiz(id) {
  return consultar(`/aprendices/${id}`, {
    method: 'DELETE'
  });
}

export function getProgramas() {
  return consultar('/programas');
}

export function getCursos() {
  return consultar('/cursos');
}

export function getInstructores() {
  return consultar('/instructores');
}

export function getMatriculas() {
  return consultar('/matriculas');
}

export function crearMatricula(matricula) {
  return consultar('/matriculas', {
    method: 'POST',
    body: JSON.stringify(matricula)
  });
}

export function getCalificaciones() {
  return consultar('/calificaciones');
}

export function buscarPorId(coleccion, id) {
  return consultar(`/${coleccion}/${id}`);
}
