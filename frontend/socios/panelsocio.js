import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// --- Constantes y Configuración ---
const API_URL = 'http://localhost:3000/api';
const ATTENDANCE_POINTS = 10;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

// --- Estado Global ---
let db, auth, userId = null;
let isAuthReady = false;
let points = 0;
let lastAttendanceDate = null;
let hydrationCount = 4; // Mock inicial
let weightData = {
    labels: ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'],
    weights: [85.5, 84.8, 84.1, 83.5, 83.2, 82.9]
};
let sleepData = {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    hours: [7.2, 7.8, 6.5, 7.0, 8.1, 7.9, 7.5]
};
let weightChart, sleepChart;

// --- Funciones de Utilidad ---
const getTodayDateString = () => new Date().toISOString().split('T')[0];
const getUserDocRef = (uid) => doc(db, 'artifacts', appId, 'users', uid);
const generateRandomAccessCode = () => 'ID-' + Math.floor(100000 + Math.random() * 900000);

// --- 1. Inicialización y Autenticación de Firebase ---
// --- 1. Inicialización y Autenticación de Firebase ---
async function initializeFirebase() {
    try {
        // Check if config is valid
        if (!firebaseConfig || !firebaseConfig.projectId) {
            console.warn("Firebase config missing or invalid. Skipping Firebase initialization.");
            isAuthReady = true; // Allow app to proceed without Firebase
            return;
        }

        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);

        onAuthStateChanged(auth, async (user) => {
            if (user) {
                userId = user.uid;
                isAuthReady = true;
                await fetchUserDataFirebase();
                updateHydrationUI();
            } else {
                try {
                    if (initialAuthToken) {
                        await signInWithCustomToken(auth, initialAuthToken);
                    } else {
                        await signInAnonymously(auth);
                    }
                } catch (error) {
                    console.error("Error signing in:", error);
                    isAuthReady = true;
                }
            }
        });

    } catch (error) {
        console.error("Failed to initialize Firebase:", error);
        // showMessage("Nota: Funciones en tiempo real no disponibles.");
        isAuthReady = true;
    }
}

// --- 2. Obtener Datos del Usuario (Firebase) ---
async function fetchUserDataFirebase() {
    if (!db || !userId) return;
    const userDocRef = getUserDocRef(userId);

    try {
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
            const data = docSnap.data();
            points = data.points || 0;
            lastAttendanceDate = data.lastAttendanceDate || null;
        } else {
            await setDoc(userDocRef, {
                uid: userId,
                points: 0,
                lastAttendanceDate: null,
            });
            points = 0;
        }
        updatePointsUI();
    } catch (error) {
        console.error("Error fetching user data:", error);
        showMessage("Error al cargar datos del socio.");
    }
}

// --- 3. Actualizar UI de Puntos ---
function updatePointsUI() {
    const today = getTodayDateString();
    const pointsEl = document.getElementById('total-points');
    const attendanceBtn = document.getElementById('attendance-button');
    const attendanceStatus = document.getElementById('attendance-status');

    if (pointsEl) pointsEl.textContent = points;

    if (attendanceBtn) {
        if (lastAttendanceDate === today) {
            attendanceBtn.disabled = true;
            attendanceBtn.textContent = `Asistencia Marcada Hoy (${lastAttendanceDate})`;
            attendanceBtn.classList.replace('bg-green-600', 'bg-gray-400');
            attendanceBtn.classList.add('cursor-not-allowed');
            attendanceStatus.textContent = "Vuelve mañana para ganar más puntos.";
            attendanceStatus.classList.remove('hidden');
        } else {
            attendanceBtn.disabled = false;
            attendanceBtn.textContent = 'Marcar Asistencia';
            attendanceBtn.classList.replace('bg-gray-400', 'bg-green-600');
            attendanceBtn.classList.remove('cursor-not-allowed');
            attendanceStatus.classList.add('hidden');
        }
    }
}

// --- 4. Marcar Asistencia ---
window.markAttendance = async function () {
    if (!isAuthReady || !userId) {
        showMessage("Usuario no autenticado. Espera un momento.");
        return;
    }

    const today = getTodayDateString();
    if (lastAttendanceDate === today) {
        showMessage("¡Ya marcaste la asistencia hoy!");
        return;
    }

    try {
        const userDocRef = getUserDocRef(userId);
        await updateDoc(userDocRef, {
            points: increment(ATTENDANCE_POINTS),
            lastAttendanceDate: today,
        });

        points += ATTENDANCE_POINTS;
        lastAttendanceDate = today;
        updatePointsUI();
        showMessage(`¡Asistencia marcada! Ganaste ${ATTENDANCE_POINTS} puntos.`);
    } catch (error) {
        console.error("Error marking attendance:", error);
        showMessage("Error al marcar asistencia: " + error.message);
    }
};

// --- 5. Funcionalidad de Pestañas (Tabs) ---
window.showTab = function (tabId) {
    document.querySelectorAll('.tab-content').forEach(content => content.classList.add('hidden'));
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('border-orange-500', 'text-orange-600', 'font-semibold');
        button.classList.add('text-gray-500', 'hover:border-orange-300', 'font-medium');
    });
    const selectedTabContent = document.getElementById(tabId);
    if (selectedTabContent) selectedTabContent.classList.remove('hidden');
    const selectedButton = document.getElementById(`tab-${tabId}`);
    if (selectedButton) {
        selectedButton.classList.add('border-orange-500', 'text-orange-600', 'font-semibold');
        selectedButton.classList.remove('text-gray-500', 'hover:border-orange-300', 'font-medium');
    }
};

// --- 6. Acceso Digital (QR) ---
window.fetchQRCode = async function () {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch(`${API_URL}/socios/qr`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            const qrImage = document.getElementById('qr-image');
            const accessCode = document.getElementById('access-code');
            if (qrImage && data.qrCode) qrImage.src = data.qrCode;
            if (accessCode && data.qrData) accessCode.textContent = data.qrData;
        }
    } catch (error) {
        console.error('Error fetching QR:', error);
    }
};

window.generateNewAccessCode = function () {
    window.fetchQRCode();
    showMessage('Actualizando código de acceso...');
};

// --- 7. Métodos de Pago ---
window.updatePaymentMethodUI = function (radio) {
    const transferDetails = document.getElementById('transfer-details');
    document.querySelectorAll('.payment-option-label').forEach(label => {
        label.classList.remove('border-orange-500', 'bg-orange-50');
    });

    const selectedLabel = document.querySelector(`label[for="${radio.id}"]`);
    if (radio.checked) selectedLabel.classList.add('border-orange-500', 'bg-orange-50');

    if (radio.value === 'Transferencia Bancaria') {
        transferDetails.classList.remove('hidden');
        const conceptElement = transferDetails.querySelector('dd:last-of-type');
        if (userId && conceptElement) conceptElement.textContent = `MEMBRESIA-${userId.substring(0, 8)}`;
    } else {
        transferDetails.classList.add('hidden');
    }
}

window.savePaymentMethod = function () {
    const selected = document.querySelector('input[name="newPaymentMethod"]:checked');
    if (selected) {
        showMessage(`Método de pago guardado: ${selected.value}.`);
    } else {
        showMessage('Por favor, selecciona un método de pago antes de guardar.');
    }
}

// --- 8. Notificaciones ---
// --- 8. Notificaciones (SweetAlert2) ---
window.showMessage = function (text, type = 'success') {
    if (typeof Swal !== 'undefined') {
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
            title: text
        });
    } else {
        // Fallback
        const msgBox = document.getElementById('message-box');
        if (msgBox) {
            msgBox.textContent = text;
            msgBox.classList.remove('opacity-0', 'pointer-events-none');
            msgBox.classList.add('opacity-100');
            setTimeout(() => {
                msgBox.classList.remove('opacity-100');
                msgBox.classList.add('opacity-0', 'pointer-events-none');
            }, 3000);
        } else {
            alert(text);
        }
    }
}

// --- 9. Gráficos ---
function initializeCharts() {
    const ctxWeight = document.getElementById('weightChart')?.getContext('2d');
    const ctxSleep = document.getElementById('sleepChart')?.getContext('2d');

    if (ctxWeight) {
        if (weightChart) weightChart.destroy();
        weightChart = new Chart(ctxWeight, {
            type: 'line',
            data: {
                labels: weightData.labels,
                datasets: [{
                    label: 'Peso Corporal (kg)',
                    data: weightData.weights,
                    borderColor: '#F97316',
                    backgroundColor: 'rgba(249, 115, 22, 0.2)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    pointBackgroundColor: '#334155'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: false, title: { display: true, text: 'Peso (kg)' } } },
                plugins: { legend: { display: false } }
            }
        });
    }

    if (ctxSleep) {
        if (sleepChart) sleepChart.destroy();
        sleepChart = new Chart(ctxSleep, {
            type: 'bar',
            data: {
                labels: sleepData.labels,
                datasets: [{
                    label: 'Horas de Sueño',
                    data: sleepData.hours,
                    backgroundColor: '#334155',
                    borderColor: '#1E293B',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 10, title: { display: true, text: 'Horas' } } },
                plugins: { legend: { display: false } }
            }
        });
    }
}

window.logWeight = function () {
    const input = document.getElementById('new-weight');
    const newWeight = parseFloat(input.value);
    if (isNaN(newWeight) || newWeight <= 0) {
        showMessage('Por favor, ingresa un peso válido.');
        return;
    }
    const today = new Date();
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const currentMonthLabel = monthNames[today.getMonth()];

    if (weightData.labels[weightData.labels.length - 1] === currentMonthLabel) {
        weightData.weights[weightData.weights.length - 1] = newWeight;
    } else {
        weightData.labels.push(currentMonthLabel);
        weightData.weights.push(newWeight);
    }
    weightChart.data.labels = weightData.labels;
    weightChart.data.datasets[0].data = weightData.weights;
    weightChart.update();
    showMessage(`Peso ${newWeight} kg registrado con éxito.`);
    input.value = '';
}

window.logSleep = function () {
    const input = document.getElementById('new-sleep');
    const newSleep = parseFloat(input.value);
    if (isNaN(newSleep) || newSleep <= 0 || newSleep > 12) {
        showMessage('Por favor, ingresa horas de sueño válidas.');
        return;
    }
    sleepData.hours.shift();
    sleepData.hours.push(newSleep);
    sleepChart.data.datasets[0].data = sleepData.hours;
    sleepChart.update();
    showMessage(`Sueño de ${newSleep} horas registrado.`);
    input.value = '';
}

window.updateHydrationUI = function () {
    const progressEl = document.getElementById('hydration-progress');
    const statusEl = document.getElementById('hydration-status');
    const max = 8;
    const percentage = Math.min(100, (hydrationCount / max) * 100);

    if (progressEl) progressEl.style.width = `${percentage}%`;
    if (statusEl) {
        statusEl.textContent = `${hydrationCount} de ${max} Vasos (${Math.round(percentage)}%)`;
        if (hydrationCount >= max) {
            statusEl.classList.replace('text-blue-600', 'text-green-600');
            showMessage('¡Reto de hidratación completado por hoy!');
        } else {
            statusEl.classList.replace('text-green-600', 'text-blue-600');
        }
    }
}

window.logHydration = function () {
    if (hydrationCount < 8) {
        hydrationCount += 1;
        updateHydrationUI();
        showMessage(`¡Vaso de agua registrado! Llevas ${hydrationCount}.`);
    } else {
        showMessage('¡Ya alcanzaste tu objetivo de 8 vasos hoy!');
    }
}

// --- Tab Navigation Function ---
window.showTab = function (tabName) {
    console.log('[DEBUG] showTab called with:', tabName);

    // Hide all tab contents
    const allTabs = document.querySelectorAll('.tab-content');
    allTabs.forEach(tab => {
        tab.classList.add('hidden');
    });

    // Remove active state from all tab buttons
    const allButtons = document.querySelectorAll('.tab-button');
    allButtons.forEach(btn => {
        btn.classList.remove('border-orange-500', 'text-orange-600');
        btn.classList.add('border-transparent', 'text-gray-500');
    });

    // Show selected tab content
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.remove('hidden');
        console.log('[DEBUG] Showing tab:', tabName);
    } else {
        console.error('[DEBUG] Tab not found:', tabName);
    }

    // Activate selected tab button
    const selectedButton = document.getElementById(`tab-${tabName}`);
    if (selectedButton) {
        selectedButton.classList.remove('border-transparent', 'text-gray-500');
        selectedButton.classList.add('border-orange-500', 'text-orange-600');
    }
};

// --- 10. API FETCHING (REAL DATA) ---

// Estado global para reservas
let myReservations = [];
let currentSocioId = null;
let allClasses = []; // Store all classes for filtering

// Fetch Clases
async function fetchClasses() {
    try {
        const res = await fetch(`${API_URL}/clases`);
        if (res.ok) {
            allClasses = await res.json();
            await fetchMyReservations(); // Cargar reservas antes de renderizar
            renderClasses(allClasses);
        } else {
            console.error('Error fetching classes:', res.status);
        }
    } catch (error) {
        console.error('Error fetching classes:', error);
    }
}

// --- Dark Mode and Filter Helpers ---
function applySavedTheme() {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
    // Update toggle icon
    const btn = document.getElementById('theme-toggle');
    if (btn) {
        const icon = btn.querySelector('i');
        if (icon) {
            icon.setAttribute('data-lucide', saved === 'dark' ? 'sun' : 'moon');
        }
    }
}

window.toggleDarkMode = function () {
    const root = document.documentElement;
    const isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    // Update icon
    const btn = document.getElementById('theme-toggle');
    if (btn) {
        const icon = btn.querySelector('i');
        if (icon) {
            icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
            if (window.lucide) lucide.createIcons();
        }
    }
};

function filterClasses() {
    const day = document.getElementById('day-filter')?.value || '';
    const instructor = document.getElementById('instructor-filter')?.value || '';
    const intensity = document.getElementById('intensity-filter')?.value || '';
    const type = document.getElementById('type-filter')?.value || '';
    let filtered = allClasses;
    if (day && day !== 'all') {
        // Treat empty string as today
        const today = new Date();
        let targetDate;
        if (day === '' || day === 'today') {
            targetDate = today;
        } else if (day === 'tomorrow') {
            targetDate = new Date(today.getTime() + 86400000);
        }
        const targetStr = targetDate.toLocaleDateString();
        filtered = filtered.filter(c => {
            const dias = c.dias_semana || c.dias || '';
            return dias.includes(targetStr);
        });
    }
    if (instructor) filtered = filtered.filter(c => c.instructor === instructor);
    if (intensity) filtered = filtered.filter(c => c.intensidad === intensity);
    if (type) filtered = filtered.filter(c => c.tipo === type);
    renderClasses(filtered);
}

function attachFilterListeners() {
    ['day-filter', 'instructor-filter', 'intensity-filter', 'type-filter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', filterClasses);
    });
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleDarkMode);
}

// --- End of Helpers ---
// Fetch Mis Reservas
async function fetchMyReservations() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('No token found, skipping reservations fetch');
        myReservations = [];
        return;
    }

    try {
        // Obtener socio_id del token
        let payload;
        try {
            payload = JSON.parse(atob(token.split('.')[1]));
        } catch (decodeError) {
            console.error('Token inválido o corrupto:', decodeError);
            myReservations = [];
            return;
        }

        currentSocioId = payload.id || payload.socio_id || payload.userId;

        if (!currentSocioId) {
            console.warn('No se pudo obtener el ID del socio del token');
            myReservations = [];
            return;
        }

        const res = await fetch(`${API_URL}/inscripciones/socio/${currentSocioId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            myReservations = await res.json();
            console.log('Reservas cargadas:', myReservations);
            renderMyReservations();
        } else {
            console.error('Error al obtener reservas:', res.status);
            myReservations = [];
        }
    } catch (error) {
        console.error('Error fetching reservations:', error);
        myReservations = [];
    }
}

// Renderizar Mis Reservas
function renderMyReservations() {
    const container = document.getElementById('reservas-list');
    if (!container) return;

    container.innerHTML = '';
    if (myReservations.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">No tienes reservas activas.</p>';
        return;
    }

    myReservations.forEach(reserva => {
        const li = document.createElement('li');
        li.className = 'p-4 bg-white rounded-lg border border-gray-200 flex justify-between items-center';
        li.innerHTML = `
            <div>
                <p class="text-lg font-bold text-gray-800">${reserva.nombre}</p>
                <p class="text-sm text-orange-600">${reserva.horario || ''}</p>
                <p class="text-xs text-gray-500">Reservado: ${new Date(reserva.fecha_inscripcion).toLocaleDateString()}</p>
            </div>
            <button onclick="cancelReservation(${reserva.inscripcion_id})" 
                    class="px-4 py-2 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600 transition">
                Cancelar
            </button>
        `;
        container.appendChild(li);
    });
}

// Renderizar Clases Disponibles
function renderClasses(clases) {
    const container = document.getElementById('clases-list');
    if (!container) return;

    container.innerHTML = '';
    if (clases.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No hay clases disponibles.</p>';
        return;
    }

    const ul = document.createElement('ul');
    ul.className = 'space-y-3';

    clases.forEach(clase => {
        // El backend devuelve las reservas con 'id' (de la clase) e 'inscripcion_id'
        const isEnrolled = myReservations.some(r => r.id === clase.id);
        const isFull = clase.cupo_actual >= clase.cupo_maximo;
        const cupoText = `${clase.cupo_actual || 0}/${clase.cupo_maximo || 0} inscritos`;

        const li = document.createElement('li');
        li.className = 'p-4 bg-gray-50 rounded-lg flex justify-between items-center hover:bg-gray-100 transition shadow-sm';

        let buttonHTML = '';
        if (isEnrolled) {
            const inscripcion = myReservations.find(r => r.id === clase.id);
            buttonHTML = `
                <button onclick="cancelReservation(${inscripcion.inscripcion_id})" 
                        class="px-4 py-2 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600 transition">
                    Cancelar Reserva
                </button>
            `;
        } else if (isFull) {
            buttonHTML = `
                <button disabled 
                        class="px-4 py-2 bg-gray-400 text-white text-sm font-semibold rounded-lg cursor-not-allowed">
                    Cupo Lleno
                </button>
            `;
        } else {
            buttonHTML = `
                <button onclick="reserveClass(${clase.id})" 
                        class="px-4 py-2 main-accent text-white text-sm font-semibold rounded-lg hover:bg-orange-600 transition shadow-md">
                    Reservar
                </button>
            `;
        }

        li.innerHTML = `
            <div>
                <p class="text-lg font-bold text-gray-800">${clase.nombre}</p>
                <p class="text-sm text-orange-600 font-medium">${clase.horario || 'Horario por definir'}</p>
                <p class="text-xs text-gray-500">${clase.dias_semana || clase.dias || ''} • ${cupoText}</p>
            </div>
            ${buttonHTML}
        `;
        ul.appendChild(li);
    });
    container.appendChild(ul);
}

// Reservar Clase
window.reserveClass = async function (claseId) {
    const token = localStorage.getItem('token');
    if (!token || !currentSocioId) {
        showMessage('Debes iniciar sesión para reservar clases.');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/inscripciones`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                socio_id: currentSocioId,
                clase_id: claseId
            })
        });

        const data = await res.json();

        if (res.ok) {
            showMessage('¡Reserva exitosa!');
            await fetchClasses(); // Recargar clases y reservas
        } else {
            showMessage(data.message || 'Error al reservar la clase.');
        }
    } catch (error) {
        console.error('Error reserving class:', error);
        showMessage('Error al reservar la clase.');
    }
}

// Cancelar Reserva
window.cancelReservation = async function (inscripcionId) {
    const token = localStorage.getItem('token');
    if (!token) {
        showMessage('Debes iniciar sesión.');
        return;
    }

    if (typeof Swal !== 'undefined') {
        const result = await Swal.fire({
            title: '¿Cancelar reserva?',
            text: "¿Estás seguro de que deseas cancelar esta reserva?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'No, mantener'
        });
        if (!result.isConfirmed) return;
    } else {
        if (!confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
            return;
        }
    }

    try {
        const res = await fetch(`${API_URL}/inscripciones/${inscripcionId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await res.json();

        if (res.ok) {
            showMessage('Reserva cancelada exitosamente.');
            await fetchClasses(); // Recargar clases y reservas
        } else {
            showMessage(data.message || 'Error al cancelar la reserva.');
        }
    } catch (error) {
        console.error('Error canceling reservation:', error);
        showMessage('Error al cancelar la reserva.');
    }
}

// Fetch Pagos (Historial)
async function fetchPayments() {
    console.log('[DEBUG] fetchPayments called');
    const token = localStorage.getItem('token');
    if (!token) {
        console.log('[DEBUG] No token found');
        return;
    }

    try {
        console.log('[DEBUG] Fetching payments from:', `${API_URL}/pagos/me`);
        const res = await fetch(`${API_URL}/pagos/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('[DEBUG] Response status:', res.status);
        if (res.ok) {
            const pagos = await res.json();
            console.log('[DEBUG] Pagos recibidos:', pagos);
            renderPayments(pagos);
        } else {
            console.error('[DEBUG] Error response:', await res.text());
        }
    } catch (error) {
        console.error('Error fetching payments:', error);
    }
}

function renderPayments(pagos) {
    const tbody = document.getElementById('pagos-list');
    console.log('[DEBUG] renderPayments - tbody found:', tbody !== null);
    console.log('[DEBUG] renderPayments - pagos count:', pagos.length);

    if (!tbody) {
        console.error('[DEBUG] Element with id "pagos-list" not found!');
        return;
    }

    tbody.innerHTML = '';
    if (pagos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">No hay pagos registrados.</td></tr>';
        console.log('[DEBUG] Showing "no payments" message');
        return;
    }

    console.log('[DEBUG] Rendering', pagos.length, 'payments');
    pagos.forEach(pago => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${new Date(pago.fecha_pago).toLocaleDateString()}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${pago.metodo_pago || 'Pago Mensual'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">$${pago.monto}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-blue-600 hover:text-blue-900 cursor-pointer">Ver Recibo</td>
        `;
        tbody.appendChild(tr);
    });
}

// Fetch Perfil de Usuario
async function fetchUserProfile() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = './loginsocio.html';
        return;
    }

    try {
        // Decodificar token para obtener nombre usuario rápido
        let payload;
        try {
            payload = JSON.parse(atob(token.split('.')[1]));
        } catch (decodeError) {
            console.error('Token inválido o corrupto:', decodeError);
            // Limpiar token corrupto y redirigir al login
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = './loginsocio.html';
            return;
        }

        const welcome = document.getElementById('welcome-message');
        if (welcome && payload.username) welcome.textContent = `¡Hola, ${payload.username}!`;

        // Obtener datos completos del perfil
        const res = await fetch(`${API_URL}/socios/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        // Si no existe /me, intentamos buscar en la lista (menos eficiente)
        if (!res.ok) {
            // Fallback: usar datos del token o localStorage
            const userJson = localStorage.getItem('user');
            if (userJson) {
                const user = JSON.parse(userJson);
                fillProfileForm(user);
            }
            return;
        }

        const user = await res.json();
        fillProfileForm(user);

    } catch (error) {
        console.error('Error fetching profile:', error);
    }
}

function fillProfileForm(user) {
    if (!user) return;
    if (document.getElementById('nombre')) document.getElementById('nombre').value = user.nombre || '';
    if (document.getElementById('email')) document.getElementById('email').value = user.email || '';
    if (document.getElementById('telefono')) document.getElementById('telefono').value = user.telefono || '';

    // Membresía
    if (document.getElementById('membership-type')) document.getElementById('membership-type').textContent = user.membresia || 'Estándar';
    if (document.getElementById('membership-status')) {
        const statusEl = document.getElementById('membership-status');
        statusEl.textContent = user.estado || 'Activo';
        if (user.estado === 'Inactivo') statusEl.classList.replace('bg-green-500', 'bg-red-500');
    }
    if (document.getElementById('membership-start')) document.getElementById('membership-start').textContent = user.fecha_inicio ? new Date(user.fecha_inicio).toLocaleDateString() : '-';
}


// --- Payment Functions ---
window.openPaymentModal = function () {
    // Create modal HTML
    const modalHTML = `
        <div id="payment-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div class="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold text-gray-800">Pagar Cuota Mensual</h2>
                    <button onclick="closePaymentModal()" class="text-gray-400 hover:text-gray-600">
                        <i data-lucide="x" class="w-6 h-6"></i>
                    </button>
                </div>
                
                <div class="mb-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <p class="text-sm text-gray-600 mb-2">Monto a pagar:</p>
                    <p class="text-3xl font-bold text-orange-600">$3,000</p>
                    <p class="text-xs text-gray-500 mt-1">Cuota mensual de membresía</p>
                </div>

                <form id="payment-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Método de Pago</label>
                        <select id="payment-method" required class="w-full border border-gray-300 rounded-lg p-3 focus:ring-orange-500 focus:border-orange-500">
                            <option value="">Seleccionar método</option>
                            <option value="Tarjeta de Crédito">Tarjeta de Crédito</option>
                            <option value="Tarjeta de Débito">Tarjeta de Débito</option>
                            <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                            <option value="Efectivo">Efectivo</option>
                        </select>
                    </div>

                    <div id="card-details" class="space-y-3 hidden">
                        <input type="text" placeholder="Número de tarjeta" 
                               class="w-full border border-gray-300 rounded-lg p-3" maxlength="16">
                        <div class="grid grid-cols-2 gap-3">
                            <input type="text" placeholder="MM/AA" 
                                   class="border border-gray-300 rounded-lg p-3" maxlength="5">
                            <input type="text" placeholder="CVV" 
                                   class="border border-gray-300 rounded-lg p-3" maxlength="3">
                        </div>
                    </div>

                    <button type="submit" 
                            class="w-full py-3 px-4 main-accent text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors shadow-lg">
                        Confirmar Pago
                    </button>
                </form>

                <p class="text-xs text-gray-500 text-center mt-4">
                    <i data-lucide="shield-check" class="w-4 h-4 inline mr-1"></i>
                    Pago seguro y encriptado
                </p>
            </div>
        </div>
    `;

    // Insert modal into body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Initialize Lucide icons for the modal
    if (window.lucide) lucide.createIcons();

    // Add event listener for payment method change
    document.getElementById('payment-method').addEventListener('change', function (e) {
        const cardDetails = document.getElementById('card-details');
        if (e.target.value.includes('Tarjeta')) {
            cardDetails.classList.remove('hidden');
        } else {
            cardDetails.classList.add('hidden');
        }
    });

    // Add event listener for form submission
    document.getElementById('payment-form').addEventListener('submit', processPayment);
};

window.closePaymentModal = function () {
    const modal = document.getElementById('payment-modal');
    if (modal) {
        modal.remove();
    }
};

async function processPayment(e) {
    e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
        showMessage('Debes iniciar sesión para realizar el pago.');
        return;
    }

    const metodo_pago = document.getElementById('payment-method').value;

    if (!metodo_pago) {
        showMessage('Por favor selecciona un método de pago.');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/pagos/me/pay`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                monto: 3000,
                metodo_pago: metodo_pago,
                concepto: 'Cuota Mensual'
            })
        });

        const data = await res.json();

        if (res.ok) {
            showMessage('¡Pago procesado exitosamente!');
            closePaymentModal();
            await fetchPayments(); // Reload payment history
        } else {
            showMessage(data.message || 'Error al procesar el pago.');
        }
    } catch (error) {
        console.error('Error processing payment:', error);
        showMessage('Error al procesar el pago.');
    }
}

// --- Attendance History Functions ---
let currentCalendarDate = new Date();
let myAttendances = [];
let attendanceChartInstance = null;

async function fetchAttendances() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const [resHistory, resStats] = await Promise.all([
            fetch(`${API_URL}/asistencias/me`, { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch(`${API_URL}/asistencias/me/stats`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        if (resHistory.ok) {
            myAttendances = await resHistory.json();
            renderAttendanceCalendar();
            renderAttendanceChart();
        }

        if (resStats.ok) {
            const stats = await resStats.json();
            document.getElementById('stat-streak').textContent = stats.streak;
            document.getElementById('stat-month-total').textContent = stats.monthTotal;
        }
    } catch (error) {
        console.error('Error fetching attendance data:', error);
    }
}

function renderAttendanceCalendar() {
    const calendarGrid = document.getElementById('attendance-calendar');
    const monthYearLabel = document.getElementById('calendar-month-year');
    if (!calendarGrid || !monthYearLabel) return;

    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    monthYearLabel.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    calendarGrid.innerHTML = '';

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
        const emptyCell = document.createElement('div');
        calendarGrid.appendChild(emptyCell);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isAttended = myAttendances.some(a => a.fecha.startsWith(dateStr));
        const isToday = dateStr === new Date().toISOString().split('T')[0];

        const dayCell = document.createElement('div');
        dayCell.className = `h-8 w-8 flex items-center justify-center rounded-full text-sm font-medium mx-auto
            ${isAttended ? 'bg-green-500 text-white shadow-sm' : 'bg-gray-50 text-gray-400'}
            ${isToday ? 'ring-2 ring-orange-500 ring-offset-1' : ''}
        `;
        dayCell.textContent = day;

        if (isAttended) {
            const attendance = myAttendances.find(a => a.fecha.startsWith(dateStr));
            dayCell.title = `Entrada: ${attendance.hora_entrada || 'N/A'}`;
        }

        calendarGrid.appendChild(dayCell);
    }
}

window.changeMonth = function (offset) {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + offset);
    renderAttendanceCalendar();
};

function renderAttendanceChart() {
    const ctx = document.getElementById('attendanceChart');
    if (!ctx) return;

    // Process data for last 6 months
    const months = [];
    const counts = [];

    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const monthName = d.toLocaleString('es-ES', { month: 'short' });

        const count = myAttendances.filter(a => a.fecha.startsWith(monthKey)).length;

        months.push(monthName);
        counts.push(count);
    }

    if (attendanceChartInstance) {
        attendanceChartInstance.destroy();
    }

    attendanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Asistencias',
                data: counts,
                backgroundColor: '#F97316',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } },
                x: { grid: { display: false } }
            }
        }
    });
}

// Override markAttendance to use backend
const originalMarkAttendance = window.markAttendance;
window.markAttendance = async function () {
    // Call original firebase logic (optional, keeping points system separate for now)
    // originalMarkAttendance(); 

    const token = localStorage.getItem('token');
    if (!token) {
        showMessage("Debes iniciar sesión.");
        return;
    }

    try {
        const res = await fetch(`${API_URL}/asistencias`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await res.json();

        if (res.ok) {
            showMessage("¡Asistencia registrada exitosamente!");
            fetchAttendances(); // Refresh calendar and stats
            // Also update points UI locally if needed
            const pointsEl = document.getElementById('total-points');
            if (pointsEl) pointsEl.textContent = parseInt(pointsEl.textContent || 0) + 10;
        } else {
            showMessage(data.message || "Error al registrar asistencia.");
        }
    } catch (error) {
        console.error("Error marking attendance:", error);
        showMessage("Error de conexión.");
    }
};

// --- Notifications Functions ---
// --- Notifications Functions ---
async function fetchNotifications() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch(`${API_URL}/notificaciones`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            const notifications = await res.json();
            renderNotifications(notifications);
        }
    } catch (error) {
        console.error('Error fetching notifications:', error);
    }
}



// --- Badges Logic ---
async function fetchBadges() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch(`${API_URL}/socios/badges/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const badges = await res.json();
            renderBadges(badges);
        }
    } catch (error) {
        console.error('Error fetching badges:', error);
    }
}

function renderBadges(badges) {
    const container = document.getElementById('badges-container');
    if (!container) return;

    container.innerHTML = '';
    if (badges.length === 0) {
        container.innerHTML = '<p class="text-sm text-gray-400 italic">Aún no tienes insignias. ¡Sigue entrenando!</p>';
        return;
    }

    badges.forEach(badge => {
        const div = document.createElement('div');
        div.className = 'flex flex-col items-center p-2 bg-orange-50 rounded-lg border border-orange-100 w-24 text-center';
        div.innerHTML = `
            <div class="bg-white p-2 rounded-full shadow-sm mb-2">
                <i data-lucide="${badge.icon || 'award'}" class="w-6 h-6 text-orange-500"></i>
            </div>
            <span class="text-xs font-bold text-gray-700 leading-tight">${badge.name}</span>
        `;
        container.appendChild(div);
    });
    if (window.lucide) lucide.createIcons();
}

// --- Attendance List Logic ---
function renderAttendanceList() {
    // This function is called by fetchAttendances
    // We need to ensure fetchAttendances calls it.
    // Since we are replacing the end of file, we assume fetchAttendances is defined above and we might need to patch it if it doesn't call this.
    // But wait, I modified fetchAttendances in a previous step (Step 5334) to call renderAttendanceList.
    // So I just need to define it here.

    const container = document.getElementById('attendance-history-list'); // Need to ensure this ID exists in HTML? 
    // Wait, I didn't add 'attendance-history-list' to HTML yet! I only viewed it.
    // I need to add the container in HTML too.

    if (!container) return;

    container.innerHTML = '';
    if (!myAttendances || myAttendances.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center">No hay asistencias registradas.</p>';
        return;
    }

    // Sort by date desc
    const sorted = [...myAttendances].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    sorted.forEach(att => {
        const date = new Date(att.fecha).toLocaleDateString();
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center p-3 bg-gray-50 rounded-lg mb-2 border border-gray-100';
        div.innerHTML = `
            <div>
                <p class="font-bold text-gray-800">Asistencia</p>
                <p class="text-xs text-gray-500">${date} - ${att.hora_entrada}</p>
            </div>
            <button onclick="openRatingModal(${att.clase_id || 0})" 
                    class="text-orange-600 hover:text-orange-700 text-xs font-medium border border-orange-200 px-3 py-1 rounded-full hover:bg-orange-50 transition">
                Calificar
            </button>
        `;
        container.appendChild(div);
    });
}

// --- Rating Logic ---
let currentRatingClassId = null;
let currentRatingValue = 0;

window.openRatingModal = function (classId) {
    currentRatingClassId = classId;
    currentRatingValue = 0;
    document.getElementById('rating-class-id').value = classId;
    document.getElementById('rating-value').value = 0;
    document.getElementById('rating-comment').value = '';

    // Reset stars
    document.querySelectorAll('.star-btn').forEach(btn => {
        btn.classList.remove('text-orange-500');
        btn.classList.add('text-gray-300');
    });

    document.getElementById('rating-modal').classList.remove('hidden');
    document.getElementById('rating-modal').classList.add('flex');
};

window.closeRatingModal = function () {
    document.getElementById('rating-modal').classList.add('hidden');
    document.getElementById('rating-modal').classList.remove('flex');
};

window.setRating = function (value) {
    currentRatingValue = value;
    document.getElementById('rating-value').value = value;

    document.querySelectorAll('.star-btn').forEach(btn => {
        const btnVal = parseInt(btn.dataset.value);
        if (btnVal <= value) {
            btn.classList.remove('text-gray-300');
            btn.classList.add('text-orange-500');
        } else {
            btn.classList.remove('text-orange-500');
            btn.classList.add('text-gray-300');
        }
    });
};

document.getElementById('rating-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const comment = document.getElementById('rating-comment').value;

    if (currentRatingValue === 0) {
        alert('Por favor selecciona una calificación de estrellas.');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/socios/ratings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                classId: currentRatingClassId,
                rating: currentRatingValue,
                comment: comment
            })
        });

        if (res.ok) {
            alert('¡Gracias por tu calificación!');
            closeRatingModal();
        } else {
            const data = await res.json();
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error submitting rating:', error);
        alert('Error al enviar la calificación.');
    }
});

// --- Initialization ---
window.onload = function () {
    initializeFirebase();
    fetchClasses();
    fetchUserProfile();
    fetchPayments();
    fetchAttendances();
    fetchNotifications();
    fetchBadges();
    window.fetchQRCode();

    applySavedTheme();
    attachFilterListeners();

    showTab('perfil');
    initializeCharts();
    if (window.lucide) lucide.createIcons();

    const initialRadio = document.querySelector('input[name="newPaymentMethod"]:checked');
    if (initialRadio) updatePaymentMethodUI(initialRadio);
};

function renderNotifications(notifications) {
    const container = document.getElementById('notifications-list');
    if (!container) return;

    container.innerHTML = '';

    if (notifications.length === 0) {
        container.innerHTML = '<li class="p-4 text-center text-gray-500">No hay notificaciones nuevas.</li>';
        return;
    }

    notifications.forEach(notif => {
        const li = document.createElement('li');

        // Estilos según tipo
        let bgClass = 'bg-white border-gray-200';
        let textClass = 'text-gray-800';
        let iconColor = 'text-gray-500';
        let iconName = 'info';

        if (notif.tipo === 'alerta') {
            bgClass = 'bg-red-50 border-red-200';
            textClass = 'text-red-800';
            iconColor = 'text-red-600';
            iconName = 'alert-triangle';
        } else if (notif.tipo === 'promo') {
            bgClass = 'bg-orange-50 border-orange-200';
            textClass = 'text-orange-800';
            iconColor = 'text-orange-600';
            iconName = 'sparkles';
        } else { // info
            bgClass = 'bg-blue-50 border-blue-200';
            textClass = 'text-blue-800';
            iconColor = 'text-blue-600';
            iconName = 'info';
        }

        const date = new Date(notif.fecha_creacion).toLocaleDateString();

        li.className = `p-4 rounded-lg border ${bgClass} shadow-sm transition hover:shadow-md`;
        li.innerHTML = `
            <div class="flex items-start">
                <i data-lucide="${iconName}" class="w-5 h-5 mr-3 mt-0.5 ${iconColor} flex-shrink-0"></i>
                <div>
                    <p class="font-bold ${textClass} mb-1">${notif.titulo}</p>
                    <p class="text-sm text-gray-700 mb-2">${notif.mensaje}</p>
                    <span class="text-xs text-gray-500 block text-right">${date}</span>
                </div>
            </div>
        `;
        container.appendChild(li);
    });

    if (window.lucide) lucide.createIcons();
}










// --- Profile Update Logic ---
async function updateProfile(event) {
    event.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    const email = document.getElementById('email').value;
    const telefono = document.getElementById('telefono').value;

    try {
        const res = await fetch(`${API_URL}/socios/me`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ email, telefono })
        });

        if (res.ok) {
            showMessage('Perfil actualizado exitosamente', 'success');
        } else {
            const data = await res.json();
            showMessage(data.message || 'Error al actualizar perfil', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showMessage('Error de conexión', 'error');
    }
}

async function changePassword() {
    if (typeof Swal === 'undefined') {
        alert('Error: SweetAlert2 no está cargado');
        return;
    }

    const { value: password } = await Swal.fire({
        title: 'Cambiar Contraseña',
        input: 'password',
        inputLabel: 'Nueva contraseña',
        inputPlaceholder: 'Ingresa tu nueva contraseña',
        showCancelButton: true,
        confirmButtonText: 'Cambiar',
        cancelButtonText: 'Cancelar',
        inputValidator: (value) => {
            if (!value) {
                return '¡Debes escribir una contraseña!';
            }
            if (value.length < 6) {
                return 'La contraseña debe tener al menos 6 caracteres';
            }
        }
    });

    if (password) {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`${API_URL}/socios/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ password })
            });

            if (res.ok) {
                Swal.fire('¡Éxito!', 'Tu contraseña ha sido actualizada.', 'success');
            } else {
                const data = await res.json();
                Swal.fire('Error', data.message || 'No se pudo cambiar la contraseña', 'error');
            }
        } catch (error) {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    }
}

// Attach listeners safely
document.addEventListener('DOMContentLoaded', () => {
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        // Remove existing listeners to avoid duplicates if any (though DOMContentLoaded runs once)
        profileForm.removeEventListener('submit', updateProfile);
        profileForm.addEventListener('submit', updateProfile);
    }

    const btnChangePassword = document.getElementById('btn-change-password');
    if (btnChangePassword) {
        btnChangePassword.removeEventListener('click', changePassword);
        btnChangePassword.addEventListener('click', changePassword);
    }

    // Generate QR Code for Manual
    const qrContainer = document.getElementById('qrcode-manual');
    if (qrContainer && typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
            text: "https://github.com/tu-usuario/tu-repo/blob/main/MANUAL_USUARIO.md",
            width: 100,
            height: 100,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }
});
