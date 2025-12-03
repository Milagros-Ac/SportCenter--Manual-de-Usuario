// Access Control Logic

document.addEventListener('DOMContentLoaded', () => {
    const btnCheckin = document.getElementById('btn-checkin');
    const btnQrScan = document.getElementById('btn-qr-scan');
    const inputCheckin = document.getElementById('checkin-input');

    if (btnCheckin) {
        btnCheckin.addEventListener('click', () => {
            const identifier = inputCheckin.value.trim();
            if (identifier) {
                handleCheckIn(identifier);
            } else {
                showToast('Por favor ingrese un ID o DNI', 'error');
            }
        });
    }

    if (btnQrScan) {
        btnQrScan.addEventListener('click', simulateQRScan);
    }

    // Allow Enter key in input
    if (inputCheckin) {
        inputCheckin.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const identifier = inputCheckin.value.trim();
                if (identifier) handleCheckIn(identifier);
            }
        });
    }
});

async function handleCheckIn(identifier) {
    const btnCheckin = document.getElementById('btn-checkin');
    const originalText = btnCheckin.innerHTML;

    try {
        // Show loading state
        btnCheckin.disabled = true;
        btnCheckin.innerHTML = '<i class="animate-spin mr-2" data-lucide="loader-2"></i> Procesando...';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        // Call API
        // Note: This endpoint might need to be created on the backend. 
        // For now, we assume it exists or we mock it if it fails.
        const response = await api.post('/access/checkin', { identifier });

        showAccessResult(true, response.member || { nombre: 'Miembro', apellido: 'Desconocido' }, response.message || 'Bienvenido');
        document.getElementById('checkin-input').value = '';

    } catch (error) {
        console.error('Check-in error:', error);

        // If 404 or 403, show denied
        // We can simulate a successful response for testing if the backend isn't ready
        // UNCOMMENT FOR TESTING WITHOUT BACKEND:
        /*
        if (identifier === '123') {
             showAccessResult(true, { nombre: 'Juan', apellido: 'Pérez', estado: 'Activo' }, 'Bienvenido al club');
             return;
        }
        */

        showAccessResult(false, null, error.message || 'Acceso Denegado');
    } finally {
        btnCheckin.disabled = false;
        btnCheckin.innerHTML = originalText;
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

function simulateQRScan() {
    Swal.fire({
        title: 'Escanear QR',
        text: 'Simulando cámara... Ingrese el código del QR:',
        input: 'text',
        inputPlaceholder: 'Código QR detectado',
        showCancelButton: true,
        confirmButtonText: 'Simular Escaneo',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#ff4500'
    }).then((result) => {
        if (result.isConfirmed && result.value) {
            handleCheckIn(result.value);
        }
    });
}

function showAccessResult(allowed, member, message) {
    if (allowed) {
        Swal.fire({
            icon: 'success',
            title: '¡Acceso Permitido!',
            html: `
                <div class="text-center">
                    <h3 class="text-xl font-bold text-gray-800">${member.nombre} ${member.apellido}</h3>
                    <p class="text-green-600 font-medium mt-2">${message}</p>
                    <div class="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                        <p class="text-sm text-gray-600">Membresía: <span class="font-bold">Activa</span></p>
                        <p class="text-sm text-gray-600">Vencimiento: <span class="font-bold">30/12/2025</span></p>
                    </div>
                </div>
            `,
            timer: 3000,
            showConfirmButton: false,
            background: '#ffffff',
            iconColor: '#27ae60'
        });
    } else {
        Swal.fire({
            icon: 'error',
            title: 'Acceso Denegado',
            text: message,
            confirmButtonColor: '#e74c3c',
            background: '#fff5f5'
        });
    }
}
