$file = "c:\Users\Milagros\Desktop\Nueva carpeta\frontend\staff\dashboardstaff.html"
$content = Get-Content -Raw $file

# 1. Add Export Button
$targetExport = @"
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold text-[#2c3e50]">Historial de Pagos</h3>
                        <input type="text" id="search-pagos" placeholder="Buscar por socio..."
                            class="px-4 py-2 border rounded-lg" />
                    </div>
"@

$replaceExport = @"
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-xl font-semibold text-[#2c3e50]">Historial de Pagos</h3>
                        <div class="flex gap-2">
                            <button id="btn-export-pagos" class="btn-primary px-3 py-2 rounded-lg font-bold text-sm">
                                <i data-lucide="file-down" class="w-4 h-4 mr-1 inline"></i> Exportar
                            </button>
                            <input type="text" id="search-pagos" placeholder="Buscar por socio..."
                                class="px-4 py-2 border rounded-lg" />
                        </div>
                    </div>
"@

# 2. Add Canvas Elements
$targetCanvas = @"
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Asistencia y Ocupación de Clases
                            (Miembros)</h3>
                        <p class="text-sm text-[#888888] mb-4">Reporte para identificar los hábitos de asistencia de los
                            miembros.</p>
                        <button id="btn-report-attendance"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="bar-chart-3" class="w-4 h-4 mr-2"></i>
                            Generar Reporte de Asistencia
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Asistencia de Instructores</h3>
                        <p class="text-sm text-[#888888] mb-4">Verifica historial de puntualidad y cumplimiento del
                            staff.</p>
                        <button id="btn-report-staff" class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="clipboard-check" class="w-4 h-4 mr-2"></i>
                            Generar Reporte de Staff
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Morosidad y Tendencias de Baja</h3>
                        <p class="text-sm text-[#888888] mb-4">Identifica miembros en riesgo de baja o con pagos
                            pendientes.</p>
                        <button id="btn-report-delinquency"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="alert-triangle" class="w-4 h-4 mr-2"></i>
                            Generar Reporte de Riesgo
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Reporte Financiero</h3>
                        <p class="text-sm text-[#888888] mb-4">Análisis de ingresos y métodos de pago.</p>
                        <button id="btn-report-financial"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="dollar-sign" class="w-4 h-4 mr-2"></i>
                            Generar Reporte Financiero
                        </button>
                    </div>
                </div>
"@

$replaceCanvas = @"
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Asistencia y Ocupación</h3>
                        <div class="h-64 mb-4">
                            <canvas id="chart-attendance"></canvas>
                        </div>
                        <button id="btn-report-attendance"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="bar-chart-3" class="w-4 h-4 mr-2"></i>
                            Generar Reporte PDF
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Desempeño del Staff</h3>
                        <div class="h-64 mb-4">
                            <canvas id="chart-staff"></canvas>
                        </div>
                        <button id="btn-report-staff" class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="clipboard-check" class="w-4 h-4 mr-2"></i>
                            Generar Reporte PDF
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Estado de Membresías</h3>
                        <div class="h-64 mb-4">
                            <canvas id="chart-delinquency"></canvas>
                        </div>
                        <button id="btn-report-delinquency"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="pie-chart" class="w-4 h-4 mr-2"></i>
                            Generar Reporte PDF
                        </button>
                    </div>

                    <div class="content-card">
                        <h3 class="text-xl font-semibold mb-3 text-[#2c3e50]">Ingresos Financieros</h3>
                        <div class="h-64 mb-4">
                            <canvas id="chart-financial"></canvas>
                        </div>
                        <button id="btn-report-financial"
                            class="btn-primary w-full px-4 py-2 rounded-lg font-bold text-sm">
                            <i data-lucide="dollar-sign" class="w-4 h-4 mr-2"></i>
                            Generar Reporte PDF
                        </button>
                    </div>
                </div>
"@

# 3. Add loadAnalytics Call
$targetAnalytics = "                if (viewName === 'finance') loadPagos();`r`n            }"
$replaceAnalytics = "                if (viewName === 'finance') loadPagos();`r`n                if (viewName === 'reports') loadAnalytics();`r`n            }"

# Apply replacements
if ($content.Contains($targetExport)) {
    $content = $content.Replace($targetExport, $replaceExport)
    Write-Host "Export button added."
} else {
    Write-Host "Export button target not found."
}

if ($content.Contains($targetCanvas)) {
    $content = $content.Replace($targetCanvas, $replaceCanvas)
    Write-Host "Canvas elements added."
} else {
    Write-Host "Canvas elements target not found."
}

if ($content.Contains($targetAnalytics)) {
    $content = $content.Replace($targetAnalytics, $replaceAnalytics)
    Write-Host "loadAnalytics call added."
} else {
    Write-Host "loadAnalytics target not found. Trying alternative matching..."
    # Fallback for whitespace differences
    $targetAnalyticsAlt = "if (viewName === 'finance') loadPagos();"
    if ($content.Contains($targetAnalyticsAlt)) {
         $content = $content.Replace($targetAnalyticsAlt, "if (viewName === 'finance') loadPagos();`n                if (viewName === 'reports') loadAnalytics();")
         Write-Host "loadAnalytics call added (fallback)."
    } else {
         Write-Host "loadAnalytics target definitely not found."
    }
}

$content | Set-Content -Path $file -NoNewline
Write-Host "Dashboard fixes applied."
