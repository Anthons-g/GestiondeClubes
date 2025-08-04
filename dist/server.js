"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mysql = __importStar(require("mysql2"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const path_1 = __importDefault(require("path"));
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const port = 3000;
app.use((0, cors_1.default)());
app.use(body_parser_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '..', 'public')));
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gestiondeclubes'
});
db.connect(err => {
    if (err) {
        console.error('❌ Error de conexión a la base de datos:', err);
    }
    else {
        console.log('✅ Conectado a MySQL');
    }
});
const guardarActividadHandler = (req, res) => {
    const { subclub, texto, fecha, fotos } = req.body;
    if (!subclub || !texto || !fecha) {
        res.status(400).json({ error: 'Faltan datos obligatorios' });
        return;
    }
    const fotosJSON = JSON.stringify(fotos || []);
    const query = `INSERT INTO actividades (subclub, texto, fecha, fotos) VALUES (?, ?, ?, ?)`;
    db.query(query, [subclub, texto, fecha, fotosJSON], (err, result) => {
        if (err) {
            console.error('❌ Error al insertar actividad:', err);
            res.status(500).json({ error: 'Error al guardar la actividad' });
            return;
        }
        res.json({ message: '✅ Actividad guardada con éxito', id: result.insertId });
    });
};
// Aquí conectamos el handler con la ruta POST
app.post('/guardarActividad', guardarActividadHandler);
app.get('/actividades/:subclub', (req, res) => {
    const subclub = req.params.subclub;
    const query = `SELECT * FROM actividades WHERE subclub = ? ORDER BY id DESC`;
    db.query(query, [subclub], (err, results) => {
        if (err) {
            console.error('❌ Error al consultar actividades:', err);
            return res.status(500).json({ error: 'Error al obtener actividades' });
        }
        const actividades = results.map(row => (Object.assign(Object.assign({}, row), { fotos: JSON.parse(row.fotos || '[]') })));
        res.json(actividades);
    });
});
app.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
});
