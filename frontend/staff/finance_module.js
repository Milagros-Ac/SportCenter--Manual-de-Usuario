// === MÓDULO DE FINANZAS ===
let allPayments = []; // Variable global para almacenar todos los pagos
let filteredPayments = []; // Pagos filtrados

// Cargar todos los pagos desde la API
async function fetchPayments() {
    const tbody = document.getElementById('payments-table-body');
    if (!tbody) return;

    // Mostrar loading
    tbody.innerHTML = `
        <tr>
            <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                <i data-lucide="loader-circle" class="w-5 h-5 inline animate-spin text-[#ff4500] mr-2"></i>
                Cargando pagos...
            </td>
        </tr>
    `;
    if (window.lucide) lucide.createIcons();

    try {
        const res = await fetch(`${API_URL}/pagos`);
        if (res.ok) {
            allPayments = await res.json();
            filteredPayments = [...allPayments]; // Inicialmente mostrar todos
            renderPayments(filteredPayments);
            calculateFinancials(filteredPayments);
        } else {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="px-6 py-4 text-center text-red-500">
                        <i data-lucide="alert-circle" class="w-5 h-5 inline mr-2"></i>
                        Error al cargar pagos
                    </td>
                </tr>
            `;
            if (window.lucide) lucide.createIcons();
        }
    } catch (error) {
        console.error('Error fetching payments:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-4 text-center text-red-500">
                    <i data-lucide="wifi-off" class="w-5 h-5 inline mr-2"></i>
                    Error de conexión
                </td>
            </tr>
        `;
        if (window.lucide) lucide.createIcons();
    }
}

// Renderizar pagos en la tabla
function renderPayments(payments) {
    const tbody = document.getElementById('payments-table-body');
    if (!tbody) return;

    if (payments.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                    <i data-lucide="inbox" class="w-8 h-8 inline mb-2 text-gray-400"></i>
                    <p>No se encontraron transacciones</p>
                </td>
            </tr>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    tbody.innerHTML = payments.map(pago => {
        const fecha = new Date(pago.fecha).toLocaleDateString('es-AR');
        const monto = `$${parseFloat(pago.monto || 0).toFixed(2)}`;

        // Determinar badge de estado
        let estadoBadge = '';
        if (pago.estado === 'completado' || pago.estado === 'pagado') {
            estadoBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Pagado</span>';
        } else if (pago.estado === 'pendiente') {
            estadoBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Pendiente</span>';
        } else {
            estadoBadge = '<span class="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Desconocido</span>';
        }

        return `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${fecha}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${pago.socio_nombre || 'N/A'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${pago.concepto || 'Mensualidad'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-600">${monto}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${pago.metodo_pago || 'Efectivo'}</td>
                <td class="px-6 py-4 whitespace-nowrap">${estadoBadge}</td>
            </tr>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

// Calcular métricas financieras
function calculateFinancials(payments) {
    let totalIncome = 0;
    let totalPending = 0;
    let totalCount = payments.length;

    payments.forEach(pago => {
        const monto = parseFloat(pago.monto || 0);
        if (pago.estado === 'completado' || pago.estado === 'pagado') {
            totalIncome += monto;
        } else if (pago.estado === 'pendiente') {
            totalPending += monto;
        }
    });

    // Actualizar UI
    const incomeEl = document.getElementById('total-income');
    const pendingEl = document.getElementById('total-pending');
    const countEl = document.getElementById('total-count');

    if (incomeEl) incomeEl.textContent = `$${totalIncome.toFixed(2)}`;
    if (pendingEl) pendingEl.textContent = `$${totalPending.toFixed(2)}`;
    if (countEl) countEl.textContent = totalCount;
}

// Filtrar pagos por mes y año
function filterPayments() {
    const monthFilter = document.getElementById('finance-month-filter')?.value;
    const yearFilter = document.getElementById('finance-year-filter')?.value;

    filteredPayments = allPayments.filter(pago => {
        const pagoDate = new Date(pago.fecha);
        const pagoMonth = pagoDate.getMonth() + 1; // 1-12
        const pagoYear = pagoDate.getFullYear();

        let matchMonth = true;
        let matchYear = true;

        if (monthFilter) {
            matchMonth = pagoMonth === parseInt(monthFilter);
        }

        if (yearFilter) {
            matchYear = pagoYear === parseInt(yearFilter);
        }

        return matchMonth && matchYear;
    });

    renderPayments(filteredPayments);
    calculateFinancials(filteredPayments);
    showToast(`Filtros aplicados: ${filteredPayments.length} transacciones encontradas`, 'success');
}

// Exportar a PDF (usando window.print)
function exportToPDF() {
    showToast('Abriendo vista de impresión...', 'info');
    setTimeout(() => {
        window.print();
    }, 500);
}

// Exportar a Excel (CSV simple)
function exportToExcel() {
    if (filteredPayments.length === 0) {
        showToast('No hay datos para exportar', 'error');
        return;
    }

    // Crear CSV
    let csv = 'Fecha,Socio,Concepto,Monto,Método,Estado\n';

    filteredPayments.forEach(pago => {
        const fecha = new Date(pago.fecha).toLocaleDateString('es-AR');
        const socio = pago.socio_nombre || 'N/A';
        const concepto = pago.concepto || 'Mensualidad';
        const monto = parseFloat(pago.monto || 0).toFixed(2);
        const metodo = pago.metodo_pago || 'Efectivo';
        const estado = pago.estado || 'Desconocido';

        csv += `${fecha},${socio},${concepto},${monto},${metodo},${estado}\n`;
    });

    // Descargar archivo
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_pagos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Reporte exportado exitosamente', 'success');
}
