// === GESTIÓN DE STAFF ===

// Agregar nuevo staff
async function addStaff(event) {
    event.preventDefault();

    const nombre = document.getElementById('staff_nombre').value.trim();
    const email = document.getElementById('staff_email').value.trim();
    const password = document.getElementById('staff_password').value;
    const rol = document.getElementById('staff_rol').value;

    if (!nombre || !email || !password || !rol) {
        showToast('Todos los campos son obligatorios', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/staff`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, email, password, rol })
        });

        if (res.ok) {
            showToast('Staff agregado exitosamente', 'success');
            document.getElementById('add-staff-modal').classList.add('hidden');
            document.getElementById('add-staff-form').reset();
            loadStaff();
        } else {
            const error = await res.json();
            showToast(`Error: ${error.message || 'No se pudo agregar el staff'}`, 'error');
        }
    } catch (error) {
        console.error('Error al agregar staff:', error);
        showToast('Error de conexión', 'error');
    }
}

// Eliminar staff
async function deleteStaff(id) {
    if (!confirm('¿Estás seguro de eliminar este miembro del staff?')) return;

    try {
        const res = await fetch(`${API_URL}/staff/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Staff eliminado exitosamente', 'success');
            loadStaff();
        } else {
            showToast('Error al eliminar staff', 'error');
        }
    } catch (error) {
        console.error('Error deleting staff:', error);
        showToast('Error de conexión', 'error');
    }
}

// Check-In de staff
async function checkInStaff(staffId, staffName) {
    if (!confirm(`¿Registrar entrada de ${staffName}?`)) return;

    try {
        const res = await fetch(`${API_URL}/staff-attendance/check-in`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_id: staffId })
        });

        const data = await res.json();

        if (res.ok) {
            showToast(`Entrada registrada: ${data.hora_entrada}`, 'success');
            loadStaff();
        } else {
            showToast(data.message || 'Error al registrar entrada', 'error');
        }
    } catch (error) {
        console.error('Error al registrar entrada:', error);
        showToast('Error de conexión', 'error');
    }
}

// Check-Out de staff
async function checkOutStaff(staffId, staffName) {
    if (!confirm(`¿Registrar salida de ${staffName}?`)) return;

    try {
        const res = await fetch(`${API_URL}/staff-attendance/check-out`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_id: staffId })
        });

        const data = await res.json();

        if (res.ok) {
            showToast(`Salida registrada: ${data.hora_salida}`, 'success');
            loadStaff();
        } else {
            showToast(data.message || 'Error al registrar salida', 'error');
        }
    } catch (error) {
        console.error('Error al registrar salida:', error);
        showToast('Error de conexión', 'error');
    }
}
