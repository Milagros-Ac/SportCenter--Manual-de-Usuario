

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

        btnCheckin.disabled = true;
        btnCheckin.innerHTML = '<i class="animate-spin mr-2" data-lucide="loader-2"></i> Procesando...';
        if (typeof lucide !== 'undefined') lucide.createIcons();


        const response = await api.post('/socios/checkin/qr', { qrData: identifier });

        showAccessResult(true, response.socio || { nombre: 'Miembro', apellido: 'Desconocido' }, response.message || 'Bienvenido');
        document.getElementById('checkin-input').value = '';

    } catch (error) {
        console.error('Check-in error:', error);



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
