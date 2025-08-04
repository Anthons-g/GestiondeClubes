const db = require('../Database');

const registrarUsuarioASubClub = async (usuarioId, subClubId) => {
  const conexion = await db.getConnection();
  const [rows] = await conexion.query(
    'SELECT * FROM usuario_subclub WHERE usuario_id = ? AND subclub_id = ?',
    [usuarioId, subClubId]
  );
  if (rows.length > 0) return { status: 'exists' };

  await conexion.query(
    'INSERT INTO usuario_subclub (usuario_id, subclub_id) VALUES (?, ?)',
    [usuarioId, subClubId]
  );
  return { status: 'ok' };
};

const retirarUsuarioDeSubClub = async (usuarioId, subClubId) => {
  const conexion = await db.getConnection();
  const [rows] = await conexion.query(
    'SELECT * FROM usuario_subclub WHERE usuario_id = ? AND subclub_id = ?',
    [usuarioId, subClubId]
  );
  if (rows.length === 0) return { status: 'not_found' };

  await conexion.query(
    'DELETE FROM usuario_subclub WHERE usuario_id = ? AND subclub_id = ?',
    [usuarioId, subClubId]
  );
  return { status: 'deleted' };
};

module.exports = {
  registrarUsuarioASubClub,
  retirarUsuarioDeSubClub
};
