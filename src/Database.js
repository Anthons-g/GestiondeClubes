const mysql = require('mysql2/promise');

class Database {
  constructor() {
    if (!Database.instance) //Esto asegura que solo se cree una única instancia
      {                    // si ya exxiste no se vuelve crear otra

      Database.instance = this;//Aquí se guarda la instancia actual de la clase para reutilizarla

      this.pool = mysql.createPool({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'gestion_clubes',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });
    }

    return Database.instance; //El constructor devuelve siempre la misma instancia
  }                           // no importa cuántas veces se intente crear otra

  getConnection() {
    return this.pool;
  } 
}

const instancia = new Database();//Se crea una vez la instancia y se guarda en una constanle

Object.freeze(instancia);//Esto congela la instancia, no se puede modificar ni sobrescribir

module.exports = instancia;//Se exporta esa única instancia lista para ser usada en cualquier parte de la applicacion
