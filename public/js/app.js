import * as api from './services/api.js';
import * as ui from './ui/render.js';

let aprendices = [];
let programas = [];
let cursos = [];
let instructores = [];
let matriculas = [];
let calificaciones = [];

function activarTab(nombre) {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === nombre);
  });

  document.querySelectorAll('.panel').forEach((panel) => {
    panel.hidden = panel.id !== `tab-${nombre}`;
  });
}

function refrescarTablas() {
  ui.pintarAprendices(aprendices);
  ui.pintarProgramas(programas);
  ui.pintarCursos(cursos, instructores);
  ui.llenarSelects(aprendices, cursos);
  ui.pintarMatriculas(matriculas, aprendices, cursos);
  ui.pintarNotas(calificaciones, matriculas, aprendices, cursos);
}

async function cargarTodo() {
  try {
    const rApr = await api.getAprendices();
    const rProg = await api.getProgramas();
    const rCur = await api.getCursos();
    const rInst = await api.getInstructores();
    const rMat = await api.getMatriculas();
    const rCal = await api.getCalificaciones();

    aprendices = rApr.data;
    programas = rProg.data;
    cursos = rCur.data;
    instructores = rInst.data;
    matriculas = rMat.data;
    calificaciones = rCal.data;

    refrescarTablas();
    ui.mostrarEstado('ok', `${rApr.status} ${rApr.statusText}: Datos cargados desde el servidor.`);
  } catch (err) {
    ui.mostrarEstado('error', `${err.status || 0} ${err.statusText || ''}: ${err.mensaje}`);
  }
}

async function guardarAprendiz(e) {
  e.preventDefault();
  const form = e.target;
  const fd = new FormData(form);

  const nuevo = {
    documento: fd.get('documento').trim(),
    nombres: fd.get('nombres').trim(),
    apellidos: fd.get('apellidos').trim(),
    correo: fd.get('correo').trim(),
    telefono: fd.get('telefono').trim(),
    fechaNacimiento: fd.get('fechaNacimiento'),
    ciudad: fd.get('ciudad').trim(),
    estado: fd.get('estado')
  };

  try {
    const actuales = await api.getAprendices();
    const repetido = actuales.data.some((a) => String(a.documento) === nuevo.documento);

    if (repetido) {
      ui.mostrarEstado('error', `El documento ${nuevo.documento} ya existe.`);
      return;
    }

    const res = await api.postAprendiz(nuevo);
    ui.mostrarEstado('ok', `${res.status} ${res.statusText}: Aprendiz guardado.`);
    form.reset();

    const lista = await api.getAprendices();
    aprendices = lista.data;
    refrescarTablas();
  } catch (err) {
    ui.mostrarEstado('error', `${err.status || 0} ${err.statusText || ''}: ${err.mensaje}`);
  }
}

async function clickTablaAprendices(e) {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;

  const { accion, id, estado, nombre } = btn.dataset;

  if (accion === 'estado') {
    const siguiente = estado === 'Activo' ? 'Inactivo' : 'Activo';
    try {
      const res = await api.patchEstadoAprendiz(id, siguiente);
      ui.mostrarEstado('ok', `${res.status} ${res.statusText}: Estado cambiado a ${siguiente}.`);
      const lista = await api.getAprendices();
      aprendices = lista.data;
      refrescarTablas();
    } catch (err) {
      ui.mostrarEstado('error', `${err.status || 0} ${err.statusText || ''}: ${err.mensaje}`);
    }
  }

  if (accion === 'borrar') {
    if (!confirm(`¿Eliminar a ${nombre}?`)) return;
    try {
      const res = await api.deleteAprendiz(id);
      ui.mostrarEstado('ok', `${res.status} ${res.statusText}: Aprendiz eliminado.`);
      const lista = await api.getAprendices();
      aprendices = lista.data;
      refrescarTablas();
    } catch (err) {
      ui.mostrarEstado('error', `${err.status || 0} ${err.statusText || ''}: ${err.mensaje}`);
    }
  }
}

async function guardarMatricula(e) {
  e.preventDefault();
  const fd = new FormData(e.target);

  const matricula = {
    aprendizId: fd.get('aprendizId'),
    cursoId: fd.get('cursoId'),
    fechaMatricula: fd.get('fechaMatricula'),
    estado: fd.get('estado')
  };

  try {
    const res = await api.postMatricula(matricula);
    ui.mostrarEstado('ok', `${res.status} ${res.statusText}: Matrícula registrada.`);
    const lista = await api.getMatriculas();
    matriculas = lista.data;
    refrescarTablas();
  } catch (err) {
    ui.mostrarEstado('error', `${err.status || 0} ${err.statusText || ''}: ${err.mensaje}`);
  }
}

async function probar404(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const recurso = fd.get('recurso');
  const id = fd.get('buscarId').trim();

  try {
    const res = await api.getPorId(recurso, id);
    ui.mostrarEstado('ok', `${res.status} ${res.statusText}: Registro encontrado en /${recurso}/${id}.`);
  } catch (err) {
    ui.mostrarEstado('error', `${err.status} ${err.statusText}: ${err.mensaje}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const fecha = document.getElementById('fechaMatricula');
  if (fecha) {
    fecha.value = new Date().toISOString().slice(0, 10);
  }

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => activarTab(btn.dataset.tab));
  });

  document.getElementById('form-aprendiz').addEventListener('submit', guardarAprendiz);
  document.getElementById('lista-aprendices').addEventListener('click', clickTablaAprendices);
  document.getElementById('form-matricula').addEventListener('submit', guardarMatricula);
  document.getElementById('form-404').addEventListener('submit', probar404);

  document.getElementById('btn-refrescar-aprendices').addEventListener('click', cargarTodo);
  document.getElementById('btn-refrescar-oferta').addEventListener('click', cargarTodo);
  document.getElementById('btn-refrescar-matriculas').addEventListener('click', cargarTodo);
  document.getElementById('btn-refrescar-notas').addEventListener('click', cargarTodo);

  cargarTodo();
});
