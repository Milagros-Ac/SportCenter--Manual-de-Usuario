// Archivo temporal para copiar el código correcto de switchView
function switchView(viewName) {
    // Ocultar todas las vistas
    document.querySelectorAll('[id^="view-"]').forEach(view => {
        view.classList.add('hidden-view');
        view.setAttribute('aria-hidden', 'true');
    });

    // Mostrar la vista solicitada
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) {
        targetView.classList.remove('hidden-view');
        targetView.setAttribute('aria-hidden', 'false');
    }

    // Actualizar estado de navegación
    navList.querySelectorAll('a').forEach(link => {
        link.classList.remove('nav-active');
        link.classList.add('nav-link');
        if (link.getAttribute('data-view') === viewName) {
            link.classList.add('nav-active');
            link.classList.remove('nav-link');
        }
    });

    // Cerrar sidebar en móvil
    if (window.innerWidth < 768 && sidebar.classList.contains('sidebar-open')) {
        sidebar.classList.remove('sidebar-open');
        sidebar.classList.add('-translate-x-full');
    }

    // Re-render icons
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
    }

    // Cargar datos específicos de la vista
    if (viewName === 'dashboard') loadDashboardStats();
    if (viewName === 'members') {
        fetchMembers();
        if (typeof loadMembresias === 'function') loadMembresias();
    }
    if (viewName === 'classes') loadClases();
    if (viewName === 'staff') loadEntrenadores();
    if (viewName === 'finance') loadPagos();
}
