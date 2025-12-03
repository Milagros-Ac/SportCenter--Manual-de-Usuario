const pool = require('../config/config');

// Revenue Analytics
exports.getRevenueAnalytics = async (req, res) => {
    try {
        // Monthly revenue
        const [monthlyRevenue] = await pool.query(`
            SELECT 
                DATE_FORMAT(fecha_pago, '%Y-%m') as periodo,
                SUM(monto) as total_ingresos,
                COUNT(*) as total_pagos,
                AVG(monto) as promedio_pago
            FROM pagos
            WHERE fecha_pago >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY periodo
            ORDER BY periodo ASC
        `);

        // Revenue by membership type
        const [revenueByType] = await pool.query(`
            SELECT 
                tipo_membresia,
                SUM(monto) as total,
                COUNT(*) as cantidad
            FROM pagos
            WHERE fecha_pago >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY tipo_membresia
        `);

        // Revenue by payment method
        const [revenueByMethod] = await pool.query(`
            SELECT 
                metodo_pago,
                SUM(monto) as total,
                COUNT(*) as cantidad
            FROM pagos
            WHERE fecha_pago >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
            GROUP BY metodo_pago
        `);

        res.json({
            monthly_revenue: monthlyRevenue,
            revenue_by_type: revenueByType,
            revenue_by_method: revenueByMethod
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Attendance Analytics
exports.getAttendanceAnalytics = async (req, res) => {
    try {
        // Daily attendance trend (last 30 days)
        const [dailyAttendance] = await pool.query(`
            SELECT 
                DATE(fecha) as dia,
                COUNT(*) as visitas,
                COUNT(DISTINCT socio_id) as socios_unicos
            FROM visitas
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY dia
            ORDER BY dia ASC
        `);

        // Peak hours
        const [peakHours] = await pool.query(`
            SELECT 
                HOUR(hora) as hora,
                COUNT(*) as visitas
            FROM visitas
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY hora
            ORDER BY hora ASC
        `);

        // Attendance by day of week
        const [attendanceByDay] = await pool.query(`
            SELECT 
                DAYNAME(fecha) as dia_semana,
                DAYOFWEEK(fecha) as dia_num,
                COUNT(*) as visitas
            FROM visitas
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 60 DAY)
            GROUP BY dia_semana, dia_num
            ORDER BY dia_num
        `);

        res.json({
            daily_attendance: dailyAttendance,
            peak_hours: peakHours,
            attendance_by_day: attendanceByDay
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Member Analytics & Retention
exports.getMemberAnalytics = async (req, res) => {
    try {
        // Active members trend
        const [membersTrend] = await pool.query(`
            SELECT 
                DATE_FORMAT(fecha_inscripcion, '%Y-%m') as mes,
                COUNT(*) as nuevos_socios
            FROM socios
            WHERE fecha_inscripcion >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY mes
            ORDER BY mes ASC
        `);

        // Members by type
        const [membersByType] = await pool.query(`
            SELECT 
                tipo_membresia,
                COUNT(*) as total,
                SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) as activos
            FROM socios
            GROUP BY tipo_membresia
        `);

        // Retention rate calculation
        const [retention] = await pool.query(`
            SELECT 
                COUNT(DISTINCT CASE 
                    WHEN p.fecha_pago >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH) 
                    AND s.fecha_vencimiento < CURDATE() 
                    THEN s.id 
                END) as total_renovados,
                COUNT(DISTINCT CASE 
                    WHEN s.fecha_vencimiento < CURDATE() 
                    AND s.fecha_vencimiento >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH) 
                    THEN s.id 
                END) as total_vencidos
            FROM socios s
            LEFT JOIN pagos p ON s.id = p.socio_id
        `);

        const retentionRate = retention[0].total_vencidos > 0
            ? ((retention[0].total_renovados / retention[0].total_vencidos) * 100).toFixed(2)
            : 0;

        // Members by status
        const [membersByStatus] = await pool.query(`
            SELECT 
                estado,
                COUNT(*) as total
            FROM socios
            GROUP BY estado
        `);

        res.json({
            members_trend: membersTrend,
            members_by_type: membersByType,
            retention_rate: {
                tasa_retencion: retentionRate,
                total_renovados: retention[0].total_renovados,
                total_vencidos: retention[0].total_vencidos
            },
            members_by_status: membersByStatus
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Class Analytics
exports.getClassAnalytics = async (req, res) => {
    try {
        // Most popular classes (by enrollment)
        const [popularClasses] = await pool.query(`
            SELECT 
                c.nombre,
                c.profesor,
                COUNT(DISTINCT i.socio_id) as total_inscritos,
                c.cupo_maximo,
                ROUND((COUNT(DISTINCT i.socio_id) / c.cupo_maximo * 100), 2) as porcentaje_ocupacion
            FROM clases c
            LEFT JOIN inscripciones i ON c.id = i.clase_id AND i.estado = 'activo'
            WHERE c.estado = 'activa'
            GROUP BY c.id, c.nombre, c.profesor, c.cupo_maximo
            ORDER BY total_inscritos DESC
            LIMIT 10
        `);

        // Attendance rate by class
        const [attendanceRate] = await pool.query(`
            SELECT 
                c.nombre,
                COUNT(CASE WHEN a.presente = 1 THEN 1 END) as asistieron,
                COUNT(a.id) as total_registros,
                ROUND((COUNT(CASE WHEN a.presente = 1 THEN 1 END) / COUNT(a.id) * 100), 2) as tasa_asistencia
            FROM clases c
            LEFT JOIN asistencias a ON c.id = a.clase_id 
                AND a.fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            WHERE c.estado = 'activa'
            GROUP BY c.id, c.nombre
            HAVING total_registros > 0
            ORDER BY tasa_asistencia DESC
        `);

        res.json({
            popular_classes: popularClasses,
            attendance_rate: attendanceRate
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Revenue Projections
exports.getRevenueProjections = async (req, res) => {
    try {
        // Get last 6 months average
        const [avgRevenue] = await pool.query(`
            SELECT 
                AVG(monthly_total) as promedio_mensual,
                STDDEV(monthly_total) as desviacion
            FROM (
                SELECT 
                    DATE_FORMAT(fecha_pago, '%Y-%m') as mes,
                    SUM(monto) as monthly_total
                FROM pagos
                WHERE fecha_pago >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
                GROUP BY mes
            ) as monthly_data
        `);

        // Active members expected to renew
        const [expectedRenewals] = await pool.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE 
                    WHEN tipo_membresia = 'Premium' THEN 5000
                    WHEN tipo_membresia = 'Básica' THEN 3000
                    ELSE 1000
                END) as ingreso_estimado
            FROM socios
            WHERE estado = 'activo'
            AND fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        `);

        const baseProjection = avgRevenue[0].promedio_mensual || 10000;
        const renewalIncome = expectedRenewals[0].ingreso_estimado || 0;

        // Project next 6 months with growth assumptions
        const projections = [];
        for (let i = 1; i <= 6; i++) {
            const month = new Date();
            month.setMonth(month.getMonth() + i);

            const growthFactor = 1 + (0.03 * i); // 3% growth compound

            projections.push({
                mes: month.toISOString().slice(0, 7),
                proyeccion_conservadora: Math.round(baseProjection * 0.90),
                proyeccion_base: Math.round(baseProjection),
                proyeccion_optimista: Math.round(baseProjection * growthFactor),
                renovaciones_esperadas: i === 1 ? renewalIncome : 0
            });
        }

        res.json({
            current_average: Math.round(baseProjection),
            next_month_renewals: expectedRenewals[0],
            projections: projections
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Comparative Analytics (Month-to-Month, Year-to-Year)
exports.getComparativeAnalytics = async (req, res) => {
    try {
        // Current month vs last month
        const [monthComparison] = await pool.query(`
            SELECT 
                'Este Mes' as periodo,
                (SELECT COUNT(*) FROM socios WHERE MONTH(fecha_inscripcion) = MONTH(CURDATE()) AND YEAR(fecha_inscripcion) = YEAR(CURDATE())) as nuevos_socios,
                COALESCE(SUM(monto), 0) as ingresos_totales,
                (SELECT COUNT(*) FROM visitas WHERE MONTH(fecha) = MONTH(CURDATE()) AND YEAR(fecha) = YEAR(CURDATE())) as visitas
            FROM pagos
            WHERE MONTH(fecha_pago) = MONTH(CURDATE()) AND YEAR(fecha_pago) = YEAR(CURDATE())
            
            UNION ALL
            
            SELECT 
                'Mes Anterior' as periodo,
                (SELECT COUNT(*) FROM socios WHERE MONTH(fecha_inscripcion) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(fecha_inscripcion) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))) as nuevos_socios,
                COALESCE(SUM(monto), 0) as ingresos_totales,
                (SELECT COUNT(*) FROM visitas WHERE MONTH(fecha) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(fecha) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))) as visitas
            FROM pagos
            WHERE MONTH(fecha_pago) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) 
            AND YEAR(fecha_pago) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);

        // Year-to-year comparison
        const [yearComparison] = await pool.query(`
            SELECT 
                YEAR(fecha_pago) as año,
                COUNT(*) as total_pagos,
                SUM(monto) as ingresos_totales,
                AVG(monto) as promedio_pago
            FROM pagos
            WHERE YEAR(fecha_pago) >= YEAR(CURDATE()) - 1
            GROUP BY año
            ORDER BY año DESC
        `);

        res.json({
            month_comparison: monthComparison,
            year_comparison: yearComparison
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

// Key Metrics Summary
exports.getKeyMetrics = async (req, res) => {
    try {
        // Today's visits
        const [todayVisits] = await pool.query(`
            SELECT COUNT(*) as total
            FROM visitas
            WHERE DATE(fecha) = CURDATE()
        `);

        // This month's revenue
        const [monthRevenue] = await pool.query(`
            SELECT COALESCE(SUM(monto), 0) as total
            FROM pagos
            WHERE MONTH(fecha_pago) = MONTH(CURDATE()) 
            AND YEAR(fecha_pago) = YEAR(CURDATE())
        `);

        // Active members
        const [activeMembers] = await pool.query(`
            SELECT COUNT(*) as total
            FROM socios
            WHERE estado = 'activo'
        `);

        // Last month revenue for comparison
        const [lastMonthRevenue] = await pool.query(`
            SELECT COALESCE(SUM(monto), 0) as total
            FROM pagos
            WHERE MONTH(fecha_pago) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
            AND YEAR(fecha_pago) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);

        const revenueChange = lastMonthRevenue[0].total > 0
            ? (((monthRevenue[0].total - lastMonthRevenue[0].total) / lastMonthRevenue[0].total) * 100).toFixed(1)
            : 0;

        res.json({
            visits_today: todayVisits[0].total,
            revenue_this_month: monthRevenue[0].total,
            active_members: activeMembers[0].total,
            revenue_change: revenueChange
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = exports;
