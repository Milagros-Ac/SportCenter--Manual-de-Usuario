// === GESTIÓN DE SOCIOS ===

// Cargar todos los socios
async function fetchMembers() {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;

    membersList.innerHTML = `
        <div class="text-center py-8">
            <i data-lucide="loader-circle" class="w-12 h-12 mx-auto text-[#ff4500] animate-spin mb-3"></i>
            <p class="text-gray-500">Cargando socios...</p>
        </div>
    `;
    if (window.lucide) lucide.createIcons();

    try {
        const res = await fetch(`${API_URL}/socios`);
        if (res.ok) {
            allMembers = await res.json();
            renderFilteredMembers(allMembers);
        } else {
            membersList.innerHTML = `
                <div class="text-center py-8">
                    <i data-lucide="alert-circle" class="w-12 h-12 mx-auto text-red-500 mb-3"></i>
                    <p class="text-red-500">Error al cargar socios</p>
                </div>
            `;
            if (window.lucide) lucide.createIcons();
        }
    } catch (error) {
        console.error('Error fetching members:', error);
        membersList.innerHTML = `
            <div class="text-center py-8">
                <i data-lucide="wifi-off" class="w-12 h-12 mx-auto text-red-500 mb-3"></i>
                <p class="text-red-500">Error de conexión</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
    }
}

// Renderizar socios filtrados
function renderFilteredMembers(members) {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;

    if (members.length === 0) {
        membersList.innerHTML = `
            <div class="text-center py-8">
                <i data-lucide="search-x" class="w-16 h-16 mx-auto text-gray-400 mb-3"></i>
                <p class="text-gray-500">No se encontraron socios</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    membersList.innerHTML = members.map(member => `
        <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
            <div class="flex justify-between items-start">
                <div>
                    <h4 class="font-bold text-lg text-[#2c3e50]">${member.nombre} ${member.apellido}</h4>
                    <p class="text-sm text-gray-600">DNI: ${member.dni}</p>
                    <p class="text-sm text-gray-600">Email: ${member.email || 'N/A'}</p>
                    <p class="text-sm text-gray-600">Teléfono: ${member.telefono || 'N/A'}</p>
                </div>
                <div class="flex flex-col items-end space-y-2">
                    <span class="px-3 py-1 rounded-full text-xs font-semibold ${member.estado === 'activo' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${member.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </span>
                    <div class="flex space-x-2">
                        <button onclick='openEditMemberModal(${JSON.stringify(member).replace(/'/g, "&#39;")})' 
                                class="text-indigo-600 hover:text-[#ff4500] text-xs font-medium">
                            Editar
                        </button>
                        <button onclick="deleteMember(${member.id})" 
                                class="text-red-600 hover:text-red-800 text-xs font-medium">
                            Eliminar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

// Filtrar socios
function filterMembers(searchTerm = '') {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;

    if (!searchTerm || searchTerm === '') {
        if (allMembers && allMembers.length > 0) {
            renderFilteredMembers(allMembers);
        }
        return;
    }

    const filtered = allMembers.filter(member => {
        const nombre = (member.nombre || '').toString().toLowerCase().trim();
        const apellido = (member.apellido || '').toString().toLowerCase().trim();
        const dni = (member.dni || '').toString().trim();
        const email = (member.email || '').toString().toLowerCase().trim();
        const fullName = `${nombre} ${apellido}`.trim();

        return nombre.includes(searchTerm) ||
            apellido.includes(searchTerm) ||
            dni.includes(searchTerm) ||
            email.includes(searchTerm) ||
            fullName.includes(searchTerm);
    });

    renderFilteredMembers(filtered);
}

// Agregar nuevo socio
async function addMember(event) {
    event.preventDefault();

    const nombre = document.getElementById('new_member_name').value.trim();
    const apellido = document.getElementById('new_member_lastname').value.trim();
    const dni = document.getElementById('new_member_dni').value.trim();
    const email = document.getElementById('new_member_email').value.trim();
    const telefono = document.getElementById('new_member_phone').value.trim();
    const tipo_membresia = document.getElementById('new_member_type').value;

    if (!nombre || !apellido || !dni) {
        showToast('Por favor complete los campos obligatorios', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/socios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre,
                apellido,
                dni,
                email,
                telefono,
                tipo_membresia,
                password: dni
            })
        });

        if (res.ok) {
            showToast('Socio agregado exitosamente', 'success');
            document.getElementById('add-member-modal').classList.add('hidden');
            document.getElementById('add-member-form').reset();
            fetchMembers();
        } else {
            showToast('Error al agregar socio', 'error');
        }
    } catch (error) {
        console.error('Error adding member:', error);
        showToast('Error de conexión', 'error');
    }
}

// Abrir modal de edición
function openEditMemberModal(member) {
    document.getElementById('edit_member_id').value = member.id;
    document.getElementById('edit_member_name').value = member.nombre;
    document.getElementById('edit_member_lastname').value = member.apellido;
    document.getElementById('edit_member_dni').value = member.dni;
    document.getElementById('edit_member_email').value = member.email || '';
    document.getElementById('edit_member_phone').value = member.telefono || '';
    document.getElementById('edit_member_type').value = member.tipo_membresia || 'mensual';
    document.getElementById('edit_member_status').value = member.estado || 'activo';
    document.getElementById('edit-member-modal').classList.remove('hidden');
}

// Actualizar socio
async function updateMember(event) {
    event.preventDefault();

    const id = document.getElementById('edit_member_id').value;
    const nombre = document.getElementById('edit_member_name').value.trim();
    const apellido = document.getElementById('edit_member_lastname').value.trim();
    const dni = document.getElementById('edit_member_dni').value.trim();
    const email = document.getElementById('edit_member_email').value.trim();
    const telefono = document.getElementById('edit_member_phone').value.trim();
    const tipo_membresia = document.getElementById('edit_member_type').value;
    const estado = document.getElementById('edit_member_status').value;

    try {
        const res = await fetch(`${API_URL}/socios/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre,
                apellido,
                dni,
                email,
                telefono,
                tipo_membresia,
                estado
            })
        });

        if (res.ok) {
            showToast('Socio actualizado exitosamente', 'success');
            document.getElementById('edit-member-modal').classList.add('hidden');
            fetchMembers();
        } else {
            showToast('Error al actualizar socio', 'error');
        }
    } catch (error) {
        console.error('Error updating member:', error);
        showToast('Error de conexión', 'error');
    }
}

// Eliminar socio
async function deleteMember(id) {
    if (!confirm('¿Estás seguro de eliminar este socio?')) return;

    try {
        const res = await fetch(`${API_URL}/socios/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Socio eliminado exitosamente', 'success');
            fetchMembers();
        } else {
            showToast('Error al eliminar socio', 'error');
        }
    } catch (error) {
        console.error('Error deleting member:', error);
        showToast('Error de conexión', 'error');
    }
}
