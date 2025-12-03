async function loadMembresias() {
    // Load active memberships list
    const listContainer = document.getElementById('membresias-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando membresías...</p>';

    try {
        // Assuming we have an endpoint for active memberships or we filter from socios
        // For now, let's fetch socios and filter those with active membership info if available
        // Or better, if there is a /membresias endpoint (table exists)
        // The table 'membresias' exists but it defines TYPES of memberships.
        // The assignment is in 'socios' table (tipo_membresia, fecha_vencimiento) or 'pagos'.
        // Let's assume we list socios with their membership status.
        const socios = await api.get('/socios');
        const activeMembers = socios.filter(s => s.tipo_membresia && s.estado === 'activo');

        renderMembresias(activeMembers);
        populateSocioSelects(socios);
    } catch (error) {
        console.error('Error loading memberships:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar membresías</p>';
    }
}

function renderMembresias(socios) {
    const listContainer = document.getElementById('membresias-list');
    if (!listContainer) return;

    if (socios.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay membresías activas</p>';
        return;
    }

    listContainer.innerHTML = socios.map(s => `
        <div class="p-3 border border-gray-200 rounded bg-white flex justify-between items-center">
            <div>
                <p class="font-bold text-[#2c3e50]">${s.nombre} ${s.apellido}</p>
                <p class="text-xs text-gray-500">${s.tipo_membresia} - Vence: ${formatDate(s.fecha_vencimiento)}</p>
            </div>
            <span class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Activa</span>
        </div>
    `).join('');
}

function populateSocioSelects(socios) {
    const selects = ['membresia-socio', 'pago-socio']; // IDs of selects to populate

    selects.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            // Keep first option
            const firstOption = select.options[0];
            select.innerHTML = '';
            select.appendChild(firstOption);

            socios.forEach(s => {
                const option = document.createElement('option');
                option.value = s.id;
                option.textContent = `${s.nombre} ${s.apellido} (${s.dni})`;
                select.appendChild(option);
            });
        }
    });
}

async function handleMembresiaSubmit(event) {
    event.preventDefault();

    const socioId = document.getElementById('membresia-socio').value;
    const tipo = document.getElementById('membresia-tipo').value; // This select needs options too!
    const fechaInicio = document.getElementById('membresia-fecha-inicio').value;

    if (!socioId || !tipo || !fechaInicio) {
        showToast('Complete todos los campos', 'error');
        return;
    }

    try {
        // We need to update the socio with the new membership
        // Or create a payment record? Usually assigning membership involves payment.
        // For now, let's update socio.
        // Calculate expiration based on type (assuming 30 days for now)
        const fechaFin = new Date(fechaInicio);
        fechaFin.setDate(fechaFin.getDate() + 30); // Default 30 days

        await api.put(`/socios/${socioId}`, {
            tipo_membresia: tipo,
            fecha_vencimiento: fechaFin.toISOString().split('T')[0],
            estado: 'activo'
        });

        showToast('Membresía asignada', 'success');
        document.getElementById('form-asignar-membresia').reset();
        loadMembresias();
    } catch (error) {
        showToast('Error al asignar membresía', 'error');
    }
}

// Load membership types into select
async function loadMembershipTypes() {
    const select = document.getElementById('membresia-tipo');
    if (!select) return;

    // Hardcoded for now, or fetch from /membresias if endpoint exists
    const types = ['Básica', 'Premium', 'VIP', 'Clases'];

    // Keep first option
    const firstOption = select.options[0];
    select.innerHTML = '';
    select.appendChild(firstOption);

    types.forEach(t => {
        const option = document.createElement('option');
        option.value = t;
        option.textContent = t;
        select.appendChild(option);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-asignar-membresia');
    if (form) form.addEventListener('submit', handleMembresiaSubmit);

    loadMembershipTypes();
});
