// Singleton 
class UserConfig {
  constructor() {
    if (UserConfig.instance) return UserConfig.instance;
    this.darkMode = false;
    this.userType = null;
    this.userId = null;
    UserConfig.instance = this;
  }

  setDarkMode(isDark) {
    this.darkMode = isDark;
    this.applyTheme();
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    this.applyTheme();
  }

  setUserType(type) {
    this.userType = type;
  }

  applyTheme() {
    if (this.darkMode) {
      document.body.classList.add('modo-oscuro');
      btnToggleModo.innerHTML = '☀️';
    } else {
      document.body.classList.remove('modo-oscuro');
      btnToggleModo.innerHTML = '🌙';
    }
  }
}

const userConfig = new UserConfig();
window.userConfig = userConfig;

const usuariosFijos = [
  { id: 1, nombre: 'admin', email: 'admin@club.com', rol: 'admin' },
  { id: 2, nombre: 'usuario', email: 'user@club.com', rol: 'usuario' }
];

const btnLogin = document.getElementById('btnLogin');
const btnToggleModo = document.getElementById('btnToggleModo');
const btnCerrarSesion = document.getElementById('btnCerrarSesion');
const inputNombre = document.getElementById('inputNombre');
const inputEmail = document.getElementById('inputEmail');
const btnAbrirLogin = document.getElementById('btnAbrirLogin');
const loginPanel = document.getElementById('loginPanel');
const mensajeSaludo = document.getElementById('mensajeSaludo');
const verActividadesBtn = document.getElementById('verActividadesBtn');
const agregarActividadBtn = document.getElementById('agregarActividadBtn');
const btnAbrirAdminUsuarios = document.getElementById('btnAbrirAdminUsuarios');
const adminUsuariosPanel = document.getElementById('adminUsuariosPanel');
const btnCerrarAdminUsuarios = document.getElementById('btnCerrarAdminUsuarios');

btnAbrirLogin.addEventListener('click', () => {
  loginPanel.classList.add('activo');
  document.getElementById('mainContent').classList.add('panel-abierto');
  inputNombre.focus();
});

document.addEventListener('mousedown', (event) => {
  if (loginPanel.classList.contains('activo')) {
    const dentroPanel = loginPanel.contains(event.target);
    const enBotonLogin = btnAbrirLogin.contains(event.target);
    if (!dentroPanel && !enBotonLogin) {
      loginPanel.classList.remove('activo');
      document.getElementById('mainContent').classList.remove('panel-abierto');
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && loginPanel.classList.contains('activo')) {
    loginPanel.classList.remove('activo');
    document.getElementById('mainContent').classList.remove('panel-abierto');
  }
});

btnLogin.addEventListener('click', () => {
  const nombre = inputNombre.value.trim().toLowerCase();
  const email = inputEmail.value.trim().toLowerCase();

  const usuario = usuariosFijos.find(u => u.nombre === nombre && u.email === email);

  if (!usuario) {
    alert('Usuario o correo incorrecto.');
    return;
  }

  userConfig.setUserType(usuario.rol);
  userConfig.userId = usuario.id;
  localStorage.setItem('user', JSON.stringify(usuario));
  mensajeSaludo.textContent = `Hola ${usuario.nombre}, iniciaste sesión como ${usuario.rol}`;
  loginPanel.classList.remove('activo');
  document.getElementById('mainContent').classList.remove('panel-abierto');
  actualizarBotones();
  actualizarVisibilidadBotonesActividades();
  if (window.mostrarClubes) window.mostrarClubes();
});

btnCerrarSesion.addEventListener('click', () => {
  userConfig.setUserType(null);
  userConfig.userId = null;
  localStorage.removeItem('user');
  mensajeSaludo.textContent = '';
  actualizarBotones();
  actualizarVisibilidadBotonesActividades();
  alert('Sesión cerrada');
});

btnToggleModo.addEventListener('click', () => {
  userConfig.toggleDarkMode();
});

function actualizarBotones() {
  if (userConfig.userType) {
    btnAbrirLogin.style.display = 'none';
    btnToggleModo.style.display = 'inline-block';
    btnCerrarSesion.style.display = 'inline-block';
    if (userConfig.userType === 'admin') {
      btnAbrirAdminUsuarios.style.display = 'inline-block';
    } else {
      btnAbrirAdminUsuarios.style.display = 'none';
      adminUsuariosPanel.style.display = 'none';
    }
  } else {
    btnAbrirLogin.style.display = 'inline-block';
    btnToggleModo.style.display = 'none';
    btnCerrarSesion.style.display = 'none';
    btnAbrirAdminUsuarios.style.display = 'none';
    adminUsuariosPanel.style.display = 'none';
  }
}

function actualizarVisibilidadBotonesActividades() {
  const loggedIn = !!userConfig.userId;
  if (verActividadesBtn) verActividadesBtn.style.display = loggedIn ? 'inline-block' : 'none';
  if (agregarActividadBtn) agregarActividadBtn.style.display = (loggedIn && userConfig.userType === 'admin') ? 'inline-block' : 'none';
}

btnAbrirAdminUsuarios.addEventListener('click', () => {
  adminUsuariosPanel.style.display = 'block';
});
btnCerrarAdminUsuarios.addEventListener('click', () => {
  adminUsuariosPanel.style.display = 'none';
});

window.addEventListener('load', () => {
  const storedUser = JSON.parse(localStorage.getItem('user'));
  if (storedUser) {
    userConfig.setUserType(storedUser.rol);
    userConfig.userId = storedUser.id;
    mensajeSaludo.textContent = `Hola ${storedUser.nombre}, iniciaste sesión como ${storedUser.rol}`;
    actualizarBotones();
    actualizarVisibilidadBotonesActividades();
    if (window.mostrarClubes) window.mostrarClubes();
  } else {
    actualizarBotones();
    actualizarVisibilidadBotonesActividades();
  }
});