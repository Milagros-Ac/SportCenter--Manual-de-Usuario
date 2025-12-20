async function loadMembresias() {

    const listContainer = document.getElementById('membresias-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando membresías...</p>';

    try {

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

    const selectPago = document.getElementById('pago-socio');
    if (selectPago) {
        const firstOption = selectPago.options[0];
        selectPago.innerHTML = '';
        selectPago.appendChild(firstOption);
        socios.forEach(s => {
            const option = document.createElement('option');
            option.value = s.id;
            option.textContent = `${s.nombre} ${s.apellido} (${s.dni})`;
            selectPago.appendChild(option);
        });
    }


    setupSocioSearch(socios);
}

function setupSocioSearch(socios) {
    const searchInput = document.getElementById('membresia-socio-search');
    const hiddenInput = document.getElementById('membresia-socio');
    const resultsDiv = document.getElementById('membresia-socio-results');

    if (!searchInput || !hiddenInput || !resultsDiv) return;


    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length < 1) {
            resultsDiv.classList.add('hidden');
            return;
        }

        const filtered = socios.filter(s =>
            s.nombre.toLowerCase().includes(query) ||
            s.apellido.toLowerCase().includes(query) ||
            String(s.dni).includes(query)
        );

        renderSearchResults(filtered);
    });


    function renderSearchResults(results) {
        resultsDiv.innerHTML = '';
        if (results.length === 0) {
            resultsDiv.innerHTML = '<div class="p-2 text-gray-500 text-sm">No se encontraron socios</div>';
        } else {
            results.forEach(s => {
                const div = document.createElement('div');
                div.className = 'p-2 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-b-0';
                div.innerHTML = `<strong>${s.nombre} ${s.apellido}</strong> <span class="text-gray-500">(${s.dni})</span>`;
                div.addEventListener('click', () => {
                    selectSocio(s);
                });
                resultsDiv.appendChild(div);
            });
        }
        resultsDiv.classList.remove('hidden');
    }


    function selectSocio(s) {
        searchInput.value = `${s.nombre} ${s.apellido}`;
        hiddenInput.value = s.id;
        resultsDiv.classList.add('hidden');
    }


    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !resultsDiv.contains(e.target)) {
            resultsDiv.classList.add('hidden');
        }
    });
}

async function handleMembresiaSubmit(event) {
    event.preventDefault();

    const socioId = document.getElementById('membresia-socio').value;
    const tipo = document.getElementById('membresia-tipo').value;
    const fechaInicio = document.getElementById('membresia-fecha-inicio').value;

    if (!socioId || !tipo || !fechaInicio) {
        showToast('Complete todos los campos', 'error');
        return;
    }

    try {

        const fechaFin = new Date(fechaInicio);
        fechaFin.setDate(fechaFin.getDate() + 30);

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


async function loadMembershipTypes() {
    const select = document.getElementById('membresia-tipo');
    if (!select) return;


    const types = ['Básica', 'Premium', 'VIP', 'Clases'];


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
