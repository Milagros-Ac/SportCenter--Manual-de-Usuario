// CRM & Marketing Logic

// --- Templates ---
async function loadTemplates() {
    const listContainer = document.getElementById('templates-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando plantillas...</p>';

    try {
        const templates = await api.get('/crm/templates');
        renderTemplates(templates);
    } catch (error) {
        console.error('Error fetching templates:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar plantillas</p>';
    }
}

function renderTemplates(templates) {
    const listContainer = document.getElementById('templates-list');
    if (!listContainer) return;

    if (templates.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay plantillas creadas</p>';
        return;
    }

    listContainer.innerHTML = templates.map(t => `
        <div class="p-4 border border-gray-200 rounded-lg bg-white flex justify-between items-center">
            <div>
                <h4 class="font-bold text-[#2c3e50]">${t.nombre}</h4>
                <p class="text-sm text-gray-600 truncate max-w-md">${t.contenido}</p>
                <span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded mt-1 inline-block">
                    Canal: ${t.canal || 'Todos'}
                </span>
            </div>
            <div class="flex gap-2">
                <button onclick="openEditTemplateModal(${t.id})" 
                    class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Editar">
                    <i data-lucide="edit-2" class="w-5 h-5"></i>
                </button>
                <button onclick="deleteTemplate(${t.id})" 
                    class="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Eliminar">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `).join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// --- Campaigns ---
async function sendCampaign(event) {
    event.preventDefault();

    const btn = document.getElementById('btn-send-campaign');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="animate-spin mr-2"></i> Enviando...';

    const data = {
        canal: document.getElementById('campaign-channel').value,
        destinatarios: document.getElementById('campaign-audience').value,
        mensaje: document.getElementById('campaign-message').value,
        asunto: document.getElementById('campaign-subject').value || 'Información Importante'
    };

    try {
        await api.post('/crm/send', data);
        showToast('Campaña enviada con éxito', 'success');
        document.getElementById('form-campaign').reset();
        loadHistory(); // Refresh history
    } catch (error) {
        console.error('Error sending campaign:', error);
        showToast('Error al enviar campaña', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// --- History ---
async function loadHistory() {
    const listContainer = document.getElementById('history-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando historial...</p>';

    try {
        const history = await api.get('/crm/history');
        renderHistory(history);
    } catch (error) {
        console.error('Error fetching history:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar historial</p>';
    }
}

function renderHistory(history) {
    const listContainer = document.getElementById('history-list');
    if (!listContainer) return;

    if (history.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay mensajes enviados</p>';
        return;
    }

    listContainer.innerHTML = `
        <table class="w-full text-sm text-left">
            <thead class="bg-gray-50 text-gray-700 font-bold">
                <tr>
                    <th class="p-3">Fecha</th>
                    <th class="p-3">Canal</th>
                    <th class="p-3">Destinatarios</th>
                    <th class="p-3">Mensaje</th>
                    <th class="p-3">Estado</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
                ${history.map(h => `
                    <tr class="hover:bg-gray-50">
                        <td class="p-3">${formatDate(h.fecha_envio)}</td>
                        <td class="p-3 capitalize">${h.canal}</td>
                        <td class="p-3 capitalize">${h.destinatarios}</td>
                        <td class="p-3 truncate max-w-xs" title="${h.mensaje}">${h.mensaje}</td>
                        <td class="p-3">
                            <span class="px-2 py-1 rounded-full text-xs ${getStatusColorCRM(h.estado)}">
                                ${h.estado}
                            </span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function getStatusColorCRM(status) {
    switch (status) {
        case 'enviado': return 'bg-green-100 text-green-800';
        case 'pendiente': return 'bg-yellow-100 text-yellow-800';
        case 'error': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

// --- Template Modal ---
function openAddTemplateModal() {
    const modal = document.getElementById('modal-template');
    const form = document.getElementById('form-template');
    if (!modal || !form) return;

    form.reset();
    document.getElementById('template-id').value = '';
    document.getElementById('modal-template-title').textContent = 'Nueva Plantilla';

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeTemplateModal() {
    const modal = document.getElementById('modal-template');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function handleTemplateSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('template-id').value;
    const data = {
        nombre: document.getElementById('template-name').value,
        contenido: document.getElementById('template-content').value,
        canal: document.getElementById('template-channel').value
    };

    try {
        if (id) {
            await api.put(`/crm/templates/${id}`, data);
            showToast('Plantilla actualizada', 'success');
        } else {
            await api.post('/crm/templates', data);
            showToast('Plantilla creada', 'success');
        }
        closeTemplateModal();
        loadTemplates();
    } catch (error) {
        console.error('Error saving template:', error);
        showToast('Error al guardar plantilla', 'error');
    }
}

async function deleteTemplate(id) {
    if (!confirm('¿Eliminar esta plantilla?')) return;
    try {
        await api.delete(`/crm/templates/${id}`);
        showToast('Plantilla eliminada', 'success');
        loadTemplates();
    } catch (error) {
        console.error('Error deleting template:', error);
        showToast('Error al eliminar plantilla', 'error');
    }
}

async function openEditTemplateModal(id) {
    // Fetch details logic similar to inventory
    // For now assuming we can get it from list or fetch
    try {
        const templates = await api.get('/crm/templates');
        const t = templates.find(item => item.id == id);
        if (!t) return;

        document.getElementById('template-id').value = t.id;
        document.getElementById('template-name').value = t.nombre;
        document.getElementById('template-content').value = t.contenido;
        document.getElementById('template-channel').value = t.canal || '';

        document.getElementById('modal-template-title').textContent = 'Editar Plantilla';

        const modal = document.getElementById('modal-template');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    } catch (error) {
        console.error(error);
    }
}

// --- Tabs Logic ---
function switchCRMTab(tabName) {
    // Hide all tab contents
    ['templates', 'campaigns', 'history'].forEach(t => {
        document.getElementById(`crm-tab-${t}`).classList.add('hidden');
        document.getElementById(`btn-tab-${t}`).classList.remove('border-b-2', 'border-[#ff4500]', 'text-[#ff4500]');
        document.getElementById(`btn-tab-${t}`).classList.add('text-gray-500');
    });

    // Show selected
    document.getElementById(`crm-tab-${tabName}`).classList.remove('hidden');
    document.getElementById(`btn-tab-${tabName}`).classList.add('border-b-2', 'border-[#ff4500]', 'text-[#ff4500]');
    document.getElementById(`btn-tab-${tabName}`).classList.remove('text-gray-500');

    // Load data
    if (tabName === 'templates') loadTemplates();
    if (tabName === 'history') loadHistory();
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // Tabs listeners
    ['templates', 'campaigns', 'history'].forEach(t => {
        const btn = document.getElementById(`btn-tab-${t}`);
        if (btn) btn.addEventListener('click', () => switchCRMTab(t));
    });

    // Template Modal
    const btnAddTpl = document.getElementById('btn-add-template');
    if (btnAddTpl) btnAddTpl.addEventListener('click', openAddTemplateModal);

    const btnCancelTpl = document.getElementById('btn-cancel-template');
    if (btnCancelTpl) btnCancelTpl.addEventListener('click', closeTemplateModal);

    const formTpl = document.getElementById('form-template');
    if (formTpl) formTpl.addEventListener('submit', handleTemplateSubmit);

    // Campaign Form
    const formCamp = document.getElementById('form-campaign');
    if (formCamp) formCamp.addEventListener('submit', sendCampaign);
});
