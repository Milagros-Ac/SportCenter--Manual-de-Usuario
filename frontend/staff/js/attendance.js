async function performCheckIn() {

    const input = document.getElementById('checkin-input');
    const val = input ? input.value.trim() : '';

    if (!val) {
        showToast('Ingrese un ID o DNI', 'warning');
        return;
    }

    try {

        const res = await api.get(`/socios/${val}`);

        if (res) {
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
