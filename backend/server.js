const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const socioRoutes = require('./routes/socioRoutes');
const claseRoutes = require('./routes/claseRoutes');
const staffRoutes = require('./routes/staffRoutes');
const equipamientoRoutes = require('./routes/equipamientoRoutes');
const inscripcionRoutes = require('./routes/inscripcionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const crmRoutes = require('./routes/crmRoutes');
const pagosRoutes = require('./routes/pagosRoutes');
const staffAttendanceRoutes = require('./routes/staffAttendanceRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/socios', socioRoutes);
app.use('/api/clases', claseRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/staff-attendance', staffAttendanceRoutes);
app.use('/api/equipamiento', equipamientoRoutes);
app.use('/api/inscripciones', inscripcionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/pagos', pagosRoutes);
app.use('/api/asistencias', require('./routes/asistenciaRoutes'));
app.use('/api/notificaciones', require('./routes/notificacionRoutes'));

// Ruta base (Landing Page)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
