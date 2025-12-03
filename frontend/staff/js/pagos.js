async function loadPagos() {
    const listContainer = document.getElementById('pagos-list');
    if (!listContainer) return;

    listContainer.innerHTML = '<p class="text-center text-gray-500">Cargando pagos...</p>';

    try {
        const pagos = await api.get('/pagos');
        renderPagos(pagos);
        updateFinanceStats(pagos);
    } catch (error) {
        console.error('Error fetching payments:', error);
        listContainer.innerHTML = '<p class="text-center text-red-500">Error al cargar pagos</p>';
    }
}

function renderPagos(pagos) {
    const listContainer = document.getElementById('pagos-list');
    if (!listContainer) return;

    if (pagos.length === 0) {
        listContainer.innerHTML = '<p class="text-center text-gray-500">No hay pagos registrados</p>';
        return;
    }

    // Show last 20
    listContainer.innerHTML = pagos.slice(0, 20).map(p => `
        <div class="p-3 border border-gray-200 rounded bg-white flex justify-between items-center">
            <div>
                <p class="font-bold text-[#2c3e50]">${p.socio_nombre || 'Socio ID ' + p.socio_id}</p>
                <p class="text-xs text-gray-500">${formatDate(p.fecha_pago)} - ${p.metodo_pago}</p>
                <p class="text-xs text-gray-400">${p.concepto || ''}</p>
            </div>
            <div class="text-right">
                <p class="font-bold text-green-600">$${p.monto}</p>
                <span class="text-xs px-2 py-0.5 rounded ${p.estado === 'Pagado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">${p.estado}</span>
            </div>
        </div>
    `).join('');
}

function updateFinanceStats(pagos) {
    const totalEl = document.getElementById('total-recaudado');
    const countEl = document.getElementById('pagos-mes');
    const methodEl = document.getElementById('metodo-popular');

    if (!totalEl) return;

    const total = pagos.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    totalEl.textContent = formatCurrency(total);

    // Count this month
    const now = new Date();
    const thisMonth = pagos.filter(p => {
        const d = new Date(p.fecha_pago);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    countEl.textContent = thisMonth.length;

    // Popular method
    const methods = {};
    pagos.forEach(p => {
        methods[p.metodo_pago] = (methods[p.metodo_pago] || 0) + 1;
    });
    const popular = Object.keys(methods).reduce((a, b) => methods[a] > methods[b] ? a : b, '-');
    methodEl.textContent = popular;
}

async function handlePagoSubmit(event) {
    event.preventDefault();

    const data = {
        socio_id: document.getElementById('pago-socio').value,
        monto: document.getElementById('pago-monto').value,
        fecha_pago: document.getElementById('pago-fecha').value,
        metodo_pago: document.getElementById('pago-metodo').value,
        concepto: document.getElementById('pago-concepto').value,
        estado: 'Pagado'
    };

    if (!data.socio_id || !data.monto) {
        showToast('Complete los campos obligatorios', 'error');
        return;
    }

    try {
        await api.post('/pagos', data);
        showToast('Pago registrado', 'success');
        document.getElementById('form-pago').reset();
        loadPagos();
    } catch (error) {
        showToast('Error al registrar pago', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-pago');
    if (form) form.addEventListener('submit', handlePagoSubmit);

    const searchInput = document.getElementById('search-pagos');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            // Client side filter for now
            const term = e.target.value.toLowerCase();
            const items = document.querySelectorAll('#pagos-list > div');
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                item.style.display = text.includes(term) ? 'flex' : 'none';
            });
        });
    }
    const btnExport = document.getElementById('btn-export-pagos');
    if (btnExport) {
        btnExport.addEventListener('click', exportPagosPDF);
    }
});

async function exportPagosPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Header
        doc.setFontSize(18);
        doc.text('Reporte de Pagos', 14, 22);
        doc.setFontSize(11);
        doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 30);

        // Fetch all payments for the report
        const pagos = await api.get('/pagos');

        const tableData = pagos.map(p => [
            formatDate(p.fecha_pago),
            p.socio_nombre || `ID ${p.socio_id}`,
            p.concepto || '-',
            p.metodo_pago,
            `$${p.monto}`,
            p.estado
        ]);

        doc.autoTable({
            startY: 40,
            head: [['Fecha', 'Socio', 'Concepto', 'Método', 'Monto', 'Estado']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [44, 62, 80] }
        });

        doc.save('reporte_pagos.pdf');
        showToast('Reporte PDF generado', 'success');
    } catch (error) {
        console.error('Error generating PDF:', error);
        showToast('Error al generar PDF', 'error');
    }
}
