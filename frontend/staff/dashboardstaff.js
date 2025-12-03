// === CONFIGURACIÓN Y VARIABLES GLOBALES ===
const API_URL = 'http://localhost:3000/api';
let allMembers = []; // Variable global para almacenar socios

// === SISTEMA DE TOAST NOTIFICATIONS ===
// === SISTEMA DE TOAST NOTIFICATIONS (SweetAlert2) ===
function showToast(message, type = 'info') {
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer)
            toast.addEventListener('mouseleave', Swal.resumeTimer)
        }
    });

    Toast.fire({
        icon: type,
        title: message
    });
}

// === HELPER PARA CONFIRMACIONES (SweetAlert2) ===
async function confirmAction(message) {
    const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, continuar',
        cancelButtonText: 'Cancelar'
    });
    return result.isConfirmed;
}

// === LÓGICA DE NAVEGACIÓN SPA ===
function switchView(viewName) {
    document.querySelectorAll('[id^="view-"]').forEach(view => {
        view.classList.add('hidden-view');
    });

    const selectedView = document.getElementById(`view-${viewName}`);
    if (selectedView) {
        selectedView.classList.remove('hidden-view');
    }

    document.querySelectorAll('.nav-link, .nav-active').forEach(link => {
        link.classList.remove('nav-active');
        link.classList.add('nav-link');
        if (link.dataset.view === viewName) {
            link.classList.add('nav-active');
            link.classList.remove('nav-link');
        }
    });

    if (viewName === 'dashboard') {
        updateDateTime();
        updateDashboardKPIs();
    }
    if (viewName === 'members') fetchMembers();
    if (viewName === 'classes') loadClasses();
    if (viewName === 'finance') loadFinance();
    if (viewName === 'staff') loadStaff();
    if (viewName === 'equipment') loadEquipment();
    if (viewName === 'crm') loadCRM();
    if (viewName === 'reports') loadAnalytics();
}

// === GESTIÓN DE FECHA Y HORA ===
function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };

    const dateElement = document.getElementById('current-date');
    const timeElement = document.getElementById('current-time');

    if (dateElement) dateElement.textContent = now.toLocaleDateString('es-AR', dateOptions);
    if (timeElement) timeElement.textContent = now.toLocaleTimeString('es-AR', timeOptions);
}

// === ACTUALIZAR KPIs DEL DASHBOARD ===
async function updateDashboardKPIs() {
    try {
        const sociosRes = await fetch(`${API_URL}/socios`);
        if (sociosRes.ok) {
            const socios = await sociosRes.json();
            const sociosActivos = socios.filter(s => s.estado === 'activo').length;
            const kpiElement = document.getElementById('kpi-active-members');
            if (kpiElement) kpiElement.textContent = sociosActivos;
        }
    } catch (error) {
        console.error('Error al actualizar KPIs:', error);
    }
}

// === GESTIÓN DE SOCIOS ===
async function fetchMembers() {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;

    membersList.innerHTML = '<p class="text-center text-gray-500">Cargando socios...</p>';

    try {
        const res = await fetch(`${API_URL}/socios`);
        if (res.ok) {
            allMembers = await res.json();
            renderFilteredMembers(allMembers);
        } else {
            membersList.innerHTML = '<p class="text-center text-red-500">Error al cargar socios</p>';
        }
    } catch (error) {
        console.error('Error fetching members:', error);
        membersList.innerHTML = '<p class="text-center text-red-500">Error de conexión</p>';
    }
}

function renderFilteredMembers(members) {
    const membersList = document.getElementById('membersList');
    if (!membersList) return;

    if (members.length === 0) {
        membersList.innerHTML = '<p class="text-center text-gray-500">No se encontraron socios</p>';
        return;
    }

    membersList.innerHTML = members.map(member => `
        <div class="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-white">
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
                                class="text-indigo-600 hover:text-[#ff4500] text-xs font-medium">Editar</button>
                        <button onclick="deleteMember(${member.id})" 
                                class="text-red-600 hover:text-red-800 text-xs font-medium">Eliminar</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

function filterMembers() {
    const searchTerm = document.getElementById('search-members').value.toLowerCase();
    const filtered = allMembers.filter(member => {
        const fullName = `${member.nombre} ${member.apellido}`.toLowerCase();
        return fullName.includes(searchTerm) || member.dni.includes(searchTerm);
    });
    renderFilteredMembers(filtered);
}

// Agregar nuevo socio (FIXED)
async function addMember(event) {
    event.preventDefault();

    const nombreCompletoEl = document.getElementById('new_member_name');
    const dniEl = document.getElementById('new_member_dni');
    const tipoEl = document.getElementById('new_member_type');

    if (!nombreCompletoEl || !dniEl || !tipoEl) {
        console.error('Elementos del formulario de socio no encontrados');
        return;
    }

    const nombreCompleto = nombreCompletoEl.value.trim();
    const dni = dniEl.value.trim();
    const tipo_membresia = tipoEl.value;

    const partesNombre = nombreCompleto.split(' ');
    const nombre = partesNombre[0] || '';
    const apellido = partesNombre.slice(1).join(' ') || '';
    const email = `${dni}@socio.com`; // Generar email por defecto

    if (!nombre || !dni) {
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
                telefono: '',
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
            const errorData = await res.json();
            showToast(errorData.message || 'Error al agregar socio', 'error');
        }
    } catch (error) {
        console.error('Error adding member:', error);
        showToast('Error de conexión', 'error');
    }
}

function openEditMemberModal(member) {
    document.getElementById('edit_member_id').value = member.id;
    document.getElementById('edit_member_name').value = member.nombre;
    document.getElementById('edit_member_lastname').value = member.apellido;
    document.getElementById('edit_member_dni').value = member.dni;
    document.getElementById('edit_member_email').value = member.email || '';
    document.getElementById('edit_member_phone').value = member.telefono || '';
    document.getElementById('edit_member_status').value = member.estado || 'activo';
    document.getElementById('edit-member-modal').classList.remove('hidden');
}

async function updateMember(event) {
    event.preventDefault();
    const id = document.getElementById('edit_member_id').value;
    const data = {
        nombre: document.getElementById('edit_member_name').value,
        apellido: document.getElementById('edit_member_lastname').value,
        dni: document.getElementById('edit_member_dni').value,
        email: document.getElementById('edit_member_email').value,
        telefono: document.getElementById('edit_member_phone').value,
        estado: document.getElementById('edit_member_status').value
    };

    try {
        const res = await fetch(`${API_URL}/socios/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            showToast('Socio actualizado', 'success');
            document.getElementById('edit-member-modal').classList.add('hidden');
            fetchMembers();
        } else {
            showToast('Error al actualizar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function deleteMember(id) {
    if (!await confirmAction('¿Eliminar socio?')) return;
    try {
        const res = await fetch(`${API_URL}/socios/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Socio eliminado', 'success');
            fetchMembers();
        } else {
            showToast('Error al eliminar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

// === GESTIÓN DE CLASES ===
async function loadClasses() {
    const tbody = document.getElementById('classes-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Cargando clases...</td></tr>';

    try {
        const res = await fetch(`${API_URL}/clases`);
        if (res.ok) {
            const clases = await res.json();
            if (clases.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">No hay clases</td></tr>';
                return;
            }
            tbody.innerHTML = clases.map(c => `
                <tr>
                    <td class="px-6 py-4 text-[#ff4500] font-medium">${c.nombre}</td>
                    <td class="px-6 py-4">${c.horario || 'N/A'}</td>
                    <td class="px-6 py-4">${c.dias_semana || c.dias || 'N/A'}</td>
                    <td class="px-6 py-4">${c.instructor_nombre || c.instructor_id || 'N/A'}</td>
                    <td class="px-6 py-4">${c.cupo_maximo || 'Ilimitado'}</td>
                    <td class="px-6 py-4">
                        <button onclick='openEditClassModal(${JSON.stringify(c).replace(/'/g, "&#39;")})' class="text-blue-600 mr-2">Editar</button>
                        <button onclick="deleteClass(${c.id})" class="text-red-600">Eliminar</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-red-500">Error al cargar clases</td></tr>';
        }
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-red-500">Error de conexión</td></tr>';
    }
}

// Agregar clase (FIXED)
async function addClass(event) {
    event.preventDefault();

    const nombreEl = document.getElementById('class_name');
    const horaInicioEl = document.getElementById('class_time_start');
    const horaFinEl = document.getElementById('class_time_end');
    const diasEl = document.getElementById('class_days');
    const instructorEl = document.getElementById('class_instructor');
    const capacidadEl = document.getElementById('class_capacity');

    if (!nombreEl || !horaInicioEl || !horaFinEl || !diasEl || !capacidadEl) {
        console.error('Elementos del formulario de clase no encontrados');
        return;
    }

    const nombre = nombreEl.value.trim();
    const horaInicio = horaInicioEl.value;
    const horaFin = horaFinEl.value;
    const dias_semana = diasEl.value.trim();
    const instructor = instructorEl ? instructorEl.value.trim() : '';
    const capacidad = capacidadEl.value;

    try {
        const res = await fetch(`${API_URL}/clases`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre,
                descripcion: instructor ? `Instructor: ${instructor}` : '',
                hora_inicio: horaInicio,
                hora_fin: horaFin,
                dias_semana,
                capacidad: parseInt(capacidad) || null,
                estado: 'activa'
            })
        });

        if (res.ok) {
            showToast('Clase creada', 'success');
            document.getElementById('add-class-modal').classList.add('hidden');
            document.getElementById('add-class-form').reset();
            loadClasses();
        } else {
            const errorData = await res.json();
            showToast(errorData.message || 'Error al crear clase', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

function openEditClassModal(clase) {
    document.getElementById('edit_class_id').value = clase.id;
    document.getElementById('edit_class_name').value = clase.nombre;
    if (clase.horario && clase.horario.includes(' - ')) {
        const [start, end] = clase.horario.split(' - ');
        document.getElementById('edit_class_time_start').value = start.trim();
        document.getElementById('edit_class_time_end').value = end.trim();
    }
    document.getElementById('edit_class_days').value = clase.dias_semana || clase.dias || 'Lunes';
    document.getElementById('edit_class_capacity').value = clase.cupo_maximo || '';
    document.getElementById('edit-class-modal').classList.remove('hidden');
}

async function updateClass(event) {
    event.preventDefault();
    const id = document.getElementById('edit_class_id').value;
    const start = document.getElementById('edit_class_time_start').value;
    const end = document.getElementById('edit_class_time_end').value;

    const data = {
        nombre: document.getElementById('edit_class_name').value,
        horario: `${start} - ${end}`,
        dias_semana: document.getElementById('edit_class_days').value,
        cupo_maximo: document.getElementById('edit_class_capacity').value,
        estado: 'activa'
    };

    try {
        const res = await fetch(`${API_URL}/clases/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            showToast('Clase actualizada', 'success');
            document.getElementById('edit-class-modal').classList.add('hidden');
            loadClasses();
        } else {
            showToast('Error al actualizar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function deleteClass(id) {
    if (!await confirmAction('¿Eliminar clase?')) return;
    try {
        const res = await fetch(`${API_URL}/clases/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Clase eliminada', 'success');
            loadClasses();
        } else {
            showToast('Error al eliminar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

// === GESTIÓN DE STAFF ===
async function loadStaff() {
    const tbody = document.getElementById('staff-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4">Cargando staff...</td></tr>';

    try {
        const res = await fetch(`${API_URL}/staff`);
        if (res.ok) {
            const staffList = await res.json();
            if (staffList.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4">No hay staff</td></tr>';
                return;
            }
            tbody.innerHTML = staffList.map(s => `
                <tr>
                    <td class="px-6 py-4">${s.nombre}</td>
                    <td class="px-6 py-4">${s.email}</td>
                    <td class="px-6 py-4">${s.rol}</td>
                    <td class="px-6 py-4">${s.estado || 'activo'}</td>
                    <td class="px-6 py-4">
                        <button onclick="checkInStaff(${s.id}, '${s.nombre}')" class="text-green-600 mr-2">Check-In</button>
                        <button onclick="checkOutStaff(${s.id}, '${s.nombre}')" class="text-orange-600">Check-Out</button>
                    </td>
                    <td class="px-6 py-4">
                        <button onclick="deleteStaff(${s.id})" class="text-red-600">Eliminar</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-red-500">Error al cargar staff</td></tr>';
        }
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-red-500">Error de conexión</td></tr>';
    }
}

// Agregar Staff (FIXED)
async function addStaff(event) {
    event.preventDefault();

    const nombreEl = document.getElementById('staff_name');
    const emailEl = document.getElementById('staff_email');
    const rolEl = document.getElementById('staff_role');

    if (!nombreEl || !emailEl || !rolEl) {
        console.error('Elementos del formulario de staff no encontrados');
        return;
    }

    const nombre = nombreEl.value.trim();
    const email = emailEl.value.trim();
    const rol = rolEl.value.trim();
    const password = '123456';

    try {
        const res = await fetch(`${API_URL}/staff`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, password, rol })
        });

        if (res.ok) {
            showToast('Staff agregado', 'success');
            document.getElementById('add-staff-modal').classList.add('hidden');
            document.getElementById('add-staff-form').reset();
            loadStaff();
        } else {
            const errorData = await res.json();
            showToast(errorData.message || 'Error al agregar staff', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function deleteStaff(id) {
    if (!await confirmAction('¿Eliminar staff?')) return;
    try {
        const res = await fetch(`${API_URL}/staff/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Staff eliminado', 'success');
            loadStaff();
        } else {
            showToast('Error al eliminar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function checkInStaff(id, name) {
    if (!await confirmAction(`¿Check-in para ${name}?`)) return;
    try {
        const res = await fetch(`${API_URL}/staff-attendance/check-in`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_id: id })
        });
        if (res.ok) {
            showToast('Entrada registrada', 'success');
            loadStaff();
        } else {
            showToast('Error al registrar entrada', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function checkOutStaff(id, name) {
    if (!await confirmAction(`¿Check-out para ${name}?`)) return;
    try {
        const res = await fetch(`${API_URL}/staff-attendance/check-out`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_id: id })
        });
        if (res.ok) {
            showToast('Salida registrada', 'success');
            loadStaff();
        } else {
            showToast('Error al registrar salida', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

// === GESTIÓN DE EQUIPAMIENTO ===
async function loadEquipment() {
    const tbody = document.getElementById('equipment-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Cargando equipamiento...</td></tr>';

    try {
        const res = await fetch(`${API_URL}/equipamiento`);
        if (res.ok) {
            const equipos = await res.json();
            if (equipos.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">No hay equipamiento</td></tr>';
                return;
            }
            tbody.innerHTML = equipos.map(e => `
                <tr>
                    <td class="px-6 py-4 font-medium">${e.nombre}</td>
                    <td class="px-6 py-4">${e.categoria}</td>
                    <td class="px-6 py-4">${e.estado}</td>
                    <td class="px-6 py-4">${e.cantidad}</td>
                    <td class="px-6 py-4">
                        <button onclick='openEditEquipmentModal(${JSON.stringify(e).replace(/'/g, "&#39;")})' class="text-blue-600 mr-2">Editar</button>
                        <button onclick="deleteEquipment(${e.id})" class="text-red-600">Eliminar</button>
                    </td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-red-500">Error al cargar equipamiento</td></tr>';
        }
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-red-500">Error de conexión</td></tr>';
    }
}

// Agregar Equipamiento (FIXED)
async function addEquipment(event) {
    event.preventDefault();

    const nombreEl = document.getElementById('equip_name');
    const categoriaEl = document.getElementById('equip_category');
    const cantidadEl = document.getElementById('equip_quantity');
    const estadoEl = document.getElementById('equip_status');

    if (!nombreEl || !categoriaEl || !cantidadEl || !estadoEl) {
        console.error('Elementos del formulario de equipamiento no encontrados');
        return;
    }

    const nombre = nombreEl.value.trim();
    const categoria = categoriaEl.value;
    const cantidad = cantidadEl.value;
    const estado = estadoEl.value;

    try {
        const res = await fetch(`${API_URL}/equipamiento`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre,
                categoria,
                cantidad: parseInt(cantidad) || 1,
                estado,
                ubicacion: '',
                fecha_adquisicion: null, // FIXED: Renamed from fecha_compra
                proximo_mantenimiento: null
            })
        });

        if (res.ok) {
            showToast('Equipo agregado', 'success');
            document.getElementById('add-equipment-modal').classList.add('hidden');
            document.getElementById('add-equipment-form').reset();
            loadEquipment();
        } else {
            const errorData = await res.json();
            showToast(errorData.message || 'Error al agregar equipo', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

function openEditEquipmentModal(item) {
    document.getElementById('edit_equip_id').value = item.id;
    document.getElementById('edit_equip_name').value = item.nombre;
    document.getElementById('edit_equip_category').value = item.categoria;
    document.getElementById('edit_equip_quantity').value = item.cantidad;
    document.getElementById('edit_equip_status').value = item.estado;
    document.getElementById('edit-equipment-modal').classList.remove('hidden');
}

async function updateEquipment(event) {
    event.preventDefault();
    const id = document.getElementById('edit_equip_id').value;
    const data = {
        nombre: document.getElementById('edit_equip_name').value,
        categoria: document.getElementById('edit_equip_category').value,
        cantidad: document.getElementById('edit_equip_quantity').value,
        estado: document.getElementById('edit_equip_status').value
    };

    try {
        const res = await fetch(`${API_URL}/equipamiento/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            showToast('Equipo actualizado', 'success');
            document.getElementById('edit-equipment-modal').classList.add('hidden');
            loadEquipment();
        } else {
            showToast('Error al actualizar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

async function deleteEquipment(id) {
    if (!await confirmAction('¿Eliminar equipo?')) return;
    try {
        const res = await fetch(`${API_URL}/equipamiento/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Equipo eliminado', 'success');
            loadEquipment();
        } else {
            showToast('Error al eliminar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

// === GESTIÓN DE FINANZAS ===
async function loadFinance() {
    const tbody = document.getElementById('payments-table-body');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4">Cargando pagos...</td></tr>';

    try {
        const res = await fetch(`${API_URL}/pagos`);
        if (res.ok) {
            const pagos = await res.json();
            if (pagos.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4">No hay pagos</td></tr>';
                return;
            }
            tbody.innerHTML = pagos.slice(0, 20).map(p => `
                <tr>
                    <td class="px-6 py-4">${new Date(p.fecha_pago).toLocaleDateString()}</td>
                    <td class="px-6 py-4">${p.socio_nombre || 'N/A'}</td>
                    <td class="px-6 py-4 font-bold text-green-600">$${p.monto}</td>
                    <td class="px-6 py-4">${p.estado}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-red-500">Error al cargar pagos</td></tr>';
        }
    } catch (error) {
        console.error(error);
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-red-500">Error de conexión</td></tr>';
    }
}

function exportFinanceToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Reporte de Finanzas", 14, 10);

    const table = document.querySelector('#payments-table-body').closest('table');

    doc.autoTable({
        html: table,
        startY: 20,
        theme: 'grid',
        headStyles: { fillColor: [255, 69, 0] }
    });

    doc.save('reporte_finanzas.pdf');
}
// Función para exportar a Excel (CSV)
function exportFinanceToExcel() {
    const table = document.getElementById('payments-table-body').closest('table');
    let csv = [];
    const rows = table.querySelectorAll('tr');

    for (const row of rows) {
        const cols = row.querySelectorAll('td, th');
        const rowData = [];
        for (const col of cols) {
            // Comillas para manejar espacios y comas dentro de las celdas
            rowData.push('"' + col.innerText.replace(/"/g, '""') + '"');
        }
        csv.push(rowData.join(','));
    }

    // Crear el archivo Blob con BOM para que Excel reconozca tildes y ñ
    const csvFile = new Blob(['\ufeff' + csv.join('\n')], { type: 'text/csv;charset=utf-8;' });

    // Crear enlace de descarga temporal
    const downloadLink = document.createElement('a');
    downloadLink.download = 'reporte_finanzas.csv';
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
}


// === CRM ===
async function loadCRM() {
    const container = document.getElementById('crm-content');
    if (!container) return;

    // Renderizar formulario simple
    container.innerHTML = `
        <div class="p-6 bg-white rounded shadow">
            <h3 class="text-xl font-bold mb-4">Enviar Mensaje</h3>
            <form id="crm-message-form" class="space-y-4">
                <select id="crm_canal" class="w-full p-2 border rounded">
                    <option value="email">Email</option>
                    <option value="whatsapp">WhatsApp</option>
                </select>
                <textarea id="crm_mensaje" class="w-full p-2 border rounded" rows="4" placeholder="Mensaje..."></textarea>
                <button type="submit" class="btn-primary px-4 py-2 rounded">Enviar</button>
            </form>
        </div>
    `;
    document.getElementById('crm-message-form').addEventListener('submit', sendCRMMessage);
}

async function sendCRMMessage(event) {
    event.preventDefault();
    const canal = document.getElementById('crm_canal').value;
    const mensaje = document.getElementById('crm_mensaje').value;

    try {
        const res = await fetch(`${API_URL}/crm/dashboard/send-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ canal, mensaje, destinatarios: 'todos' })
        });
        if (res.ok) {
            showToast('Mensaje enviado', 'success');
            document.getElementById('crm_mensaje').value = '';
        } else {
            showToast('Error al enviar', 'error');
        }
    } catch (error) {
        console.error(error);
        showToast('Error de conexión', 'error');
    }
}

// === ANALYTICS ===
async function loadAnalytics() {
    // Placeholder
    console.log('Loading analytics...');
}

// === CHECK-IN ===
async function performCheckIn() {
    const dniInput = document.getElementById('dni-input');
    const dni = dniInput.value.trim();
    if (!dni) return;

    const resultBlock = document.getElementById('access-result');
    resultBlock.classList.remove('hidden');
    resultBlock.innerHTML = '<p class="text-center">Verificando...</p>';

    try {
        const res = await fetch(`${API_URL}/socios/${dni}`);
        if (res.ok) {
            const socio = await res.json();
            resultBlock.innerHTML = `
                <div class="p-3 bg-green-100 border border-green-500 rounded text-green-800">
                    <p class="font-bold">ACCESO PERMITIDO</p>
                    <p>${socio.nombre} ${socio.apellido}</p>
                </div>
            `;
        } else {
            resultBlock.innerHTML = `
                <div class="p-3 bg-red-100 border border-red-500 rounded text-red-800">
                    <p class="font-bold">ACCESO DENEGADO</p>
                    <p>Socio no encontrado</p>
                </div>
            `;
        }
        setTimeout(() => {
            dniInput.value = '';
            resultBlock.classList.add('hidden');
        }, 3000);
    } catch (error) {
        console.error(error);
        resultBlock.innerHTML = '<p class="text-red-500">Error de conexión</p>';
    }
}

// === INICIALIZACIÓN ===
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    fetchMembers();

    // Navigation
    document.querySelectorAll('[data-view]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(e.currentTarget.dataset.view);
        });
    });

    // Modals
    const setupModal = (openId, closeId, modalId, formId, submitHandler) => {
        const openBtn = document.getElementById(openId);
        const closeBtn = document.getElementById(closeId); // Note: close buttons in HTML might be just buttons with onclick
        const modal = document.getElementById(modalId);
        const form = document.getElementById(formId);

        if (openBtn) openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
        // Close buttons usually handled by onclick in HTML, but we can add listener if ID exists
        if (form) form.addEventListener('submit', submitHandler);
    };

    setupModal('open-add-member-modal', null, 'add-member-modal', 'add-member-form', addMember);
    setupModal('open-add-class-modal', null, 'add-class-modal', 'add-class-form', addClass);
    setupModal('open-add-staff-modal', null, 'add-staff-modal', 'add-staff-form', addStaff);
    setupModal('open-add-equipment-modal', null, 'add-equipment-modal', 'add-equipment-form', addEquipment);

    // Edit Forms
    const editMemberForm = document.getElementById('edit-member-form');
    if (editMemberForm) editMemberForm.addEventListener('submit', updateMember);

    const editClassForm = document.getElementById('edit-class-form');
    if (editClassForm) editClassForm.addEventListener('submit', updateClass);

    const editEquipmentForm = document.getElementById('edit-equipment-form');
    if (editEquipmentForm) editEquipmentForm.addEventListener('submit', updateEquipment);

    // Check-in
    const btnCheckin = document.getElementById('btn-checkin');
    if (btnCheckin) btnCheckin.addEventListener('click', performCheckIn);

    const dniInput = document.getElementById('dni-input');
    if (dniInput) {
        dniInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') performCheckIn();
        });
    }

    // Search
    const searchInput = document.getElementById('search-members');
    if (searchInput) searchInput.addEventListener('input', filterMembers);

    // Logout
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            if (confirm('¿Cerrar sesión?')) window.location.href = '../staff/loginstaff.html';
        });
    }

    // Export PDF
    const btnExportPdf = document.getElementById('btn-export-pdf');
    if (btnExportPdf) {
        btnExportPdf.addEventListener('click', exportFinanceToPDF);
    }
    // Export Excel
    const btnExportExcel = document.getElementById('btn-export-excel');
    if (btnExportExcel) {
        btnExportExcel.addEventListener('click', exportFinanceToExcel);
    }

    console.log('Dashboard initialized');
    switchView('dashboard');
});
