const globalSearchInput = document.getElementById('global-search-input');
const globalSearchResults = document.getElementById('global-search-results');

if (globalSearchInput && globalSearchResults) {
    globalSearchInput.addEventListener('input', debounce(async (e) => {
        const term = e.target.value.trim().toLowerCase();
        if (term.length < 2) {
            globalSearchResults.classList.add('hidden');
            return;
        }

        try {
            // Search across members, classes, staff
            // This would ideally be a dedicated backend endpoint /search?q=...
            // For now, we simulate by filtering loaded arrays if available, or fetching

            // Let's assume we search in allMembers (loaded in socios.js)
            // We need access to allMembers. It's global in socios.js but not exported.
            // We might need to expose it or fetch again.
            // For simplicity, let's just show a placeholder or fetch socios

            const socios = await api.get('/socios'); // This is expensive on every keystroke, hence debounce
            const filtered = socios.filter(s =>
                `${s.nombre} ${s.apellido}`.toLowerCase().includes(term) ||
                s.dni.includes(term)
            );

            renderGlobalResults(filtered);
        } catch (error) {
            console.error(error);
        }
    }, 500));

    // Hide results when clicking outside
    document.addEventListener('click', (e) => {
        if (!globalSearchInput.contains(e.target) && !globalSearchResults.contains(e.target)) {
            globalSearchResults.classList.add('hidden');
        }
    });
}

function renderGlobalResults(results) {
    if (results.length === 0) {
        globalSearchResults.innerHTML = '<div class="p-4 text-gray-500">No se encontraron resultados</div>';
    } else {
        globalSearchResults.innerHTML = results.slice(0, 5).map(r => `
            <div class="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0" onclick="openSocioDetail(${r.id})">
                <p class="font-bold text-sm">${r.nombre} ${r.apellido}</p>
                <p class="text-xs text-gray-500">Socio - ${r.dni}</p>
            </div>
        `).join('');
    }
    globalSearchResults.classList.remove('hidden');
}

function openSocioDetail(id) {
    // Switch to members view and open modal?
    switchView('members');
    // We need a way to open the modal for a specific ID.
    // Maybe trigger a custom event or call a function from socios.js if accessible.
    // Since modules are separate script tags (no ES modules), global functions are accessible.
    // We can find the member in the list and open it.
    // For now, just switch view.
    globalSearchResults.classList.add('hidden');
    globalSearchInput.value = '';
}

function debounce(func, wait) {
    let timeout;
    return function (...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
    };
}
