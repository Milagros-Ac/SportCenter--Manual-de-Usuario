document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
});

function loadSettings() {
    console.log('Loading settings...');

    const remindersToggle = document.getElementById('toggle-notifications-reminders');
    const paymentsToggle = document.getElementById('toggle-notifications-payments');

    if (remindersToggle) {
        const savedReminders = localStorage.getItem('settings_reminders');
        if (savedReminders !== null) {
            remindersToggle.checked = savedReminders === 'true';
        }

        remindersToggle.addEventListener('change', (e) => {
            localStorage.setItem('settings_reminders', e.target.checked);
            showToast('Preferencia de recordatorios guardada', 'success');
        });
    }

    if (paymentsToggle) {
        const savedPayments = localStorage.getItem('settings_payments');
        if (savedPayments !== null) {
            paymentsToggle.checked = savedPayments === 'true';
        }

        paymentsToggle.addEventListener('change', (e) => {
            localStorage.setItem('settings_payments', e.target.checked);
            showToast('Preferencia de pagos guardada', 'success');
        });
    }


    const btnMemberships = document.getElementById('btn-settings-memberships');
    if (btnMemberships) {
        btnMemberships.addEventListener('click', () => {

            Swal.fire({
                title: 'Tipos de Membresía',
                html: `
                    <ul class="text-left">
                        <li><strong>Básica:</strong> Acceso a gimnasio</li>
                        <li><strong>Premium:</strong> Gimnasio + Clases</li>
                        <li><strong>VIP:</strong> Todo incluido + Spa</li>
                    </ul>
                    <br>
                    <p class="text-sm text-gray-500">La edición de planes estará disponible próximamente.</p>
                `,
                icon: 'info'
            });
        });
    }

    const btnClasses = document.getElementById('btn-settings-classes');
    if (btnClasses) {
        btnClasses.addEventListener('click', () => {
            Swal.fire({
                title: 'Categorías de Clases',
                html: `
                    <ul class="text-left">
                        <li>Funcional</li>
                        <li>Yoga</li>
                        <li>Spinning</li>
                        <li>Musculación</li>
                    </ul>
                    <br>
                    <p class="text-sm text-gray-500">La edición de categorías estará disponible próximamente.</p>
                `,
                icon: 'info'
            });
        });
    }

    const btnRoles = document.getElementById('btn-settings-roles');
    if (btnRoles) {
        btnRoles.addEventListener('click', () => {
            Swal.fire({
                title: 'Gestión de Roles',
                text: 'Solo el administrador principal puede modificar roles y permisos.',
                icon: 'warning'
            });
        });
    }
}
