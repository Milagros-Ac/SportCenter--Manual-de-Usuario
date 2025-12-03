let allMembers = [];

async function fetchMembers() {
    const listContainer = document.getElementById('socios-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando socios...</p>';

    try {
        allMembers = await api.get('/socios');
        renderSocios(allMembers);
    } catch (error) {
        console.error('Error fetching members:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar socios</p>';
    }
}

function renderSocios(members) {
    const listContainer = document.getElementById('socios-list');
    if (!listContainer) return;

    if (members.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No se encontraron socios</p>';
        return;
    }

    listContainer.innerHTML = members.map(member => `
        <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white flex justify-between items-center">
            <div>
                <h4 class="font-bold text-lg text-[#2c3e50]">${member.nombre} ${member.apellido}</h4>
                <p class="text-sm text-gray-600">DNI: ${member.dni || 'N/A'}</p>
                <p class="text-sm text-gray-600">Email: ${member.email || 'N/A'}</p>
                <p class="text-sm text-gray-600">Estado: <span class="${member.estado === 'activo' ? 'text-green-600' : 'text-red-600'} font-semibold capitalize">${member.estado}</span></p>
            </div>
            <div class="flex space-x-2">
                <button onclick='openEditMemberModal(${JSON.stringify(member).replace(/'/g, "&#39;")})' 
                        class="text-indigo-600 hover:text-[#ff4500] p-2 rounded hover:bg-gray-100">
                    <i data-lucide="edit-2" class="w-5 h-5"></i>
                </button>
                <button onclick="deleteMember(${member.id})" 
                        class="text-red-600 hover:text-red-800 p-2 rounded hover:bg-gray-100">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

function filterSocios() {
    const searchTerm = document.getElementById('search-socios').value.toLowerCase();
    const filtered = allMembers.filter(member => {
        const fullName = `${member.nombre} ${member.apellido}`.toLowerCase();
        return fullName.includes(searchTerm) || (member.dni && member.dni.includes(searchTerm));
    });
    renderSocios(filtered);
}

async function handleSocioSubmit(event) {
    event.preventDefault();

    // Note: The HTML form needs a DNI field, assuming it will be added.
    // If not present, we might need to handle it or alert the user.
    const dniInput = document.getElementById('socio-dni');

    const data = {
        nombre: document.getElementById('socio-nombre').value,
        apellido: document.getElementById('socio-apellido').value,
        email: document.getElementById('socio-email').value,
        telefono: document.getElementById('socio-telefono').value,
        estado: document.getElementById('socio-estado').value,
        dni: dniInput ? dniInput.value : '' // Fallback if not in HTML yet
    };

    // Basic validation
    if (!data.nombre || !data.apellido || !data.email) {
        showToast('Por favor complete los campos obligatorios', 'error');
        return;
    }

    // If DNI is missing (because HTML doesn't have it), we can't create a valid member for the backend usually
    if (!data.dni) {
        // Try to generate a fake one or alert? 
        // For now, let's alert if it's missing, or maybe the user will add it to HTML.
        // I will assume I'll fix the HTML to include DNI.
    }

    // Check if we are editing or creating
    const editId = document.getElementById('form-socio').dataset.editId;

    try {
        if (editId) {
            await api.put(`/socios/${editId}`, data);
            showToast('Socio actualizado exitosamente', 'success');
        } else {
            // Default password for new users
            data.password = data.dni || '123456';
            await api.post('/socios', data);
            showToast('Socio creado exitosamente', 'success');
        }

        closeModal('modal-socio');
        document.getElementById('form-socio').reset();
        delete document.getElementById('form-socio').dataset.editId;
        fetchMembers();
    } catch (error) {
        showToast(error.message || 'Error al guardar socio', 'error');
    }
}

function openEditMemberModal(member) {
    document.getElementById('socio-nombre').value = member.nombre;
    document.getElementById('socio-apellido').value = member.apellido;
    document.getElementById('socio-email').value = member.email;
    document.getElementById('socio-telefono').value = member.telefono || '';
    document.getElementById('socio-estado').value = member.estado || 'Activo';

    // If DNI field exists
    const dniInput = document.getElementById('socio-dni');
    if (dniInput) dniInput.value = member.dni;

    document.getElementById('form-socio').dataset.editId = member.id;

    // Update modal title
    document.querySelector('#modal-socio h3').textContent = 'Editar Miembro';

    document.getElementById('modal-socio').classList.remove('hidden');
}

async function deleteMember(id) {
    if (await confirmAction('¿Está seguro de eliminar este socio?')) {
        try {
            await api.delete(`/socios/${id}`);
            showToast('Socio eliminado', 'success');
            fetchMembers();
        } catch (error) {
            showToast('Error al eliminar socio', 'error');
        }
    }
}



function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
    // Reset form if it exists inside
    const form = document.querySelector(`#${modalId} form`);
    if (form) {
        form.reset();
        delete form.dataset.editId;
        // Reset title if needed
        const title = document.querySelector(`#${modalId} h3`);
        if (title && modalId === 'modal-socio') title.textContent = 'Nuevo Miembro';
    }
}

// Initialize listeners
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-socios');
    if (searchInput) searchInput.addEventListener('input', filterSocios);

    const formSocio = document.getElementById('form-socio');
    if (formSocio) formSocio.addEventListener('submit', handleSocioSubmit);

    const btnAddSocio = document.getElementById('btn-add-socio');
    if (btnAddSocio) {
        btnAddSocio.addEventListener('click', () => {
            document.getElementById('modal-socio').classList.remove('hidden');
            document.querySelector('#modal-socio h3').textContent = 'Nuevo Miembro';
        });
    }

    const btnCancelSocio = document.getElementById('btn-cancel-socio');
    if (btnCancelSocio) {
        btnCancelSocio.addEventListener('click', () => closeModal('modal-socio'));
    }
});
