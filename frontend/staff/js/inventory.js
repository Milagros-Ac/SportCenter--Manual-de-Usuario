// Inventory & Equipment Logic

async function loadInventory() {
    const listContainer = document.getElementById('inventory-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando inventario...</p>';

    try {
        const equipment = await api.get('/equipamiento');
        renderInventory(equipment);
    } catch (error) {
        console.error('Error fetching inventory:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar inventario</p>';
    }
}

function renderInventory(equipment) {
    const listContainer = document.getElementById('inventory-list');
    if (!listContainer) return;

    if (equipment.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay equipamiento registrado</p>';
        return;
    }

    listContainer.innerHTML = equipment.map(item => `
        <div class="p-4 border border-gray-200 rounded-lg bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div class="flex-1">
                <div class="flex items-center gap-2">
                    <h4 class="font-bold text-[#2c3e50] text-lg">${item.nombre}</h4>
                    <span class="text-xs px-2 py-1 rounded-full ${getStatusColor(item.estado)}">
                        ${item.estado}
                    </span>
                </div>
                <p class="text-sm text-gray-600 mt-1">
                    <span class="font-semibold">Categoría:</span> ${item.categoria} | 
                    <span class="font-semibold">Ubicación:</span> ${item.ubicacion || 'N/A'} | 
                    <span class="font-semibold">Cantidad:</span> ${item.cantidad}
                </p>
                <p class="text-xs text-gray-400 mt-1">
                    Último Mantenimiento: ${formatDate(item.ultimo_mantenimiento) || 'N/A'}
                </p>
            </div>
            <div class="flex gap-2">
                <button onclick="openEditInventoryModal(${item.id})" 
                    class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                    <i data-lucide="edit-2" class="w-5 h-5"></i>
                </button>
                <button onclick="deleteInventoryItem(${item.id})" 
                    class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'Operativo': return 'bg-green-100 text-green-800';
        case 'En Mantenimiento': return 'bg-yellow-100 text-yellow-800';
        case 'Fuera de Servicio': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

// Modal Functions
function openAddInventoryModal() {
    const modal = document.getElementById('modal-inventory');
    const form = document.getElementById('form-inventory');
    const title = document.getElementById('modal-inventory-title');

    if (!modal || !form) return;

    form.reset();
    document.getElementById('inventory-id').value = '';
    title.textContent = 'Nuevo Equipamiento';

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

async function openEditInventoryModal(id) {
    try {
        // In a real app, we might fetch the single item details here
        // For now, we'll try to find it in the DOM or re-fetch list if needed
        // But better to fetch from API to get latest state
        // Since we don't have a get-by-id endpoint explicitly in the list I saw, 
        // I'll assume we can filter from the list or add a get endpoint.
        // Let's try to fetch all and find it for now to be safe with existing routes
        const equipment = await api.get('/equipamiento');
        const item = equipment.find(e => e.id == id);

        if (!item) {
            showToast('Item no encontrado', 'error');
            return;
        }

        const modal = document.getElementById('modal-inventory');
        const form = document.getElementById('form-inventory');
        const title = document.getElementById('modal-inventory-title');

        if (!modal || !form) return;

        document.getElementById('inventory-id').value = item.id;
        document.getElementById('inventory-nombre').value = item.nombre;
        document.getElementById('inventory-categoria').value = item.categoria;
        document.getElementById('inventory-estado').value = item.estado;
        document.getElementById('inventory-cantidad').value = item.cantidad;
        document.getElementById('inventory-ubicacion').value = item.ubicacion || '';

        // Date formatting for input type="date"
        if (item.ultimo_mantenimiento) {
            const date = new Date(item.ultimo_mantenimiento);
            document.getElementById('inventory-mantenimiento').value = date.toISOString().split('T')[0];
        }

        title.textContent = 'Editar Equipamiento';
        modal.classList.remove('hidden');
        modal.classList.add('flex');

    } catch (error) {
        console.error('Error loading item details:', error);
        showToast('Error al cargar detalles', 'error');
    }
}

function closeInventoryModal() {
    const modal = document.getElementById('modal-inventory');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleInventorySubmit(event) {
    event.preventDefault();

    const id = document.getElementById('inventory-id').value;
    const data = {
        nombre: document.getElementById('inventory-nombre').value,
        categoria: document.getElementById('inventory-categoria').value,
        estado: document.getElementById('inventory-estado').value,
        cantidad: parseInt(document.getElementById('inventory-cantidad').value),
        ubicacion: document.getElementById('inventory-ubicacion').value,
        ultimo_mantenimiento: document.getElementById('inventory-mantenimiento').value || null
    };

    try {
        if (id) {
            await api.put(`/equipamiento/${id}`, data);
            showToast('Equipamiento actualizado', 'success');
        } else {
            await api.post('/equipamiento', data);
            showToast('Equipamiento agregado', 'success');
        }
        closeInventoryModal();
        loadInventory();
    } catch (error) {
        console.error('Error saving inventory:', error);
        showToast('Error al guardar equipamiento', 'error');
    }
}

async function deleteInventoryItem(id) {
    if (!await confirmAction('¿Está seguro de eliminar este item?')) return;

    try {
        await api.delete(`/equipamiento/${id}`);
        showToast('Item eliminado', 'success');
        loadInventory();
    } catch (error) {
        console.error('Error deleting item:', error);
        showToast('Error al eliminar item', 'error');
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const btnAdd = document.getElementById('btn-add-inventory');
    if (btnAdd) btnAdd.addEventListener('click', openAddInventoryModal);

    const btnCancel = document.getElementById('btn-cancel-inventory');
    if (btnCancel) btnCancel.addEventListener('click', closeInventoryModal);

    const form = document.getElementById('form-inventory');
    if (form) form.addEventListener('submit', handleInventorySubmit);
});
