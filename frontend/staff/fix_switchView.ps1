# Script para agregar las llamadas de carga de datos a switchView
$htmlFile = "c:\Users\Milagros\Desktop\Nueva carpeta\frontend\staff\dashboardstaff.html"
$content = Get-Content $htmlFile -Raw

# El texto a buscar (después de re-render icons)
$searchText = @"
                // Re-render icons
                if (typeof lucide !== 'undefined' && lucide.createIcons) {
                    lucide.createIcons();
                }
            }
"@

# El texto de reemplazo (con las llamadas de carga de datos)
$replaceText = @"
                // Re-render icons
                if (typeof lucide !== 'undefined' && lucide.createIcons) {
                    lucide.createIcons();
                }

                // Cargar datos específicos de la vista
                if (viewName === 'dashboard') loadDashboardStats();
                if (viewName === 'members') {
                    fetchMembers();
                    if (typeof loadMembresias === 'function') loadMembresias();
                }
                if (viewName === 'classes') loadClases();
                if (viewName === 'staff') loadEntrenadores();
                if (viewName === 'finance') loadPagos();
            }
"@

# Hacer el reemplazo
$newContent = $content -replace [regex]::Escape($searchText), $replaceText

# Guardar el archivo
$newContent | Set-Content $htmlFile -NoNewline

Write-Host "Archivo actualizado correctamente"
