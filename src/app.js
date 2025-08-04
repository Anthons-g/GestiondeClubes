const express = require('express');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const db = require('./Database').getConnection();
const registroClub = require('./models/RegistroClub');

const app = express();  
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '../public')));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
    },
  filename: function (req, file, cb) {
    cb(null, 'foto-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

app.post('/api/actividades', upload.array('fotos', 5), async (req, res) => {
  try {
    const { titulo, descripcion, fecha } = req.body;

    if (!titulo || !descripcion || !fecha) {
      return res.status(400).json({ error: 'titulo, descripcion y fecha son obligatorios' });
    }

    const archivos = req.files || [];
    const fotosPaths = archivos.map(file => file.filename);

    const [result] = await db.execute(
      'INSERT INTO actividades (titulo, descripcion, fecha, fotos) VALUES (?, ?, ?, ?)',
      [titulo, descripcion, fecha, JSON.stringify(fotosPaths)]
    );

    res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('Error al guardar actividad:', error);
    res.status(500).json({ error: 'Error al guardar actividad' });
  }
});

app.get('/api/actividades', async (req, res) => {
  const { subclub } = req.query;

  if (!subclub) {
    return res.status(400).json({ error: 'Parámetro subclub es requerido' });
  }

  try {
    const [rows] = await db.execute(
  'SELECT * FROM actividades WHERE LOWER(TRIM(titulo)) = LOWER(TRIM(?)) ORDER BY fecha DESC',
  [subclub]
);
    rows.forEach(row => {
      if (row.fotos) {
        row.fotos = JSON.parse(row.fotos);
      } else {
        row.fotos = [];
      }
    });

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener actividades:', error);
    res.status(500).json({ error: 'Error al obtener actividades' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
app.post('/api/login', async (req, res) => {
  const { email, nombre } = req.body;

  try {
    const [rows] = await db.query(
  'SELECT * FROM usuarios WHERE LOWER(TRIM(email)) = LOWER(TRIM(?)) AND LOWER(TRIM(nombre)) = LOWER(TRIM(?))',
  [email, nombre]
);

    if (rows.length > 0) {
      const usuario = rows[0];
      res.json({
        success: true,
        id: usuario.id,
        nombre: usuario.nombre,
        rol: usuario.rol
      });
    } else {
      res.json({ success: false });
    }

  } catch (err) {
    console.error('Error en login:', err);
    res.status(500).json({ success: false });
  }
});
app.post('/api/register', async (req, res) => {
  const { nombre, email, rol } = req.body;

  if (!nombre || !email || !rol) {
    return res.status(400).json({ success: false, message: 'Faltan datos' });
  }

  try {
    const [existe] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.json({ success: false, message: 'El correo ya está registrado' });
    }

    const [result] = await db.query(
      'INSERT INTO usuarios (nombre, email, rol) VALUES (?, ?, ?)',
      [nombre, email, rol]
    );

    res.json({ success: true, id: result.insertId });
  } catch (err) {
    console.error('Error en registro:', err);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});
app.post('/api/clubes', async (req, res) => {
  const { nombre } = req.body;

  if (!nombre) {
    return res.status(400).json({ success: false, message: 'Nombre del club es obligatorio' });
  }

  try {
    const [existe] = await db.query('SELECT * FROM clubes WHERE nombre = ?', [nombre]);
    if (existe.length > 0) {
      return res.json({ success: false, message: 'El club ya existe' });
    }

    const [result] = await db.query(
      'INSERT INTO clubes (nombre) VALUES (?)',
      [nombre]
    );

    res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('Error al agregar club:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});

app.post('/api/subclubes', async (req, res) => {
  const { club, nombre } = req.body;

  if (!club || !nombre) {
    return res.status(400).json({ success: false, message: 'Club y nombre del subclub son obligatorios' });
  }

  try {
    const [clubesEncontrados] = await db.query('SELECT id FROM clubes WHERE nombre = ?', [club]);
    if (clubesEncontrados.length === 0) {
      return res.json({ success: false, message: 'Club no encontrado' });
    }

    const idClub = clubesEncontrados[0].id;

    const [existe] = await db.query('SELECT * FROM subclubes WHERE id_club = ? AND nombre = ?', [idClub, nombre]);
    if (existe.length > 0) {
      return res.json({ success: false, message: 'El subclub ya existe en ese club' });
    }

    const [result] = await db.query(
      'INSERT INTO subclubes (id_club, nombre) VALUES (?, ?)',
      [idClub, nombre]
    );

    res.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error('Error al agregar subclub:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});
app.get('/api/clubes', async (req, res) => {
  try {
    const [clubes] = await db.query('SELECT * FROM clubes');
    const [subclubes] = await db.query('SELECT * FROM subclubes');

    const resultado = {};

    clubes.forEach(club => {
      resultado[club.nombre] = subclubes
        .filter(sub => sub.id_club === club.id)
        .map(sub => sub.nombre);
    });

    res.json(resultado);
  } catch (error) {
    console.error('Error al obtener clubes y subclubes:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});
app.get('/api/clubes', async (req, res) => {
  try {
    const [clubes] = await db.query('SELECT id, nombre FROM clubes');
    const [subclubes] = await db.query('SELECT id_club, nombre FROM subclubes');

    const resultado = {};

    clubes.forEach(club => {
      resultado[club.nombre.toLowerCase()] = [];
    });

    subclubes.forEach(sub => {
      const club = clubes.find(c => c.id === sub.id_club);
      if (club) {
        resultado[club.nombre.toLowerCase()].push(sub.nombre);
      }
    });

    res.json(resultado);
  } catch (err) {
    console.error('Error al obtener clubes:', err);
    res.status(500).json({ success: false, message: 'Error al obtener clubes' });
  }
});
app.put('/api/usuarios/:id/rol', async (req, res) => {
  const { id } = req.params;
  const { rol } = req.body; 

  if (!rol || (rol !== 'admin' && rol !== 'usuario')) {
    return res.status(400).json({ success: false, message: 'Rol inválido' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE usuarios SET rol = ? WHERE id = ?',
      [rol, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, message: `Rol actualizado a ${rol}` });
  } catch (err) {
    console.error('Error al actualizar rol:', err);
    res.status(500).json({ success: false, message: 'Error al actualizar rol' });
  }
});
app.put('/api/usuarios/:id/estado', async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body; 

  if (!estado || (estado !== 'activo' && estado !== 'bloqueado')) {
    return res.status(400).json({ success: false, message: 'Estado inválido' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE usuarios SET estado = ? WHERE id = ?',
      [estado, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, message: `Estado de usuario actualizado a ${estado}` });
  } catch (err) {
    console.error('Error al cambiar estado de usuario:', err);
    res.status(500).json({ success: false, message: 'Error al cambiar estado de usuario' });
  }
});
app.get('/api/usuarios', async (req, res) => {
  try {
    const [usuarios] = await db.query('SELECT id, nombre, email, rol FROM usuarios');
    res.json(usuarios);
  } catch (err) {
    console.error('Error al obtener usuarios:', err);
    res.status(500).json({ success: false, message: 'Error al obtener usuarios' });
  }
});

app.put('/api/usuarios/:id/rol', async (req, res) => {
  const userConfig = req.user; 

  if (userConfig.rol !== 'admin') {
    return res.status(403).json({ success: false, message: 'Acceso denegado' });
  }

  const { id } = req.params;
  const { rol } = req.body; 

  if (!rol || (rol !== 'admin' && rol !== 'usuario')) {
    return res.status(400).json({ success: false, message: 'Rol inválido' });
  }

  try {
    const [result] = await db.execute(
      'UPDATE usuarios SET rol = ? WHERE id = ?',
      [rol, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }

    res.json({ success: true, message: `Rol actualizado a ${rol}` });
  } catch (err) {
    console.error('Error al actualizar rol:', err);
    res.status(500).json({ success: false, message: 'Error al actualizar rol' });
  }
});
// Registrar usuario
app.post('/api/registro', async (req, res) => {
  const { usuarioId, subClubId } = req.body;

  try {
    const result = await registroClub.registrarUsuarioASubClub(usuarioId, subClubId);

    if (result.status === 'exists') {
      return res.status(400).json({ success: false, message: 'Ya estás registrado en este subclub.' });
    }

    res.json({ success: true, message: 'Registro exitoso al subclub.' });
  } catch (error) {
    console.error('Error en /api/registro:', error);
    res.status(500).json({ success: false, message: 'Error interno al registrar usuario al subclub.' });
  }
});

// Retirarse de un subclub
app.post('/api/retiro', async (req, res) => {
  const { usuarioId, subClubId } = req.body;
  const result = await registroClub.retirarUsuarioDeSubClub(usuarioId, subClubId);

  if (result.status === 'not_found') {
    return res.status(404).json({ message: 'No estabas registrado en ese subclub.' });
  }

  res.json({ message: 'Te has retirado del subclub.' });
});

app.listen(3000, () => {
  console.log('Servidor escuchando en http://localhost:3000');
});
app.get('/api/ver-inscripcion', async (req, res) => {
  const { usuarioId, subClubNombre } = req.query;
  const conexion = await db.getConnection();

  const [subclub] = await conexion.query(
    'SELECT id FROM subclubes WHERE nombre = ? LIMIT 1',
    [subClubNombre]
  );

  if (subclub.length === 0) return res.json({ inscrito: false });

  const subClubId = subclub[0].id;

  const [rows] = await conexion.query(
    'SELECT * FROM usuario_subclub WHERE usuario_id = ? AND subclub_id = ?',
    [usuarioId, subClubId]
  );

  res.json({ inscrito: rows.length > 0, subClubId  });
});
app.delete('/api/clubes/:nombre', async (req, res) => {
  const { nombre } = req.params;

  try {
    const [clubes] = await db.query('SELECT id FROM clubes WHERE nombre = ?', [nombre]);
    if (clubes.length === 0) {
      return res.status(404).json({ success: false, message: 'Club no encontrado' });
    }
    const clubId = clubes[0].id;

    await db.query('DELETE FROM subclubes WHERE id_club = ?', [clubId]);

    await db.query('DELETE FROM clubes WHERE id = ?', [clubId]);

    res.json({ success: true, message: 'Club y subclubes eliminados correctamente' });
  } catch (error) {
    console.error('Error al eliminar club:', error);
    res.status(500).json({ success: false, message: 'Error del servidor al eliminar club' });
  }
});
app.delete('/api/subclubes/:nombre', async (req, res) => {
  const { nombre } = req.params;

  try {
    const [subclubes] = await db.query('SELECT id FROM subclubes WHERE nombre = ?', [nombre]);
    if (subclubes.length === 0) {
      return res.status(404).json({ success: false, message: 'Subclub no encontrado' });
    }

    await db.query('DELETE FROM subclubes WHERE nombre = ?', [nombre]);

    await db.query('DELETE FROM usuario_subclub WHERE subclub_id = ?', [subclubes[0].id]);

    res.json({ success: true, message: 'Subclub eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar subclub:', error);
    res.status(500).json({ success: false, message: 'Error del servidor al eliminar subclub' });
  }
});
app.get('/api/inscritos', async (req, res) => {
  const { subclub } = req.query;

  if (!subclub) {
    return res.status(400).json({ success: false, message: 'Parámetro subclub requerido' });
  }

  try {
    const [subclubs] = await db.query('SELECT id FROM subclubes WHERE nombre = ?', [subclub]);
    if (subclubs.length === 0) {
      return res.json({ count: 0 });
    }
    const subclubId = subclubs[0].id;

    const [rows] = await db.query(
      'SELECT COUNT(*) AS count FROM usuario_subclub WHERE subclub_id = ?',
      [subclubId]
    );

    res.json({ count: rows[0].count || 0 });
  } catch (error) {
    console.error('Error al obtener inscritos:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});
