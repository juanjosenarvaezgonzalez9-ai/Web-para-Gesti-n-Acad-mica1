// Módulo encargado únicamente de renderizar datos y mensajes en el DOM

function limpiarTexto(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function mostrarMensajeHttp(tipo, texto) {
  const alerta = document.getElementById('alerta-http');
  alerta.hidden = false;
  alerta.className = `alerta alerta-${tipo}`;
  alerta.textContent = texto;
}

export function renderizarAprendices(aprendices) {
  const tbody = document.getElementById('tabla-aprendices');

  if (aprendices.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay aprendices registrados.</td></tr>';
    return;
  }

  tbody.innerHTML = aprendices
    .map((a) => {
      const nombreCompleto = `${a.nombres} ${a.apellidos}`;
      const esActivo = a.estado === 'Activo';
      return `
        <tr>
          <td>${limpiarTexto(a.documento)}</td>
          <td>${limpiarTexto(nombreCompleto)}</td>
          <td>${limpiarTexto(a.ciudad)}</td>
          <td>
            <span class="estado ${esActivo ? 'estado-activo' : 'estado-inactivo'}">
              ${limpiarTexto(a.estado)}
            </span>
          </td>
          <td>
            <button
              type="button"
              class="btn btn-secundario btn-tabla"
              data-accion="estado"
              data-id="${limpiarTexto(a.id)}"
              data-estado="${limpiarTexto(a.estado)}"
            >
              ${esActivo ? 'Inactivar' : 'Activar'}
            </button>
            <button
              type="button"
              class="btn btn-peligro btn-tabla"
              data-accion="eliminar"
              data-id="${limpiarTexto(a.id)}"
              data-nombre="${limpiarTexto(nombreCompleto)}"
            >
              Eliminar
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

export function renderizarProgramas(programas) {
  const tbody = document.getElementById('tabla-programas');

  if (programas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay programas disponibles.</td></tr>';
    return;
  }

  tbody.innerHTML = programas
    .map(
      (p) => `
        <tr>
          <td>${limpiarTexto(p.codigo)}</td>
          <td>${limpiarTexto(p.nombre)}</td>
          <td>${limpiarTexto(p.nivel)}</td>
          <td>${limpiarTexto(p.duracion)} meses</td>
          <td>
            <span class="estado ${p.estado ? 'estado-activo' : 'estado-inactivo'}">
              ${p.estado ? 'Activo' : 'Inactivo'}
            </span>
          </td>
        </tr>
      `
    )
    .join('');
}

export function renderizarCursos(cursos, instructores) {
  const tbody = document.getElementById('tabla-cursos');

  if (cursos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay cursos disponibles.</td></tr>';
    return;
  }

  tbody.innerHTML = cursos
    .map((c) => {
      const instructor = instructores.find((i) => String(i.id) === String(c.instructorId));
      const nombreInstructor = instructor ? `${instructor.nombres} ${instructor.apellidos}` : 'Sin asignar';

      return `
        <tr>
          <td>${limpiarTexto(c.nombre)}</td>
          <td>${limpiarTexto(c.descripcion)}</td>
          <td>${limpiarTexto(c.horas)} horas</td>
          <td>${limpiarTexto(nombreInstructor)}</td>
          <td><span class="estado estado-activo">${limpiarTexto(c.estado)}</span></td>
        </tr>
      `;
    })
    .join('');
}

export function renderizarSelectsMatricula(aprendices, cursos) {
  const selectAprendiz = document.getElementById('select-aprendiz');
  const selectCurso = document.getElementById('select-curso');

  selectAprendiz.innerHTML =
    '<option value="">Seleccione un aprendiz...</option>' +
    aprendices
      .map(
        (a) =>
          `<option value="${limpiarTexto(a.id)}">${limpiarTexto(a.documento)} - ${limpiarTexto(a.nombres)} ${limpiarTexto(a.apellidos)}</option>`
      )
      .join('');

  selectCurso.innerHTML =
    '<option value="">Seleccione un curso...</option>' +
    cursos
      .map(
        (c) =>
          `<option value="${limpiarTexto(c.id)}">${limpiarTexto(c.nombre)} (${limpiarTexto(c.horas)} h)</option>`
      )
      .join('');
}

export function renderizarMatriculas(matriculas, aprendices, cursos) {
  const tbody = document.getElementById('tabla-matriculas');

  if (matriculas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay matrículas registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = matriculas
    .map((m) => {
      const aprendiz = aprendices.find((a) => String(a.id) === String(m.aprendizId));
      const curso = cursos.find((c) => String(c.id) === String(m.cursoId));

      return `
        <tr>
          <td>${limpiarTexto(m.id)}</td>
          <td>${limpiarTexto(aprendiz ? `${aprendiz.nombres} ${aprendiz.apellidos}` : `ID ${m.aprendizId}`)}</td>
          <td>${limpiarTexto(curso ? curso.nombre : `ID ${m.cursoId}`)}</td>
          <td>${limpiarTexto(m.fechaMatricula)}</td>
          <td>
            <span class="estado ${m.estado === 'Matriculado' ? 'estado-activo' : 'estado-inactivo'}">
              ${limpiarTexto(m.estado)}
            </span>
          </td>
        </tr>
      `;
    })
    .join('');
}

export function renderizarCalificaciones(calificaciones, matriculas, aprendices, cursos) {
  const tbody = document.getElementById('tabla-calificaciones');

  if (calificaciones.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No hay calificaciones registradas.</td></tr>';
    return;
  }

  tbody.innerHTML = calificaciones
    .map((cal) => {
      const nota = Number(cal.nota);
      const esBaja = nota < 3.0;
      const matricula = matriculas.find((m) => String(m.id) === String(cal.matriculaId));
      const aprendiz = matricula ? aprendices.find((a) => String(a.id) === String(matricula.aprendizId)) : null;
      const curso = matricula ? cursos.find((c) => String(c.id) === String(matricula.cursoId)) : null;

      return `
        <tr class="${esBaja ? 'fila-nota-baja' : ''}">
          <td>#${limpiarTexto(cal.matriculaId)}</td>
          <td>${limpiarTexto(aprendiz ? `${aprendiz.nombres} ${aprendiz.apellidos}` : 'No encontrado')}</td>
          <td>${limpiarTexto(curso ? curso.nombre : 'No encontrado')}</td>
          <td class="${esBaja ? 'nota-baja' : 'nota-aprobada'}">${nota.toFixed(1)}</td>
          <td>${limpiarTexto(cal.observacion)}</td>
          <td>${limpiarTexto(cal.fecha)}</td>
        </tr>
      `;
    })
    .join('');
}

export function mostrarResultado404(esError, texto) {
  const caja = document.getElementById('resultado-404');
  caja.hidden = false;
  caja.className = `alerta ${esError ? 'alerta-error' : 'alerta-ok'}`;
  caja.textContent = texto;
}
