async function performCheckIn() {
    // Note: I need to ensure the HTML has these IDs
    const input = document.getElementById('checkin-input');
    const val = input ? input.value.trim() : '';

    if (!val) {
        showToast('Ingrese un ID o DNI', 'warning');
        return;
    }

    try {
        // Try to find socio by DNI or ID
        // Assuming endpoint /socios/:id_or_dni works or we search
        // The previous code used /socios/:dni
        const res = await api.get(`/socios/${val}`);

        if (res) { // Assuming API returns object if found, or throws if 404
            // Show success modal or toast
            // Since we don't have a dedicated result area in the new HTML design explicitly for result details 
            // (except maybe a modal or toast), I'll use SweetAlert
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: '¡Bienvenido!',
                    text: `${res.nombre} ${res.apellido}`,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            } else {
                showToast(`Bienvenido ${res.nombre} ${res.apellido}`, 'success');
            }

            // Log visit (if backend has endpoint)
            // await api.post('/visitas', { socio_id: res.id });

            if (input) input.value = '';
        }
    } catch (error) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Acceso Denegado',
                text: 'Socio no encontrado o inactivo',
                icon: 'error',
                timer: 2000,
                showConfirmButton: false
            });
        } else {
            showToast('Socio no encontrado', 'error');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const btnCheckin = document.getElementById('btn-checkin');
    if (btnCheckin) btnCheckin.addEventListener('click', performCheckIn);

    const input = document.getElementById('checkin-input');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performCheckIn();
        });
    }
});
