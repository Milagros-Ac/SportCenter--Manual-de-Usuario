let dashboardCharts = {};

document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    loadDashboardStats();

    setInterval(updateDateTime, 60000);
});

async function loadDashboardStats() {
    try {
        const [metrics, revenueData, memberData] = await Promise.all([
            api.get('/analytics/metrics'),
            api.get('/analytics/revenue'),
            api.get('/analytics/members')
        ]);

        updateKPI('kpi-socios-activos', metrics.active_members || 0);
        updateKPI('kpi-reservas', metrics.visits_today || 0);

        const socios = await api.get('/socios');
        const nuevos = socios.filter(s => {
            const date = new Date(s.fecha_alta || s.fecha_inscripcion);
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        }).length;
        updateKPI('kpi-nuevos', nuevos);

        const morosos = socios.filter(s => s.estado === 'Suspendido' || s.estado === 'Inactivo').length;
        updateKPI('kpi-morosos', morosos);

        renderIncomeChart(revenueData);
        renderMembershipChart(memberData);

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function renderIncomeChart(data) {
    const ctx = document.getElementById('chart-income');
    if (!ctx) return;

    if (dashboardCharts.income) {
        dashboardCharts.income.destroy();
    }

    const monthlyRevenue = data.monthly_revenue || [];
    const labels = monthlyRevenue.map(m => m.periodo);
    const values = monthlyRevenue.map(m => m.total_ingresos);

    dashboardCharts.income = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ingresos Mensuales ($)',
                data: values,
                fill: true,
                backgroundColor: 'rgba(255, 69, 0, 0.1)',
                borderColor: '#ff4500',
                tension: 0.4,
                pointBackgroundColor: '#ff4500'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

function renderMembershipChart(data) {
    const ctx = document.getElementById('chart-memberships');
    if (!ctx) return;

    if (dashboardCharts.membership) {
        dashboardCharts.membership.destroy();
    }

    const membersByType = data.members_by_type || [];
    const labels = membersByType.map(m => m.tipo_membresia);
    const values = membersByType.map(m => m.total);

    dashboardCharts.membership = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#ff4500',
                    '#2c3e50',
                    '#95a5a6',
                    '#e74c3c'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { boxWidth: 12 }
                }
            },
            cutout: '70%'
        }
    });
}

function updateKPI(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}
