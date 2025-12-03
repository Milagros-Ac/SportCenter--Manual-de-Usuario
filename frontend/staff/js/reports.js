// Reports and Analytics Logic

let charts = {};

document.addEventListener('DOMContentLoaded', () => {
    // Listeners for report buttons
    const btnReportAttendance = document.getElementById('btn-report-attendance');
    if (btnReportAttendance) btnReportAttendance.addEventListener('click', () => generatePDF('attendance'));

    const btnReportStaff = document.getElementById('btn-report-staff');
    if (btnReportStaff) btnReportStaff.addEventListener('click', () => generatePDF('staff'));

    const btnReportDelinquency = document.getElementById('btn-report-delinquency');
    if (btnReportDelinquency) btnReportDelinquency.addEventListener('click', () => generatePDF('delinquency'));

    const btnReportFinancial = document.getElementById('btn-report-financial');
    if (btnReportFinancial) btnReportFinancial.addEventListener('click', () => generatePDF('financial'));
});

async function loadAnalytics() {
    console.log('Loading analytics...');

    // Destroy existing charts to avoid duplicates
    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });
    charts = {};

    try {
        // Fetch data from real analytics endpoints
        const [attendanceData, classData, memberData, revenueData] = await Promise.all([
            api.get('/analytics/attendance'),
            api.get('/analytics/classes'),
            api.get('/analytics/members'),
            api.get('/analytics/revenue')
        ]);

        renderAttendanceChart(attendanceData);
        renderStaffChart(classData); // Using class data to show instructor performance
        renderDelinquencyChart(memberData);
        renderFinancialChart(revenueData);

    } catch (error) {
        console.error('Error loading analytics:', error);
        // Fallback to empty charts or show error
        showToast('Error al cargar datos analíticos', 'error');
    }
}

function renderAttendanceChart(data) {
    const ctx = document.getElementById('chart-attendance');
    if (!ctx) return;

    // Use Peak Hours for this chart
    const peakHours = data.peak_hours || [];
    const labels = peakHours.map(p => `${p.hora}:00`);
    const values = peakHours.map(p => p.visitas);

    charts.attendance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Visitas por Hora (Pico)',
                data: values,
                backgroundColor: 'rgba(255, 69, 0, 0.6)',
                borderColor: 'rgba(255, 69, 0, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function renderStaffChart(data) {
    const ctx = document.getElementById('chart-staff');
    if (!ctx) return;

    // Use Popular Classes to show Instructor Performance (by enrollment)
    const classes = data.popular_classes || [];
    // Group by instructor
    const instructorStats = {};
    classes.forEach(c => {
        if (!instructorStats[c.profesor]) {
            instructorStats[c.profesor] = 0;
        }
        instructorStats[c.profesor] += c.total_inscritos;
    });

    const labels = Object.keys(instructorStats);
    const values = Object.values(instructorStats);

    charts.staff = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Alumnos Totales por Instructor',
                data: values,
                backgroundColor: 'rgba(54, 162, 235, 0.6)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

function renderDelinquencyChart(data) {
    const ctx = document.getElementById('chart-delinquency');
    if (!ctx) return;

    const statusData = data.members_by_status || [];
    const labels = statusData.map(s => s.estado);
    const values = statusData.map(s => s.total);

    // Map colors based on status
    const colors = labels.map(status => {
        if (status.toLowerCase() === 'activo') return 'rgba(75, 192, 192, 0.6)';
        if (status.toLowerCase() === 'inactivo') return 'rgba(201, 203, 207, 0.6)';
        return 'rgba(255, 99, 132, 0.6)';
    });

    charts.delinquency = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

function renderFinancialChart(data) {
    const ctx = document.getElementById('chart-financial');
    if (!ctx) return;

    const monthlyRevenue = data.monthly_revenue || [];
    const labels = monthlyRevenue.map(m => m.periodo);
    const values = monthlyRevenue.map(m => m.total_ingresos);

    charts.financial = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ingresos Mensuales ($)',
                data: values,
                fill: true,
                backgroundColor: 'rgba(153, 102, 255, 0.2)',
                borderColor: 'rgba(153, 102, 255, 1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

async function generatePDF(type) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(255, 69, 0); // #ff4500
    doc.text('SPORT CENTER ADMIN', 105, 20, { align: 'center' });

    doc.setFontSize(16);
    doc.setTextColor(44, 62, 80); // #2c3e50
    let title = '';
    let data = [];
    let headers = [];

    const dateStr = new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Fecha de reporte: ${dateStr}`, 14, 30);

    try {
        if (type === 'attendance') {
            title = 'Reporte de Asistencia (Pico)';
            const res = await api.get('/analytics/attendance');
            headers = [['Hora', 'Cantidad de Visitas']];
            data = res.peak_hours.map(p => [`${p.hora}:00`, p.visitas]);
        } else if (type === 'staff') {
            title = 'Reporte de Clases Populares';
            const res = await api.get('/analytics/classes');
            headers = [['Clase', 'Instructor', 'Inscritos', 'Ocupación (%)']];
            data = res.popular_classes.map(c => [
                c.nombre,
                c.profesor,
                c.total_inscritos,
                `${c.porcentaje_ocupacion}%`
            ]);
        } else if (type === 'delinquency') {
            title = 'Reporte de Estado de Socios';
            const res = await api.get('/analytics/members');
            headers = [['Estado', 'Cantidad']];
            data = res.members_by_status.map(s => [s.estado, s.total]);
        } else if (type === 'financial') {
            title = 'Reporte Financiero Mensual';
            const res = await api.get('/analytics/revenue');
            headers = [['Periodo', 'Ingresos Totales', 'Pagos', 'Ticket Promedio']];
            data = res.monthly_revenue.map(m => [
                m.periodo,
                `$${m.total_ingresos}`,
                m.total_pagos,
                `$${parseFloat(m.promedio_pago).toFixed(2)}`
            ]);
        }

        doc.setFontSize(18);
        doc.setTextColor(0);
        doc.text(title, 14, 40);

        // AutoTable
        doc.autoTable({
            head: headers,
            body: data,
            startY: 50,
            theme: 'grid',
            headStyles: { fillColor: [255, 69, 0] },
            alternateRowStyles: { fillColor: [245, 245, 245] }
        });

        // Save
        doc.save(`reporte_${type}_${Date.now()}.pdf`);
        showToast('Reporte generado exitosamente', 'success');

    } catch (error) {
        console.error('Error generating PDF:', error);
        showToast('Error al generar el reporte', 'error');
    }
}
