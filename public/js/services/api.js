/**
 * Capa de Comunicación con el Servidor (Servicios HTTP)
 * Responsabilidad única: encapsular todas las peticiones fetch hacia json-server,
 * normalizar respuestas, medir latencia y capturar códigos de estado HTTP.
 */

export const API_BASE_URL = 'http://localhost:3000';

const HTTP_STATUS_LABELS = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error'
};

/**
 * Error estructurado para fallos HTTP o de red.
 */
export class ApiError extends Error {
  constructor({ message, status, statusText, method, endpoint, durationMs }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.method = method;
    this.endpoint = endpoint;
    this.durationMs = durationMs;
    this.timestamp = new Date().toLocaleTimeString('es-CO', { hour12: false });
  }
}

/**
 * Función genérica para ejecutar peticiones HTTP con fetch.
 * @param {string} endpoint Ruta relativa del recurso (ej. "/aprendices")
 * @param {RequestInit} options Opciones de fetch
 * @returns {Promise<{ok: boolean, status: number, statusText: string, method: string, endpoint: string, data: any, durationMs: number, timestamp: string}>}
 */
async function httpRequest(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const url = `${API_BASE_URL}${endpoint}`;
  const startTime = performance.now();

  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      method,
      headers
    });
  } catch (networkError) {
    const durationMs = Math.round(performance.now() - startTime);
    throw new ApiError({
      message: 'No se pudo conectar con el servidor json-server en http://localhost:3000. Verifica que esté ejecutándose.',
      status: 0,
      statusText: 'Network Error',
      method,
      endpoint,
      durationMs
    });
  }

  const durationMs = Math.round(performance.now() - startTime);
  const statusText = response.statusText || HTTP_STATUS_LABELS[response.status] || 'Unknown';
  const timestamp = new Date().toLocaleTimeString('es-CO', { hour12: false });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const friendlyMessage =
      response.status === 404
        ? `Recurso no encontrado en ${endpoint} (HTTP 404 Not Found).`
        : `La petición ${method} ${endpoint} falló con código ${response.status} ${statusText}.`;

    throw new ApiError({
      message: friendlyMessage,
      status: response.status,
      statusText,
      method,
      endpoint,
      durationMs
    });
  }

  return {
    ok: true,
    status: response.status,
    statusText,
    method,
    endpoint,
    data,
    durationMs,
    timestamp
  };
}

/* ============================
 *  Servicios de Aprendices
 * ============================ */

export function getAprendices() {
  return httpRequest('/aprendices', { method: 'GET' });
}

export function getAprendizByDocumento(documento) {
  const query = encodeURIComponent(documento.trim());
  return httpRequest(`/aprendices?documento=${query}`, { method: 'GET' });
}

export function createAprendiz(aprendiz) {
  return httpRequest('/aprendices', {
    method: 'POST',
    body: JSON.stringify(aprendiz)
  });
}

export function updateAprendizEstado(id, nuevoEstado) {
  return httpRequest(`/aprendices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado: nuevoEstado })
  });
}

export function deleteAprendiz(id) {
  return httpRequest(`/aprendices/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
}

/* ============================
 *  Servicios de Oferta Académica
 * ============================ */

export function getProgramas() {
  return httpRequest('/programas', { method: 'GET' });
}

export function getCursos() {
  return httpRequest('/cursos', { method: 'GET' });
}

export function getInstructores() {
  return httpRequest('/instructores', { method: 'GET' });
}

/* ============================
 *  Servicios de Matrículas
 * ============================ */

export function getMatriculas() {
  return httpRequest('/matriculas', { method: 'GET' });
}

export function createMatricula(matricula) {
  return httpRequest('/matriculas', {
    method: 'POST',
    body: JSON.stringify(matricula)
  });
}

/* ============================
 *  Servicios de Calificaciones
 * ============================ */

export function getCalificaciones() {
  return httpRequest('/calificaciones', { method: 'GET' });
}

/* ============================
 *  Prueba controlada de Error 404
 * ============================ */

export function consultarRecursoPorId(coleccion, id) {
  return httpRequest(`/${encodeURIComponent(coleccion)}/${encodeURIComponent(id)}`, {
    method: 'GET'
  });
}
