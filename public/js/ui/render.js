export function mostrarEstado(tipo, texto) {
  const box = document.getElementById('estado-http');
  box.hidden = false;
  box.className = `mensaje ${tipo === 'error' ? 'mensaje-error' : 'mensaje-ok'}`;
  box.textContent = texto;
}

export function pintarAprendices(lista) {
  const tbody = document.getElementById('lista-aprendices');
  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay registros.</td></tr>';
    return;
  }

  lista.forEach((item) => {
    const tr = document.createElement('tr');
    const activo = item.estado === 'Activo';
    const nombre = `${item.nombres} ${item.apellidos}`;

    tr.innerHTML = `
      <td></td>
      <td></td>
      <td></td>
      <td><span class="${activo ? 'tag-activo' : 'tag-inactivo'}"></span></td>
      <td>
        <button type="button" class="btn-gris btn-sm" data-accion="estado" data-id="${item.id}" data-estado="${item.estado}">
          ${activo ? 'Inactivar' : 'Activar'}
        </button>
        <button type="button" class="btn-rojo btn-sm" data-accion="borrar" data-id="${item.id}" data-nombre="${nombre}">
          Eliminar
        </button>
      </td>
    `;

    tr.children[0].textContent = item.documento;
    tr.children[1].textContent = nombre;
    tr.children[2].textContent = item.ciudad;
    tr.children[3].firstElementChild.textContent = item.estado;
    tbody.appendChild(tr);
  });
}

export function pintarProgramas(lista) {
  const tbody = document.getElementById('lista-programas');
  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay programas.</td></tr>';
    return;
  }

  lista.forEach((p) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td></td>
      <td></td>
      <td></td>
      <td></td>
      <td><span class="${p.estado ? 'tag-activo' : 'tag-inactivo'}"></span></td>
    `;
    tr.children[0].textContent = p.codigo;
    tr.children[1].textContent = p.nombre;
    tr.children[2].textContent = p.nivel;
    tr.children[3].textContent = `${p.duracion} meses`;
    tr.children[4].firstElementChild.textContent = p.estado ? 'Activo' : 'Inactivo';
    tbody.appendChild(tr);
  });
}

export function pintarCursos(cursos, instructores) {
  const tbody = document.getElementById('lista-cursos');
  tbody.innerHTML = '';

  if (cursos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay cursos.</td></tr>';
    return;
  }

  cursos.forEach((c) => {
    const inst = instructores.find((i) => String(i.id) === String(c.instructorId));
    const tr = document.createElement('tr');
    tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td>';
    tr.children[0].textContent = c.nombre;
    tr.children[1].textContent = c.descripcion;
    tr.children[2].textContent = `${c.horas} horas`;
    tr.children[3].textContent = inst ? `${inst.nombres} ${inst.apellidos}` : 'Sin asignar';
    tr.children[4].textContent = c.estado;
    tbody.appendChild(tr);
  });
}

export function llenarSelects(aprendices, cursos) {
  const selAprendiz = document.getElementById('aprendizId');
  const selCurso = document.getElementById('cursoId');

  selAprendiz.innerHTML = '<option value="">Seleccione...</option>';
  aprendices.forEach((a) => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = `${a.documento} - ${a.nombres} ${a.apellidos}`;
    selAprendiz.appendChild(opt);
  });

  selCurso.innerHTML = '<option value="">Seleccione...</option>';
  cursos.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.nombre} (${c.horas} h)`;
    selCurso.appendChild(opt);
  });
}

export function pintarMatriculas(matriculas, aprendices, cursos) {
  const tbody = document.getElementById('lista-matriculas');
  tbody.innerHTML = '';

  if (matriculas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No hay matrículas.</td></tr>';
    return;
  }

  matriculas.forEach((m) => {
    const apr = aprendices.find((a) => String(a.id) === String(m.aprendizId));
    const cur = cursos.find((c) => String(c.id) === String(m.cursoId));
    const tr = document.createElement('tr');
    tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td>';
    tr.children[0].textContent = m.id;
    tr.children[1].textContent = apr ? `${apr.nombres} ${apr.apellidos}` : `ID ${m.aprendizId}`;
    tr.children[2].textContent = cur ? cur.nombre : `ID ${m.cursoId}`;
    tr.children[3].textContent = m.fechaMatricula;
    tr.children[4].textContent = m.estado;
    tbody.appendChild(tr);
  });
}

export function pintarNotas(notas, matriculas, aprendices, cursos) {
  const tbody = document.getElementById('lista-notas');
  tbody.innerHTML = '';

  if (notas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No hay calificaciones.</td></tr>';
    return;
  }

  notas.forEach((n) => {
    const valor = Number(n.nota);
    const baja = valor < 3.0;
    const mat = matriculas.find((m) => String(m.id) === String(n.matriculaId));
    const apr = mat ? aprendices.find((a) => String(a.id) === String(mat.aprendizId)) : null;
    const cur = mat ? cursos.find((c) => String(c.id) === String(mat.cursoId)) : null;

    const tr = document.createElement('tr');
    if (baja) {
      tr.className = 'fila-baja';
    }

    tr.innerHTML = `<td></td><td></td><td></td><td class="${baja ? 'texto-baja' : ''}"></td><td></td><td></td>`;
    tr.children[0].textContent = `#${n.matriculaId}`;
    tr.children[1].textContent = apr ? `${apr.nombres} ${apr.apellidos}` : 'No asociado';
    tr.children[2].textContent = cur ? cur.nombre : 'No asociado';
    tr.children[3].textContent = valor.toFixed(1);
    tr.children[4].textContent = n.observacion;
    tr.children[5].textContent = n.fecha;
    tbody.appendChild(tr);
  });
}
