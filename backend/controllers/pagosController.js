const db = require('../config/config');

// Obtener todos los pagos (con datos del socio)
const getAllPagos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT p.*, s.nombre as socio_nombre, s.apellido as socio_apellido, s.dni as socio_dni 
            FROM pagos p 
            JOIN socios s ON p.socio_id = s.id 
            ORDER BY p.fecha_pago DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Registrar un nuevo pago
const createPago = async (req, res) => {
    const { socio_id, monto, concepto, metodo_pago, estado } = req.body;

    try {
        const [result] = await db.query(
            'INSERT INTO pagos (socio_id, monto, concepto, metodo_pago, estado) VALUES (?, ?, ?, ?, ?)',
            [socio_id, monto, concepto, metodo_pago, estado || 'Pagado']
        );

        res.status(201).json({
            id: result.insertId,
            message: 'Pago registrado exitosamente',
            ...req.body
        });
    } catch (error) {
        console.error("Error al registrar pago:", error);
        res.status(500).json({ message: error.message });
    }
};

// Obtener pagos de un socio específico
const getPagosBySocio = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM pagos WHERE socio_id = ? ORDER BY fecha_pago DESC', [id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create payment for authenticated user
const createPaymentForUser = async (req, res) => {
    const { monto, metodo_pago, concepto } = req.body;
    const socioId = req.user.id; // From auth middleware

    try {
        // Validate input
        if (!monto || !metodo_pago) {
            return res.status(400).json({ message: 'Monto y método de pago son requeridos' });
        }

        // Insert payment record
        const [result] = await db.query(
            `INSERT INTO pagos (socio_id, monto, metodo_pago, concepto, estado, fecha_pago) 
             VALUES (?, ?, ?, ?, 'Pagado', NOW())`,
            [socioId, monto, metodo_pago, concepto || 'Cuota Mensual']
        );

        // Update socio's membership status
        await db.query(
            `UPDATE socios SET estado = 'activo' WHERE id = ?`,
            [socioId]
        );

        res.status(201).json({
            message: 'Pago procesado exitosamente',
            pagoId: result.insertId,
            monto: monto,
            fecha: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error processing payment:', error);
        res.status(500).json({ message: 'Error al procesar el pago' });
    }
};

// Get payments for authenticated user
const getMyPayments = async (req, res) => {
    const socioId = req.user.id;

    try {
        const [rows] = await db.query(
            `SELECT id, monto, metodo_pago, concepto, fecha_pago, estado 
             FROM pagos 
             WHERE socio_id = ? 
             ORDER BY fecha_pago DESC 
             LIMIT 50`,
            [socioId]
        );

        res.json(rows);
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ message: 'Error al obtener pagos' });
    }
};

const PDFDocument = require('pdfkit');

// Generate PDF Receipt
const generateReceiptPDF = async (req, res) => {
    const { id } = req.params;
    const socioId = req.user.id;

    try {
        // Fetch payment details
        const [rows] = await db.query(
            'SELECT * FROM pagos WHERE id = ? AND socio_id = ?',
            [id, socioId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Pago no encontrado' });
        }

        const pago = rows[0];
        const doc = new PDFDocument();

        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=recibo-${pago.id}.pdf`);

        doc.pipe(res);

        // PDF Content
        doc.fontSize(20).text('Gimnasio - Recibo de Pago', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Recibo N°: ${pago.id}`);
        doc.text(`Fecha: ${new Date(pago.fecha_pago).toLocaleDateString()}`);
        doc.moveDown();
        doc.text(`Concepto: ${pago.concepto}`);
        doc.text(`Método de Pago: ${pago.metodo_pago}`);
        doc.moveDown();
        doc.fontSize(16).text(`Total Pagado: $${pago.monto}`, { align: 'right' });
        doc.moveDown();
        doc.fontSize(10).text('Gracias por su pago.', { align: 'center' });

        doc.end();

    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).json({ message: 'Error al generar el recibo' });
    }
};

module.exports = { getAllPagos, createPago, getPagosBySocio, createPaymentForUser, getMyPayments, generateReceiptPDF };
