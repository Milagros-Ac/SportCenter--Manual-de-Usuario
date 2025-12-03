document.addEventListener('DOMContentLoaded', () => {
    // Initialize Dashboard
    updateDateTime();
    loadDashboardStats();

    // Initial load of data for the current view
    // Default view is dashboard

    // Set up auto-refresh for date time
    setInterval(updateDateTime, 60000);
});

async function loadDashboardStats() {
    // Update KPIs
    try {
        const socios = await api.get('/socios');
        const activos = socios.filter(s => s.estado === 'activo').length;
        const nuevos = socios.filter(s => {
            const date = new Date(s.fecha_alta); // Assuming fecha_alta exists
            const now = new Date();
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        }).length;

        updateKPI('kpi-socios-activos', activos);
        updateKPI('kpi-nuevos', nuevos);

        // Morosos and Reservas would need their own logic/endpoints
        updateKPI('kpi-morosos', 0); // Placeholder
        updateKPI('kpi-reservas', 0); // Placeholder

    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function updateKPI(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}
