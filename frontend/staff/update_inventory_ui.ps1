$file = "c:\Users\Milagros\Desktop\Nueva carpeta\frontend\staff\dashboardstaff.html"
$content = Get-Content -Raw $file

# 1. Add Sidebar Link
$targetSidebar = '                    <a href="#" data-view="reports" class="nav-link flex items-center px-4 py-3 text-gray-300 hover:bg-[#1a252f] hover:text-white transition-colors">'
$replaceSidebar = @"
                    <a href="#" data-view="inventory" class="nav-link flex items-center px-4 py-3 text-gray-300 hover:bg-[#1a252f] hover:text-white transition-colors">
                        <i data-lucide="package" class="w-5 h-5 mr-3"></i>
                        Inventario
                    </a>
                    <a href="#" data-view="reports" class="nav-link flex items-center px-4 py-3 text-gray-300 hover:bg-[#1a252f] hover:text-white transition-colors">
"@

# 2. Add Inventory View Section (before Settings)
$targetView = '            <!-- 7. VISTA AJUSTES -->'
$replaceView = @"
            <!-- 8. VISTA INVENTARIO -->
            <section id="view-inventory" class="space-y-8 hidden-view" aria-hidden="true">
                <h2 class="section-title">GESTIÓN DE INVENTARIO Y EQUIPAMIENTO</h2>

                <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <input type="text" id="search-inventory" placeholder="Buscar equipamiento..."
                        class="flex-1 max-w-md px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ff4500]" />
                    <button id="btn-add-inventory"
                        class="btn-primary flex items-center px-4 py-2 rounded-lg font-bold">
                        <i data-lucide="plus" class="w-5 h-5 mr-2"></i>
                        Añadir Equipo
                    </button>
                </div>

                <div class="content-card">
                    <h3 class="text-xl font-semibold mb-4 text-[#2c3e50]">Listado de Equipamiento</h3>
                    <div id="inventory-list" class="space-y-3">
                        <p class="text-center text-gray-500">Cargando inventario...</p>
                    </div>
                </div>
            </section>

            <!-- 7. VISTA AJUSTES -->
"@

# 3. Add Inventory Modal (before Scripts)
$targetModal = '    <!-- Scripts de la aplicación -->'
$replaceModal = @"
    <div id="modal-inventory" class="fixed inset-0 bg-black bg-opacity-50 hidden z-50 flex justify-center items-center">
        <div class="bg-white p-6 rounded-lg w-full max-w-md">
            <h3 id="modal-inventory-title" class="text-xl font-bold mb-4">Nuevo Equipamiento</h3>
            <form id="form-inventory" class="space-y-4">
                <input type="hidden" id="inventory-id">
                <input type="text" id="inventory-nombre" placeholder="Nombre del Equipo" class="w-full border p-2 rounded" required />
                
                <select id="inventory-categoria" class="w-full border p-2 rounded" required>
                    <option value="">Seleccionar Categoría</option>
                    <option value="Cardio">Cardio</option>
                    <option value="Musculación">Musculación</option>
                    <option value="Peso Libre">Peso Libre</option>
                    <option value="Accesorios">Accesorios</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                </select>

                <select id="inventory-estado" class="w-full border p-2 rounded" required>
                    <option value="Operativo">Operativo</option>
                    <option value="En Mantenimiento">En Mantenimiento</option>
                    <option value="Fuera de Servicio">Fuera de Servicio</option>
                </select>

                <div class="grid grid-cols-2 gap-4">
                    <input type="number" id="inventory-cantidad" placeholder="Cantidad" class="w-full border p-2 rounded" required min="1" />
                    <input type="text" id="inventory-ubicacion" placeholder="Ubicación" class="w-full border p-2 rounded" />
                </div>

                <div>
                    <label class="block text-sm text-gray-600 mb-1">Último Mantenimiento</label>
                    <input type="date" id="inventory-mantenimiento" class="w-full border p-2 rounded" />
                </div>

                <div class="flex justify-end space-x-2">
                    <button type="button" id="btn-cancel-inventory" class="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
                    <button type="submit" class="px-4 py-2 bg-[#ff4500] text-white rounded">Guardar</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Scripts de la aplicación -->
"@

# 4. Add Script Reference
$targetScript = '    <script src="./js/reports.js"></script>'
$replaceScript = @"
    <script src="./js/reports.js"></script>
    <script src="./js/inventory.js"></script>
"@

# 5. Add loadInventory Call
$targetLoad = "                if (viewName === 'reports') loadAnalytics();"
$replaceLoad = @"
                if (viewName === 'reports') loadAnalytics();
                if (viewName === 'inventory') loadInventory();
"@

# Apply replacements
if ($content.Contains($targetSidebar)) {
    $content = $content.Replace($targetSidebar, $replaceSidebar)
    Write-Host "Sidebar link added."
} else { Write-Host "Sidebar target not found." }

if ($content.Contains($targetView)) {
    $content = $content.Replace($targetView, $replaceView)
    Write-Host "Inventory view added."
} else { Write-Host "View target not found." }

if ($content.Contains($targetModal)) {
    $content = $content.Replace($targetModal, $replaceModal)
    Write-Host "Inventory modal added."
} else { Write-Host "Modal target not found." }

if ($content.Contains($targetScript)) {
    $content = $content.Replace($targetScript, $replaceScript)
    Write-Host "Script reference added."
} else { Write-Host "Script target not found." }

if ($content.Contains($targetLoad)) {
    $content = $content.Replace($targetLoad, $replaceLoad)
    Write-Host "loadInventory call added."
} else { Write-Host "Load target not found." }

$content | Set-Content -Path $file -NoNewline
Write-Host "Inventory updates applied."
