async function loadEntrenadores() {
    const listContainer = document.getElementById('entrenadores-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando staff...</p>';

    try {
        const staff = await api.get('/staff');
        renderEntrenadores(staff);
    } catch (error) {
        console.error('Error fetching staff:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar staff</p>';
    }
}

function renderEntrenadores(staffList) {
    const listContainer = document.getElementById('entrenadores-list');
    if (!listContainer) return;

    if (staffList.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay staff registrado</p>';
        return;
    }

    listContainer.innerHTML = staffList.map(s => `
        <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white flex justify-between items-center">
            <div>
                <h4 class="font-bold text-lg text-[#2c3e50]">${s.nombre}</h4>
                <p class="text-sm text-gray-600">${s.email}</p>
                <p class="text-sm text-gray-600">Rol: ${s.rol}</p>
                <p class="text-sm text-gray-600">Estado: <span class="${s.estado === 'activo' ? 'text-green-600' : 'text-gray-600'}">${s.estado || 'Activo'}</span></p>
            </div>
            <div class="flex space-x-2">
                <button onclick="checkInStaff(${s.id}, '${s.nombre}')" class="text-green-600 hover:text-green-800 p-2" title="Check-In">
                    <i data-lucide="log-in" class="w-5 h-5"></i>
                </button>
                <button onclick="checkOutStaff(${s.id}, '${s.nombre}')" class="text-orange-600 hover:text-orange-800 p-2" title="Check-Out">
                    <i data-lucide="log-out" class="w-5 h-5"></i>
                </button>
                <button onclick="deleteStaff(${s.id})" class="text-red-600 hover:text-red-800 p-2" title="Eliminar">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

async function handleEntrenadorSubmit(event) {
    event.preventDefault();

    const data = {
        nombre: document.getElementById('entrenador-nombre').value + ' ' + document.getElementById('entrenador-apellido').value,
        email: document.getElementById('entrenador-email').value,
        rol: document.getElementById('entrenador-especialidad').value || 'staff',
        // password: '...' // Backend might generate one or we need to ask
        password: 'password123' // Default
    };

    try {
        await api.post('/staff', data);
        showToast('Staff agregado', 'success');
        document.getElementById('modal-entrenador').classList.add('hidden');
        document.getElementById('form-entrenador').reset();
        loadEntrenadores();
    } catch (error) {
        showToast(error.message || 'Error al agregar staff', 'error');
    }
}

async function deleteStaff(id) {
    if (await confirmAction('¿Eliminar miembro del staff?')) {
        try {
            await api.delete(`/staff/${id}`);
            showToast('Staff eliminado', 'success');
            loadEntrenadores();
        } catch (error) {
            showToast('Error al eliminar', 'error');
        }
    }
}

async function checkInStaff(id, name) {
    try {
        await api.post('/staff-attendance/check-in', { staff_id: id });
        showToast(`Entrada registrada para ${name}`, 'success');
    } catch (error) {
        showToast('Error al registrar entrada', 'error');
    }
}

async function checkOutStaff(id, name) {
    try {
        await api.post('/staff-attendance/check-out', { staff_id: id });
        showToast(`Salida registrada para ${name}`, 'success');
    } catch (error) {
        showToast('Error al registrar salida', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const btnAdd = document.getElementById('btn-add-entrenador');
    if (btnAdd) {
        btnAdd.addEventListener('click', () => {
            document.getElementById('modal-entrenador').classList.remove('hidden');
        });
    }

    const form = document.getElementById('form-entrenador');
    if (form) form.addEventListener('submit', handleEntrenadorSubmit);

    const btnCancel = document.getElementById('btn-cancel-entrenador');
    if (btnCancel) {
        btnCancel.addEventListener('click', () => {
            document.getElementById('modal-entrenador').classList.add('hidden');
        });
    }
});
