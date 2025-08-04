const db1 = require('./src/Database');
const db2 = require('./src/Database');

console.log('¿Es la misma instancia?', db1 === db2); 

console.log('¿Es el mismo pool?', db1.getConnection() === db2.getConnection()); 

db1.nuevaPropiedad = "Hola";
console.log(db2.nuevaPropiedad); 

    