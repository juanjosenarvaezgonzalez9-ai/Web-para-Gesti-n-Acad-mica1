// Controlador principal: coordina eventos, validaciones, servicios HTTP y vista

import * as api from './services/api.js';
import * as ui from './ui/render.js';

let aprendices = [];
let programas = [];
let cursos = [];
let instructores = [];
let matriculas = [];
let calificaciones = [];

function cambiarSeccion(nombre) {
  document.querySelectorAll('.menu-btn').forEach((btn) => {
    btn.classList.toggle('activo', btn.dataset.seccion === nombre);
  });

  document.querySelectorAll('.seccion').forEach((sec) => {
    sec.hidden = sec.id !== `seccion-${nombre}`;
  });
}

function actualizarVistas() {
  ui.renderizarAprendices(aprendices);
  ui.renderizarProgramas(programas);
  ui.renderizarCursos(cursos, instructores);
  ui.renderizarSelectsMatricula(aprendices, cursos);
  ui.renderizarMatriculas(matriculas, aprendices, cursos);
  ui.renderizarCalificaciones(calificaciones, matriculas, aprendices, cursos);
}

async function cargarDatosIniciales() {
  try {
    const [resApr, resProg, resCur, resInst, resMat, resCal] = await Promise.all([
      api.obtenerAprendices(),
      api.obtenerProgramas(),
      api.obtenerCursos(),
      api.obtenerInstructores(),
      api.obtenerMatriculas(),
      api.obtenerCalificaciones()
    ]);

    aprendices = resApr.datos;
    programas = resProg.datos;
    cursos = resCur.datos;
    instructores = resInst.datos;
    matriculas = resMat.datos;
    calificaciones = resCal.datos;

    actualizarVistas();
    ui.mostrarMensajeHttp('ok', `${resApr.status} ${resApr.statusText} — Datos cargados correctamente desde json-server.`);
  } catch (error) {
    ui.mostrarMensajeHttp('error', `HTTP ${error.status || 0} ${error.statusText || ''} — ${error.mensaje}`);
  }
}

async function registrarAprendiz(evento) {
  evento.preventDefault();
  const form = evento.target;
  const datos = new FormData(form);

  const nuevoAprendiz = {
    documento: datos.get('documento').trim(),
    nombres: datos.get('nombres').trim(),
    apellidos: datos.get('apellidos').trim(),
    correo: datos.get('correo').trim(),
    telefono: datos.get('telefono').trim(),
    fechaNacimiento: datos.get('fechaNacimiento'),
    ciudad: datos.get('ciudad').trim(),
    estado: datos.get('estado')
  };

  try {
    // Verificar que el documento no exista antes de hacer POST
    const consulta = await api.obtenerAprendices();
    const yaExiste = consulta.datos.some((a) => String(a.documento) === nuevoAprendiz.documento);

    if (yaExiste) {
      ui.mostrarMensajeHttp('error', `El documento ${nuevoAprendiz.documento} ya está registrado. No se envió el POST.`);
      return;
    }

    const res = await api.crearAprendiz(nuevoAprendiz);
    ui.mostrarMensajeHttp('ok', `${res.status} ${res.statusText} — Aprendiz ${nuevoAprendiz.nombres} registrado correctamente.`);
    form.reset();

    const listaActualizada = await api.obtenerAprendices();
    aprendices = listaActualizada.datos;
    actualizarVistas();
  } catch (error) {
    ui.mostrarMensajeHttp('error', `HTTP ${error.status || 0} ${error.statusText || ''} — ${error.mensaje}`);
  }
}

async function manejarAccionesTabla(evento) {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;

  const { accion, id, estado, nombre } = boton.dataset;

  if (accion === 'estado') {
    const nuevoEstado = estado === 'Activo' ? 'Inactivo' : 'Activo';
    try {
      const res = await api.actualizarEstadoAprendiz(id, nuevoEstado);
      ui.mostrarMensajeHttp('ok', `${res.status} ${res.statusText} — Estado actualizado a ${nuevoEstado}.`);

      const listaActualizada = await api.obtenerAprendices();
      aprendices = listaActualizada.datos;
      actualizarVistas();
    } catch (error) {
      ui.mostrarMensajeHttp('error', `HTTP ${error.status || 0} ${error.statusText || ''} — ${error.mensaje}`);
    }
  }

  if (accion === 'eliminar') {
    const confirmado = window.confirm(`¿Seguro que deseas eliminar al aprendiz ${nombre}?`);
    if (!confirmado) return;

    try {
      const res = await api.eliminarAprendiz(id);
      ui.mostrarMensajeHttp('ok', `${res.status} ${res.statusText} — Aprendiz eliminado de db.json.`);

      const listaActualizada = await api.obtenerAprendices();
      aprendices = listaActualizada.datos;
      actualizarVistas();
    } catch (error) {
      ui.mostrarMensajeHttp('error', `HTTP ${error.status || 0} ${error.statusText || ''} — ${error.mensaje}`);
    }
  }
}

async function registrarMatricula(evento) {
  evento.preventDefault();
  const form = evento.target;
  const datos = new FormData(form);

  const nuevaMatricula = {
    aprendizId: datos.get('aprendizId'),
    cursoId: datos.get('cursoId'),
    fechaMatricula: datos.get('fechaMatricula'),
    estado: datos.get('estado')
  };

  try {
    const res = await api.crearMatricula(nuevaMatricula);
    ui.mostrarMensajeHttp('ok', `${res.status} ${res.statusText} — Matrícula registrada correctamente.`);

    const resMat = await api.obtenerMatriculas();
    matriculas = resMat.datos;
    actualizarVistas();
  } catch (error) {
    ui.mostrarMensajeHttp('error', `HTTP ${error.status || 0} ${error.statusText || ''} — ${error.mensaje}`);
  }
}

async function ejecutarPrueba404(evento) {
  evento.preventDefault();
  const datos = new FormData(evento.target);
  const coleccion = datos.get('coleccion');
  const id = datos.get('id').trim();

  try {
    const res = await api.buscarRecursoPorId(coleccion, id);
    ui.mostrarMensajeHttp('ok', `${res.status} ${res.statusText} — Se encontró el recurso ${res.ruta}.`);
    ui.mostrarResultado404(false, `HTTP ${res.status} ${res.statusText}: el recurso ${res.ruta} existe. Prueba con otro ID como 99999.`);
  } catch (error) {
    ui.mostrarMensajeHttp('error', `HTTP ${error.status} ${error.statusText} — ${error.mensaje}`);
    ui.mostrarResultado404(
      true,
      `Error controlado: HTTP ${error.status} ${error.statusText} al consultar GET ${error.ruta}. La aplicación sigue funcionando normalmente.`
    );
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Fecha actual por defecto en matrícula
  const inputFecha = document.getElementById('fechaMatricula');
  if (inputFecha) {
    inputFecha.value = new Date().toISOString().slice(0, 10);
  }

  document.querySelectorAll('.menu-btn').forEach((btn) => {
    btn.addEventListener('click', () => cambiarSeccion(btn.dataset.seccion));
  });

  document.getElementById('form-aprendiz').addEventListener('submit', registrarAprendiz);
  document.getElementById('tabla-aprendices').addEventListener('click', manejarAccionesTabla);
  document.getElementById('form-matricula').addEventListener('submit', registrarMatricula);
  document.getElementById('form-prueba-404').addEventListener('submit', ejecutarPrueba404);

  document.getElementById('btn-recargar-aprendices').addEventListener('click', cargarDatosIniciales);
  document.getElementById('btn-recargar-oferta').addEventListener('click', cargarDatosIniciales);
  document.getElementById('btn-recargar-matriculas').addEventListener('click', cargarDatosIniciales);
  document.getElementById('btn-recargar-notas').addEventListener('click', cargarDatosIniciales);

  cargarDatosIniciales();
});
