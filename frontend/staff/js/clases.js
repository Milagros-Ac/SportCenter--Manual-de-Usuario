async function loadClasses() {
    const listContainer = document.getElementById('clases-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando clases...</p>';

    try {
        const clases = await api.get('/clases');
        renderClases(clases);
    } catch (error) {
        console.error('Error fetching classes:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar clases</p>';
    }
}

function renderClases(clases) {
    const listContainer = document.getElementById('clases-list');
    if (!listContainer) return;

    if (clases.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay clases registradas</p>';
        return;
    }

    listContainer.innerHTML = clases.map(clase => `
        <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white flex justify-between items-center">
            <div>
                <h4 class="font-bold text-lg text-[#ff4500]">${clase.nombre}</h4>
                <p class="text-sm text-gray-600"><i data-lucide="user" class="w-4 h-4 inline mr-1"></i> ${clase.instructor_nombre || clase.profesor || 'Sin instructor'}</p>
                <p class="text-sm text-gray-600"><i data-lucide="clock" class="w-4 h-4 inline mr-1"></i> ${clase.horario || 'Horario no definido'}</p>
                <p class="text-sm text-gray-600"><i data-lucide="calendar" class="w-4 h-4 inline mr-1"></i> ${clase.dias_semana || clase.dias || 'Días no definidos'}</p>
                <p class="text-sm text-gray-600"><i data-lucide="users" class="w-4 h-4 inline mr-1"></i> Cupo: ${clase.cupo_actual || 0} / ${clase.cupo_maximo || 'Ilimitado'}</p>
            </div>
            <div class="flex space-x-2">
                <button onclick='openEditClassModal(${JSON.stringify(clase).replace(/'/g, "&#39;")})' 
                        class="text-indigo-600 hover:text-[#ff4500] p-2 rounded hover:bg-gray-100">
                    <i data-lucide="edit-2" class="w-5 h-5"></i>
                </button>
                <button onclick="deleteClass(${clase.id})" 
                        class="text-red-600 hover:text-red-800 p-2 rounded hover:bg-gray-100">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

async function handleClassSubmit(event) {
    event.preventDefault();

    // Note: HTML has datetime-local, but backend might expect separate fields or a string
    const horarioInput = document.getElementById('clase-horario').value;
    // For simplicity, let's just send what we have and adapt backend or frontend as needed.
    // The backend `create_clases_table` has `horario` VARCHAR(100).

    const data = {
        nombre: document.getElementById('clase-nombre').value,
        profesor: document.getElementById('clase-entrenador').options[document.getElementById('clase-entrenador').selectedIndex]?.text || '',
        horario: horarioInput.replace('T', ' '), // Simple format
        cupo_maximo: document.getElementById('clase-capacidad').value,
        dias: 'Lunes, Miércoles, Viernes' // Placeholder, HTML needs a days selector
    };

    const editId = document.getElementById('form-clase').dataset.editId;

    try {
        if (editId) {
            await api.put(`/clases/${editId}`, data);
            showToast('Clase actualizada', 'success');
        } else {
            await api.post('/clases', data);
            showToast('Clase creada', 'success');
        }

        document.getElementById('modal-clase').classList.add('hidden');
        document.getElementById('form-clase').reset();
        delete document.getElementById('form-clase').dataset.editId;
        loadClasses();
    } catch (error) {
        showToast(error.message || 'Error al guardar clase', 'error');
    }
}

function openEditClassModal(clase) {
    document.getElementById('clase-nombre').value = clase.nombre;
    document.getElementById('clase-capacidad').value = clase.cupo_maximo;
    // Set other fields...

    document.getElementById('form-clase').dataset.editId = clase.id;
    document.getElementById('modal-clase').classList.remove('hidden');
}

async function deleteClass(id) {
    if (await confirmAction('¿Eliminar clase?')) {
        try {
            await api.delete(`/clases/${id}`);
            showToast('Clase eliminada', 'success');
            loadClasses();
        } catch (error) {
            showToast('Error al eliminar clase', 'error');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const btnAddClase = document.getElementById('btn-add-clase');
    if (btnAddClase) {
        btnAddClase.addEventListener('click', () => {
            document.getElementById('modal-clase').classList.remove('hidden');
        });
    }

    const formClase = document.getElementById('form-clase');
    if (formClase) formClase.addEventListener('submit', handleClassSubmit);

    const btnCancelClase = document.getElementById('btn-cancel-clase');
    if (btnCancelClase) {
        btnCancelClase.addEventListener('click', () => {
            document.getElementById('modal-clase').classList.add('hidden');
        });
    }
});
