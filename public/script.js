// --- Datos iniciales ---
const CLUBES = {
  "Fútbol": {
    descripcion: "Entrenamiento los lunes y miércoles.",
    subclubes: ["Equipo A", "Equipo B", "Entrenamiento de porteros"]
  },
  "Voleibol": {
    descripcion: "Prácticas martes y jueves.",
    subclubes: ["Voleibol femenino", "Voleibol masculino"]
  },
  "Básquetbol": {
    descripcion: "Encuentros deportivos los viernes.",
    subclubes: ["Equipo universitario", "Recreativo"]
  },
  "Excursionismo": {
    descripcion: "Salidas al campo cada mes.",
    subclubes: ["Montañismo", "Senderismo", "Camping"]
  },
  "Carrera de orientación": {
    descripcion: "Actividades en campo abierto.",
    subclubes: ["Orientación técnica", "Orientación recreativa"]
  },
  "Idiomas": {
    descripcion: "Clases de inglés y francés.",
    subclubes: ["Inglés", "Francés", "Conversación"]
  },
  "Teatro": {
    descripcion: "Obras escolares.",
    subclubes: ["Actuación", "Dirección", "Escenografía"]
  },
  "Robótica": {
    descripcion: "Proyectos con Arduino.",
    subclubes: ["Competición", "Investigación", "Talleres"]
  },
  "Voluntariado/Emprendimiento e innovación": {
    descripcion: "Actividades sociales.",
    subclubes: ["Voluntariado", "Emprendimiento", "Innovación"]
  }
};

// --- Estado ---
let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
let userSession = JSON.parse(sessionStorage.getItem('userSession')) || null;
let inscritos = JSON.parse(localStorage.getItem('inscritos')) || {};
let inscritosSubclub = JSON.parse(localStorage.getItem('inscritosSubclub')) || {};
let actividades = JSON.parse(localStorage.getItem('actividades')) || {};
let actividadesSubclub = JSON.parse(localStorage.getItem('actividadesSubclub')) || {};

const saludoUsuario = document.getElementById('saludoUsuario');
const btnLoginMostrar = document.getElementById('btnLoginMostrar');
const btnLogout = document.getElementById('btnLogout');
const btnAdminPanel = document.getElementById('btnAdminPanel');

const loginSection = document.getElementById('loginSection');
const inputNombre = document.getElementById('inputNombre');
const selectRol = document.getElementById('selectRol');
const btnLogin = document.getElementById('btnLogin');
const btnCerrarLogin = document.getElementById('btnCerrarLogin');

const listaClubes = document.getElementById('listaClubes');

const detalleClub = document.getElementById('detalleClub');
const tituloClub = document.getElementById('tituloClub');
const descripcionClub = document.getElementById('descripcionClub');
const listaSubclubes = document.getElementById('listaSubclubes');

const btnInscribirse = document.getElementById('btnInscribirse');
const btnRetirarse = document.getElementById('btnRetirarse');

const actividadesLista = document.getElementById('actividadesLista');
const btnAgregarActividad = document.getElementById('btnAgregarActividad');

const formAgregarActividad = document.getElementById('formAgregarActividad');
const inputActividad = document.getElementById('inputActividad');
const inputFechaActividad = document.getElementById('inputFechaActividad');
const btnGuardarActividad = document.getElementById('btnGuardarActividad');
const btnCancelarActividad = document.getElementById('btnCancelarActividad');

const adminUsuarios = document.getElementById('adminUsuarios');
const tablaUsuarios = document.getElementById('tablaUsuarios');
const btnCerrarAdmin = document.getElementById('btnCerrarAdmin');

const btnCerrarDetalle = document.getElementById('btnCerrarDetalle');

let clubActual = null;
let subclubActual = null;

// Guardar
function guardarUsuarios() {
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}
function guardarInscritos() {
  localStorage.setItem('inscritos', JSON.stringify(inscritos));
}
function guardarInscritosSubclub() {
  localStorage.setItem('inscritosSubclub', JSON.stringify(inscritosSubclub));
}
function guardarActividades() {
  localStorage.setItem('actividades', JSON.stringify(actividades));
}
function guardarActividadesSubclub() {
  localStorage.setItem('actividadesSubclub', JSON.stringify(actividadesSubclub));
}
function guardarSession() {
  sessionStorage.setItem('userSession', JSON.stringify(userSession));
}

// UI
function actualizarUI() {
  if (userSession) {
    saludoUsuario.textContent = `Hola, ${userSession.nombre} (${userSession.rol})`;
    btnLoginMostrar.style.display = 'none';
    btnLogout.style.display = 'inline-block';
    btnAdminPanel.style.display = userSession.rol === 'admin' ? 'inline-block' : 'none';
  } else {
    saludoUsuario.textContent = 'No has iniciado sesión.';
    btnLoginMostrar.style.display = 'inline-block';
    btnLogout.style.display = 'none';
    btnAdminPanel.style.display = 'none';
  }
}

// Clubes
function mostrarClubes() {
  listaClubes.innerHTML = '';

  for (const club in CLUBES) {
    const card = document.createElement('div');
    card.className = 'cardClub';
    card.textContent = club;
    card.onclick = () => abrirDetalleClub(club);

    // Botón de eliminar visible solo para admin
    if (userSession?.rol === 'admin') {
      const btnEliminar = document.createElement('button');
      btnEliminar.className = 'btnEliminarOverlay';
      btnEliminar.textContent = 'Eliminar club';
      btnEliminar.onclick = (e) => {
        e.stopPropagation();
        if (confirm(`¿Eliminar el club "${club}"?`)) {
          delete CLUBES[club];
          mostrarClubes();
        }
      };
      card.appendChild(btnEliminar);
    }

    listaClubes.appendChild(card);
  }

  // Botón "+"
  if (userSession?.rol === 'admin') {
    const btnAgregar = document.createElement('div');
    btnAgregar.className = 'cardAgregarClub';
    btnAgregar.innerHTML = '+';
    btnAgregar.title = 'Agregar nuevo club';
    btnAgregar.onclick = () => abrirModalNuevoClub();
    listaClubes.appendChild(btnAgregar);
  }

  detalleClub.classList.add('modalOculto');
  listaClubes.style.display = 'grid';
}
function abrirDetalleClub(club) {
  if (!userSession) {
    alert('Debes iniciar sesión para ver este club.');
    return;
  }
  clubActual = club;
  subclubActual = null;
  tituloClub.textContent = club;
  descripcionClub.textContent = CLUBES[club].descripcion;
  mostrarSubclubes(club);

  const inscritosClub = inscritos[club] || [];
  const estaInscrito = inscritosClub.includes(userSession.nombre);

  // Inscripción al club general desactivada
  // btnInscribirse.style.display = (userSession.rol === 'admin' && !estaInscrito) ? 'inline-block' : 'none';
  // btnRetirarse.style.display = (userSession.rol === 'admin' && estaInscrito) ? 'inline-block' : 'none';
  btnInscribirse.style.display = 'none';
  btnRetirarse.style.display = 'none';

  mostrarActividades(club);
  btnAgregarActividad.style.display = userSession.rol === 'admin' ? 'inline-block' : 'none';

  listaClubes.style.display = 'none';
  detalleClub.classList.remove('modalOculto');
}

function mostrarSubclubes(club) {
  listaSubclubes.innerHTML = '';
  const subclubs = CLUBES[club].subclubes || [];
  if (subclubs.length === 0) {
    listaSubclubes.textContent = 'No hay subclubes disponibles.';
    return;
  }

  subclubs.forEach(sub => {
    const card = document.createElement('div');
    card.className = 'cardSubclub';
    card.textContent = sub;

    const key = `${club}_${sub}`;
    const inscritosSC = inscritosSubclub[key] || [];
    const estaInscritoSC = inscritosSC.includes(userSession.nombre);

    const badge = document.createElement('span');
    badge.textContent = estaInscritoSC ? '✔ Inscrito' : 'No inscrito';
    badge.style.fontWeight = '600';
    badge.style.color = estaInscritoSC ? '#38a169' : '#718096';
    badge.style.display = 'block';
    badge.style.marginTop = '6px';
    badge.style.fontSize = '0.9rem';
    card.appendChild(badge);

    if (userSession?.rol === 'admin') {
      const btnEliminarSub = document.createElement('button');
      btnEliminarSub.className = 'btnEliminarOverlay';
      btnEliminarSub.textContent = 'Eliminar subclub';
      btnEliminarSub.onclick = (e) => {
        e.stopPropagation();
        if (confirm(`¿Eliminar el subclub "${sub}"?`)) {
          CLUBES[club].subclubes = CLUBES[club].subclubes.filter(s => s !== sub);
          mostrarSubclubes(club);
        }
      };
      card.appendChild(btnEliminarSub);
    }

    card.onclick = () => abrirDetalleSubclub(club, sub);
    listaSubclubes.appendChild(card);
  });

  //botón para crear subclub
  if (userSession?.rol === 'admin') {
    const btnAgregarSub = document.createElement('div');
    btnAgregarSub.className = 'cardSubclub agregarSubclubCard';
    btnAgregarSub.innerHTML = '+';
    btnAgregarSub.title = 'Agregar subclub';
    btnAgregarSub.onclick = () => abrirModalNuevoSubclub();
    listaSubclubes.appendChild(btnAgregarSub);
  }
}


function abrirDetalleSubclub(club, subclub) {
  subclubActual = subclub;
  tituloClub.textContent = `${club} - ${subclub}`;
  descripcionClub.textContent = `Subclub de ${subclub} dentro del club ${club}.`;
  listaSubclubes.style.display = 'none';

  const key = `${club}_${subclub}`;
  const inscritosSC = inscritosSubclub[key] || [];
  const estaInscritoSC = inscritosSC.includes(userSession.nombre);

  btnInscribirse.style.display = estaInscritoSC ? 'none' : 'inline-block';
  btnRetirarse.style.display = estaInscritoSC ? 'inline-block' : 'none';

  mostrarActividadesSubclub(club, subclub);
  btnAgregarActividad.style.display = (userSession.rol === 'admin' || estaInscritoSC) ? 'inline-block' : 'none';
}
function volverDetalleClub() {
  subclubActual = null;
  descripcionClub.textContent = CLUBES[clubActual].descripcion;
  tituloClub.textContent = clubActual;
  listaSubclubes.style.display = 'grid';

  const estaInscrito = (inscritos[clubActual] || []).includes(userSession.nombre);
  
  // Inscripción al club general desactivada
  // btnInscribirse.style.display = (userSession.rol === 'admin' && !estaInscrito) ? 'inline-block' : 'none';
  // btnRetirarse.style.display = (userSession.rol === 'admin' && estaInscrito) ? 'inline-block' : 'none';
  btnInscribirse.style.display = 'none';
  btnRetirarse.style.display = 'none';

  mostrarActividades(clubActual);
  btnAgregarActividad.style.display = userSession.rol === 'admin' ? 'inline-block' : 'none';
}
// Actividades
function mostrarActividades(club) {
  actividadesLista.innerHTML = '';
  const acts = actividades[club] || [];
  if (acts.length === 0) {
    actividadesLista.textContent = 'No hay actividades registradas.';
    return;
  }
  acts.forEach((act, idx) => {
    const div = document.createElement('div');
    div.className = 'actividadCard';
    div.innerHTML = `
      <strong>${act.descripcion}</strong><br/>
      <em>${act.fecha}</em><br/>
      <small>Por: ${act.usuario}</small>
    `;
    if (userSession.rol === 'admin') {
      const btnEliminar = document.createElement('button');
      btnEliminar.textContent = 'Eliminar';
      btnEliminar.onclick = () => {
        if (confirm('Eliminar actividad?')) {
          acts.splice(idx, 1);
          guardarActividades();
          mostrarActividades(club);
        }
      };
      div.appendChild(btnEliminar);
    }
    actividadesLista.appendChild(div);
  });
}

function mostrarActividadesSubclub(club, subclub) {
  actividadesLista.innerHTML = '';
  const key = `${club}_${subclub}`;
  const acts = actividadesSubclub[key] || [];
  if (acts.length === 0) {
    actividadesLista.textContent = 'No hay actividades registradas.';
    return;
  }
  acts.forEach((act, idx) => {
    const div = document.createElement('div');
    div.className = 'actividadCard';
    div.innerHTML = `
      <strong>${act.descripcion}</strong><br/>
      <em>${act.fecha}</em><br/>
      <small>Por: ${act.usuario}</small>
    `;
    if (userSession.rol === 'admin') {
      const btnEliminar = document.createElement('button');
      btnEliminar.textContent = 'Eliminar';
      btnEliminar.onclick = () => {
        if (confirm('Eliminar actividad?')) {
          acts.splice(idx, 1);
          guardarActividadesSubclub();
          mostrarActividadesSubclub(club, subclub);
        }
      };
      div.appendChild(btnEliminar);
    }
    actividadesLista.appendChild(div);
  });
}

// Eventos principales
btnInscribirse.onclick = () => {
  if (!userSession) return alert('Debes iniciar sesión.');

  if (subclubActual) {
    const key = `${clubActual}_${subclubActual}`;
    let inscritosSC = inscritosSubclub[key] || [];
    if (!inscritosSC.includes(userSession.nombre)) {
      inscritosSC.push(userSession.nombre);
      inscritosSubclub[key] = inscritosSC;
      guardarInscritosSubclub();
      abrirDetalleSubclub(clubActual, subclubActual);
      mostrarSubclubes(clubActual);
    }
  } else {
    // Desactivado: no se permite inscripción al club general
    /*
    if (userSession.rol !== 'admin') {
      alert('Solo los administradores pueden inscribirse al club general.');
      return;
    }
    let inscritosClub = inscritos[clubActual] || [];
    if (!inscritosClub.includes(userSession.nombre)) {
      inscritosClub.push(userSession.nombre);
      inscritos[clubActual] = inscritosClub;
      guardarInscritos();
      abrirDetalleClub(clubActual);
    }
    */
  }
};

btnRetirarse.onclick = () => {
  if (!userSession) return alert('Debes iniciar sesión.');

  if (subclubActual) {
    const key = `${clubActual}_${subclubActual}`;
    let inscritosSC = inscritosSubclub[key] || [];
    inscritosSC = inscritosSC.filter(u => u !== userSession.nombre);
    inscritosSubclub[key] = inscritosSC;
    guardarInscritosSubclub();
    abrirDetalleSubclub(clubActual, subclubActual);
    mostrarSubclubes(clubActual);
  } else {
    // Desactivado: no se permite retiro del club general
    /*
    let inscritosClub = inscritos[clubActual] || [];
    inscritosClub = inscritosClub.filter(u => u !== userSession.nombre);
    inscritos[clubActual] = inscritosClub;
    guardarInscritos();
    abrirDetalleClub(clubActual);
    */
  }
};


// Actividad
btnAgregarActividad.onclick = () => {
  formAgregarActividad.style.display = 'flex';
  btnAgregarActividad.style.display = 'none';
  inputActividad.value = '';
  inputFechaActividad.value = '';
};

btnCancelarActividad.onclick = () => {
  formAgregarActividad.style.display = 'none';
  btnAgregarActividad.style.display = 'inline-block';
};

btnGuardarActividad.onclick = () => {
  const descripcion = inputActividad.value.trim();
  const fecha = inputFechaActividad.value;

  if (!descripcion || !fecha) {
    alert('Completa la descripción y fecha.');
    return;
  }
  if (!clubActual) {
    alert('No hay club seleccionado.');
    return;
  }
  if (!userSession) {
    alert('Debes iniciar sesión.');
    return;
  }

  if (subclubActual) {
    const key = `${clubActual}_${subclubActual}`;
    if (userSession.rol !== 'admin' && !(inscritosSubclub[key] || []).includes(userSession.nombre)) {
      alert('Solo inscritos o admin pueden agregar actividades.');
      return;
    }
    if (!actividadesSubclub[key]) actividadesSubclub[key] = [];
    actividadesSubclub[key].push({ descripcion, fecha, usuario: userSession.nombre });
    guardarActividadesSubclub();
    mostrarActividadesSubclub(clubActual, subclubActual);
  } else {
    if (userSession.rol !== 'admin') {
      alert('Solo los administradores pueden agregar actividades en el club general.');
      return;
    }
    if (!actividades[clubActual]) actividades[clubActual] = [];
    actividades[clubActual].push({ descripcion, fecha, usuario: userSession.nombre });
    guardarActividades();
    mostrarActividades(clubActual);
  }

  formAgregarActividad.style.display = 'none';
  btnAgregarActividad.style.display = 'inline-block';
};

// Login
btnLoginMostrar.onclick = () => loginSection.classList.remove('modalOculto');
btnCerrarLogin.onclick = () => loginSection.classList.add('modalOculto');

btnLogin.onclick = () => {
  const nombre = inputNombre.value.trim();
  const rol = selectRol.value;

  if (!nombre) return alert('Ingresa un nombre válido.');
  if (!rol) return alert('Selecciona un rol.');

  let usuario = usuarios.find(u => u.nombre === nombre);
  if (!usuario) {
    usuario = { nombre, rol };
    usuarios.push(usuario);
    guardarUsuarios();
  } else {
    usuario.rol = rol;
    guardarUsuarios();
  }

  userSession = usuario;
  guardarSession();
  actualizarUI();
  loginSection.classList.add('modalOculto');
  mostrarClubes();
};

btnLogout.onclick = () => {
  userSession = null;
  guardarSession();
  actualizarUI();
  listaClubes.innerHTML = '';
  detalleClub.classList.add('modalOculto');
};

btnCerrarDetalle.onclick = () => {
  if (subclubActual) {
    volverDetalleClub();
  } else {
    detalleClub.classList.add('modalOculto');
    listaClubes.style.display = 'grid';
  }
};

// Admin panel
btnAdminPanel.onclick = () => {
  actualizarTablaUsuarios();
  adminUsuarios.classList.remove('modalOculto');
};
btnCerrarAdmin.onclick = () => {
  adminUsuarios.classList.add('modalOculto');
};

function actualizarTablaUsuarios() {
  tablaUsuarios.innerHTML = '';
  usuarios.forEach((u, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${u.nombre}</td>
      <td>${u.rol}</td>
      <td><button data-index="${i}">Eliminar</button></td>
    `;
    const btnEliminar = tr.querySelector('button');
    btnEliminar.onclick = () => {
      if (confirm(`Eliminar usuario ${u.nombre}?`)) {
        usuarios.splice(i, 1);
        guardarUsuarios();
        actualizarTablaUsuarios();
        if (userSession && userSession.nombre === u.nombre) {
          userSession = null;
          guardarSession();
          actualizarUI();
          mostrarClubes();
        }
      };
    };
    tablaUsuarios.appendChild(tr);
  });
}
let subclubTemp = [];

function abrirModalNuevoClub() {
  subclubTemp = []; // reset
  document.getElementById('nuevoClubNombre').value = '';
  document.getElementById('nuevoClubDescripcion').value = '';
  document.getElementById('inputSubclub').value = '';
  renderizarSubclubes();
  document.getElementById('modalNuevoClub').classList.remove('modalOculto');
}

function cerrarModalNuevoClub() {
  document.getElementById('modalNuevoClub').classList.add('modalOculto');
}

function agregarSubclub() {
  const input = document.getElementById('inputSubclub');
  const nombre = input.value.trim();
  if (nombre && !subclubTemp.includes(nombre)) {
    subclubTemp.push(nombre);
    input.value = '';
    renderizarSubclubes();
  }
}

function eliminarSubclub(nombre) {
  subclubTemp = subclubTemp.filter(sc => sc !== nombre);
  renderizarSubclubes();
}

function renderizarSubclubes() {
  const contenedor = document.getElementById('subclubList');
  contenedor.innerHTML = '';
  subclubTemp.forEach(sc => {
    const chip = document.createElement('div');
    chip.className = 'subclubChip';
    chip.innerHTML = `${sc} <button onclick="eliminarSubclub('${sc}')">×</button>`;
    contenedor.appendChild(chip);
  });
}

function guardarNuevoClub() {
  const nombre = document.getElementById('nuevoClubNombre').value.trim();
  const descripcion = document.getElementById('nuevoClubDescripcion').value.trim();

  if (!nombre || !descripcion) {
    alert('Completa todos los campos.');
    return;
  }

  if (CLUBES[nombre]) {
    alert('Ese club ya existe.');
    return;
  }

  CLUBES[nombre] = {
    descripcion,
    subclubes: [...subclubTemp]
  };

  cerrarModalNuevoClub();
  mostrarClubes();
}
function abrirModalNuevoSubclub() {
  document.getElementById('nuevoSubclubNombre').value = '';
  document.getElementById('modalNuevoSubclub').classList.remove('modalOculto');
}

function cerrarModalNuevoSubclub() {
  document.getElementById('modalNuevoSubclub').classList.add('modalOculto');
}

function guardarNuevoSubclub() {
  const nombre = document.getElementById('nuevoSubclubNombre').value.trim();

  if (!nombre) {
    alert('Ingresa un nombre válido.');
    return;
  }

  if (CLUBES[clubActual].subclubes.includes(nombre)) {
    alert('Ese subclub ya existe.');
    return;
  }

  CLUBES[clubActual].subclubes.push(nombre);
  cerrarModalNuevoSubclub();
  mostrarSubclubes(clubActual);
}
// Iniciar
actualizarUI();
mostrarClubes();
