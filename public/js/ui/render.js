export function mostrarMensaje(texto, esError = false) {
  const div = document.getElementById('estado-http');
  div.hidden = false;
  div.className = esError ? 'mensaje mensaje-error' : 'mensaje mensaje-ok';
  div.textContent = texto;
}

export function mostrarAprendices(aprendices) {
  const tbody = document.getElementById('lista-aprendices');

  if (aprendices.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay aprendices registrados.</td></tr>';
    return;
  }

  let html = '';
  for (const a of aprendices) {
    const activo = a.estado === 'Activo';
    const nombre = `${a.nombres} ${a.apellidos}`;

    html += `
      <tr>
        <td>${a.documento}</td>
        <td>${nombre}</td>
        <td>${a.ciudad}</td>
        <td><span class="${activo ? 'tag-activo' : 'tag-inactivo'}">${a.estado}</span></td>
        <td>
          <button type="button" class="btn-gris btn-sm" data-accion="estado" data-id="${a.id}" data-estado="${a.estado}">
            ${activo ? 'Inactivar' : 'Activar'}
          </button>
          <button type="button" class="btn-rojo btn-sm" data-accion="borrar" data-id="${a.id}" data-nombre="${nombre}">
            Eliminar
          </button>
        </td>
      </tr>
    `;
  }
  tbody.innerHTML = html;
}

export function mostrarProgramas(programas) {
  const tbody = document.getElementById('lista-programas');
  let html = '';

  for (const p of programas) {
    html += `
      <tr>
        <td>${p.codigo}</td>
        <td>${p.nombre}</td>
        <td>${p.nivel}</td>
        <td>${p.duracion} meses</td>
        <td><span class="${p.estado ? 'tag-activo' : 'tag-inactivo'}">${p.estado ? 'Activo' : 'Inactivo'}</span></td>
      </tr>
    `;
  }
  tbody.innerHTML = html || '<tr><td colspan="5">No hay programas.</td></tr>';
}

export function mostrarCursos(cursos, instructores) {
  const tbody = document.getElementById('lista-cursos');
  let html = '';

  for (const c of cursos) {
    const inst = instructores.find((i) => String(i.id) === String(c.instructorId));
    const nombreInst = inst ? `${inst.nombres} ${inst.apellidos}` : 'Sin asignar';

    html += `
      <tr>
        <td>${c.nombre}</td>
        <td>${c.descripcion}</td>
        <td>${c.horas} horas</td>
        <td>${nombreInst}</td>
        <td>${c.estado}</td>
      </tr>
    `;
  }
  tbody.innerHTML = html || '<tr><td colspan="5">No hay cursos.</td></tr>';
}

export function cargarSelectsMatricula(aprendices, cursos) {
  const selectAprendiz = document.getElementById('aprendizId');
  const selectCurso = document.getElementById('cursoId');

  let opcionesAprendiz = '<option value="">Seleccione un aprendiz</option>';
  for (const a of aprendices) {
    opcionesAprendiz += `<option value="${a.id}">${a.documento} - ${a.nombres} ${a.apellidos}</option>`;
  }
  selectAprendiz.innerHTML = opcionesAprendiz;

  let opcionesCurso = '<option value="">Seleccione un curso</option>';
  for (const c of cursos) {
    opcionesCurso += `<option value="${c.id}">${c.nombre} (${c.horas} h)</option>`;
  }
  selectCurso.innerHTML = opcionesCurso;
}

export function mostrarMatriculas(matriculas, aprendices, cursos) {
  const tbody = document.getElementById('lista-matriculas');
  let html = '';

  for (const m of matriculas) {
    const apr = aprendices.find((a) => String(a.id) === String(m.aprendizId));
    const cur = cursos.find((c) => String(c.id) === String(m.cursoId));

    html += `
      <tr>
        <td>${m.id}</td>
        <td>${apr ? `${apr.nombres} ${apr.apellidos}` : m.aprendizId}</td>
        <td>${cur ? cur.nombre : m.cursoId}</td>
        <td>${m.fechaMatricula}</td>
        <td>${m.estado}</td>
      </tr>
    `;
  }
  tbody.innerHTML = html || '<tr><td colspan="5">No hay matrículas.</td></tr>';
}

export function mostrarCalificaciones(notas, matriculas, aprendices, cursos) {
  const tbody = document.getElementById('lista-notas');
  let html = '';

  for (const n of notas) {
    const valor = Number(n.nota);
    const baja = valor < 3.0;
    const mat = matriculas.find((m) => String(m.id) === String(n.matriculaId));
    const apr = mat ? aprendices.find((a) => String(a.id) === String(mat.aprendizId)) : null;
    const cur = mat ? cursos.find((c) => String(c.id) === String(mat.cursoId)) : null;

    html += `
      <tr class="${baja ? 'fila-baja' : ''}">
        <td>#${n.matriculaId}</td>
        <td>${apr ? `${apr.nombres} ${apr.apellidos}` : 'Sin datos'}</td>
        <td>${cur ? cur.nombre : 'Sin datos'}</td>
        <td class="${baja ? 'texto-baja' : ''}">${valor.toFixed(1)}</td>
        <td>${n.observacion}</td>
        <td>${n.fecha}</td>
      </tr>
    `;
  }
  tbody.innerHTML = html || '<tr><td colspan="6">No hay calificaciones.</td></tr>';
}
