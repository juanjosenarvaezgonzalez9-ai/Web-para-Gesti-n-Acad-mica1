import {
  getAprendices,
  crearAprendiz,
  actualizarAprendiz,
  cambiarEstadoAprendiz,
  borrarAprendiz,
  getProgramas,
  getCursos,
  getInstructores,
  getMatriculas,
  crearMatricula,
  getCalificaciones,
  buscarPorId
} from './services/api.js';

import {
  mostrarMensaje,
  mostrarAprendices,
  mostrarProgramas,
  mostrarCursos,
  cargarSelectsMatricula,
  mostrarMatriculas,
  mostrarCalificaciones
} from './ui/render.js';

let aprendices = [];
let programas = [];
let cursos = [];
let instructores = [];
let matriculas = [];
let calificaciones = [];
let editandoAprendizId = null;
let filtroAprendices = '';

function filtrarAprendices() {
  const texto = filtroAprendices.trim().toLowerCase();
  if (!texto) return aprendices;

  return aprendices.filter((a) => {
    const campos = [
      a.documento,
      a.nombres,
      a.apellidos,
      `${a.nombres} ${a.apellidos}`,
      a.correo,
      a.telefono,
      a.ciudad,
      a.estado
    ];
    return campos.some((c) => String(c || '').toLowerCase().includes(texto));
  });
}

function salirModoEdicion() {
  editandoAprendizId = null;
  document.getElementById('titulo-form-aprendiz').textContent = 'Nuevo aprendiz';
  document.getElementById('btn-guardar-aprendiz').textContent = 'Guardar';
  document.getElementById('btn-cancelar-edicion').hidden = true;
}

function cargarAprendizEnFormulario(aprendiz) {
  editandoAprendizId = aprendiz.id;
  document.getElementById('documento').value = aprendiz.documento || '';
  document.getElementById('nombres').value = aprendiz.nombres || '';
  document.getElementById('apellidos').value = aprendiz.apellidos || '';
  document.getElementById('correo').value = aprendiz.correo || '';
  document.getElementById('telefono').value = aprendiz.telefono || '';
  document.getElementById('fechaNacimiento').value = aprendiz.fechaNacimiento || '';
  document.getElementById('ciudad').value = aprendiz.ciudad || '';
  document.getElementById('estado').value = aprendiz.estado || 'Activo';

  document.getElementById('titulo-form-aprendiz').textContent = `Editar aprendiz #${aprendiz.id}`;
  document.getElementById('btn-guardar-aprendiz').textContent = 'Actualizar';
  document.getElementById('btn-cancelar-edicion').hidden = false;
  document.getElementById('form-aprendiz').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function cambiarTab(nombre) {
  const botones = document.querySelectorAll('.nav-btn');
  for (const b of botones) {
    if (b.dataset.tab === nombre) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  }

  const paneles = document.querySelectorAll('.panel');
  for (const p of paneles) {
    p.hidden = p.id !== `tab-${nombre}`;
  }

  const estadoHttp = document.getElementById('estado-http');
  if (estadoHttp) {
    estadoHttp.hidden = true;
  }
}

function actualizarPantalla() {
  mostrarAprendices(filtrarAprendices(), aprendices.length);
  mostrarProgramas(programas);
  mostrarCursos(cursos, instructores);
  cargarSelectsMatricula(aprendices, cursos);
  mostrarMatriculas(matriculas, aprendices, cursos);
  mostrarCalificaciones(calificaciones, matriculas, aprendices, cursos);
}

async function cargarDatos() {
  try {
    const rAprendices = await getAprendices();
    const rProgramas = await getProgramas();
    const rCursos = await getCursos();
    const rInstructores = await getInstructores();
    const rMatriculas = await getMatriculas();
    const rNotas = await getCalificaciones();

    aprendices = rAprendices.data;
    programas = rProgramas.data;
    cursos = rCursos.data;
    instructores = rInstructores.data;
    matriculas = rMatriculas.data;
    calificaciones = rNotas.data;

    actualizarPantalla();
    mostrarMensaje(`${rAprendices.status} ${rAprendices.statusText}: Datos cargados.`);
  } catch (error) {
    const codigo = error.status ? `${error.status} ${error.statusText}` : 'Sin conexión';
    mostrarMensaje(`${codigo}: ${error.message}`, true);
  }
}

async function onGuardarAprendiz(e) {
  e.preventDefault();
  const form = e.target;

  const aprendiz = {
    documento: document.getElementById('documento').value.trim(),
    nombres: document.getElementById('nombres').value.trim(),
    apellidos: document.getElementById('apellidos').value.trim(),
    correo: document.getElementById('correo').value.trim(),
    telefono: document.getElementById('telefono').value.trim(),
    fechaNacimiento: document.getElementById('fechaNacimiento').value,
    ciudad: document.getElementById('ciudad').value.trim(),
    estado: document.getElementById('estado').value
  };

  try {
    const consulta = await getAprendices();
    const existe = consulta.data.some(
      (a) => String(a.documento) === aprendiz.documento && String(a.id) !== String(editandoAprendizId)
    );

    if (existe) {
      mostrarMensaje(`El documento ${aprendiz.documento} ya está registrado.`, true);
      return;
    }

    if (editandoAprendizId !== null) {
      const res = await actualizarAprendiz(editandoAprendizId, aprendiz);
      mostrarMensaje(`${res.status} ${res.statusText}: Aprendiz actualizado.`);
      salirModoEdicion();
      form.reset();
    } else {
      const res = await crearAprendiz(aprendiz);
      mostrarMensaje(`${res.status} ${res.statusText}: Aprendiz registrado.`);
      form.reset();
    }

    const lista = await getAprendices();
    aprendices = lista.data;
    actualizarPantalla();
  } catch (error) {
    const codigo = error.status ? `${error.status} ${error.statusText}` : 'Error';
    mostrarMensaje(`${codigo}: ${error.message}`, true);
  }
}

async function onClickAprendices(e) {
  const boton = e.target.closest('button');
  if (!boton) return;

  const accion = boton.dataset.accion;
  const id = boton.dataset.id;

  if (accion === 'editar') {
    const aprendiz = aprendices.find((a) => String(a.id) === String(id));
    if (aprendiz) {
      cargarAprendizEnFormulario(aprendiz);
    }
    return;
  }

  if (accion === 'estado') {
    const nuevoEstado = boton.dataset.estado === 'Activo' ? 'Inactivo' : 'Activo';
    try {
      const res = await cambiarEstadoAprendiz(id, nuevoEstado);
      mostrarMensaje(`${res.status} ${res.statusText}: Estado actualizado a ${nuevoEstado}.`);

      const lista = await getAprendices();
      aprendices = lista.data;
      actualizarPantalla();
    } catch (error) {
      mostrarMensaje(`${error.status || 'Error'}: ${error.message}`, true);
    }
  }

  if (accion === 'borrar') {
    const nombre = boton.dataset.nombre;
    if (!confirm(`¿Seguro que quieres eliminar a ${nombre}?`)) return;

    try {
      const res = await borrarAprendiz(id);
      mostrarMensaje(`${res.status} ${res.statusText}: Aprendiz eliminado.`);

      if (String(editandoAprendizId) === String(id)) {
        salirModoEdicion();
        document.getElementById('form-aprendiz').reset();
      }

      const lista = await getAprendices();
      aprendices = lista.data;
      actualizarPantalla();
    } catch (error) {
      mostrarMensaje(`${error.status || 'Error'}: ${error.message}`, true);
    }
  }
}

async function onGuardarMatricula(e) {
  e.preventDefault();

  const matricula = {
    aprendizId: document.getElementById('aprendizId').value,
    cursoId: document.getElementById('cursoId').value,
    fechaMatricula: document.getElementById('fechaMatricula').value,
    estado: document.getElementById('estadoMatricula').value
  };

  const aprendizSel = aprendices.find((a) => String(a.id) === String(matricula.aprendizId));
  if (aprendizSel && aprendizSel.estado !== 'Activo') {
    mostrarMensaje('No se puede matricular a un aprendiz en estado Inactivo.', true);
    return;
  }

  const yaMatriculado = matriculas.some(
    (m) =>
      String(m.aprendizId) === String(matricula.aprendizId) &&
      String(m.cursoId) === String(matricula.cursoId) &&
      m.estado === 'Matriculado'
  );
  if (yaMatriculado && matricula.estado === 'Matriculado') {
    mostrarMensaje('El aprendiz ya tiene una matrícula activa en este curso.', true);
    return;
  }

  try {
    const res = await crearMatricula(matricula);
    mostrarMensaje(`${res.status} ${res.statusText}: Matrícula guardada.`);

    const lista = await getMatriculas();
    matriculas = lista.data;
    actualizarPantalla();
  } catch (error) {
    mostrarMensaje(`${error.status || 'Error'}: ${error.message}`, true);
  }
}

async function onProbar404(e) {
  e.preventDefault();
  const recurso = document.getElementById('recurso').value;
  const id = document.getElementById('buscarId').value.trim();

  try {
    const res = await buscarPorId(recurso, id);
    mostrarMensaje(`${res.status} ${res.statusText}: Se encontró /${recurso}/${id}.`);
  } catch (error) {
    mostrarMensaje(`${error.status} ${error.statusText}: No existe /${recurso}/${id}.`, true);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const inputFecha = document.getElementById('fechaMatricula');
  inputFecha.value = new Date().toISOString().slice(0, 10);

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => cambiarTab(btn.dataset.tab));
  });

  const formAprendiz = document.getElementById('form-aprendiz');
  formAprendiz.addEventListener('submit', onGuardarAprendiz);
  formAprendiz.addEventListener('reset', salirModoEdicion);

  document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
    salirModoEdicion();
    formAprendiz.reset();
  });

  document.getElementById('buscar-aprendiz').addEventListener('input', (e) => {
    filtroAprendices = e.target.value;
    mostrarAprendices(filtrarAprendices(), aprendices.length);
  });

  document.getElementById('lista-aprendices').addEventListener('click', onClickAprendices);
  document.getElementById('form-matricula').addEventListener('submit', onGuardarMatricula);
  document.getElementById('form-404').addEventListener('submit', onProbar404);

  document.getElementById('btn-refrescar-aprendices').addEventListener('click', cargarDatos);
  document.getElementById('btn-refrescar-oferta').addEventListener('click', cargarDatos);
  document.getElementById('btn-refrescar-matriculas').addEventListener('click', cargarDatos);
  document.getElementById('btn-refrescar-notas').addEventListener('click', cargarDatos);

  cargarDatos();
});
