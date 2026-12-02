const URL_BASE = 'http://localhost:3000';

async function hacerPeticion(endpoint, metodo = 'GET', cuerpo = null) {
  const config = {
    method: metodo,
    headers: { Accept: 'application/json' }
  };

  if (cuerpo) {
    config.headers['Content-Type'] = 'application/json';
    config.body = JSON.stringify(cuerpo);
  }

  let res;
  try {
    res = await fetch(URL_BASE + endpoint, config);
  } catch (err) {
    throw {
      status: 0,
      statusText: 'Error de red',
      mensaje: 'No hay conexión con json-server en el puerto 3000'
    };
  }

  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await res.json();
  }

  if (!res.ok) {
    throw {
      status: res.status,
      statusText: res.statusText || 'Error',
      endpoint,
      mensaje: res.status === 404 ? `No se encontró el recurso ${endpoint}` : `Error en ${metodo} ${endpoint}`
    };
  }

  return {
    status: res.status,
    statusText: res.statusText || 'OK',
    data
  };
}

export function getAprendices() {
  return hacerPeticion('/aprendices');
}

export function postAprendiz(aprendiz) {
  return hacerPeticion('/aprendices', 'POST', aprendiz);
}

export function patchEstadoAprendiz(id, estado) {
  return hacerPeticion(`/aprendices/${id}`, 'PATCH', { estado });
}

export function deleteAprendiz(id) {
  return hacerPeticion(`/aprendices/${id}`, 'DELETE');
}

export function getProgramas() {
  return hacerPeticion('/programas');
}

export function getCursos() {
  return hacerPeticion('/cursos');
}

export function getInstructores() {
  return hacerPeticion('/instructores');
}

export function getMatriculas() {
  return hacerPeticion('/matriculas');
}

export function postMatricula(matricula) {
  return hacerPeticion('/matriculas', 'POST', matricula);
}

export function getCalificaciones() {
  return hacerPeticion('/calificaciones');
}

export function getPorId(coleccion, id) {
  return hacerPeticion(`/${coleccion}/${id}`);
}
