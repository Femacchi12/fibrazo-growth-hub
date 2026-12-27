# Growth Desarrollo Comercial | FIBRAZO

Portal de navegación de Growth Desarrollo Comercial desplegado desde `main` y la raíz en GitHub Pages.

- El portal usa el SDK web de Firebase Authentication del proyecto existente `dashboards-fibrazo`.
- La configuración web identifica el proyecto público. El repositorio no contiene cuentas de servicio, contraseñas, tokens ni datos operativos.
- Cada dashboard aplica sus propios permisos. El portal no actúa como servidor de autorización ni guarda datos de las aplicaciones.
- El enlace productivo de Tareas queda pendiente de confirmación.
- Los archivos HTML, CSS y JavaScript se publican directamente, sin compilador ni servidor adicional.

## Visuales FIBRAZO (2026-12-27)
- Nueva tarjeta en el catálogo y dashboard independiente en `visuales-fibrazo/` (GitHub Pages).
- Nueve puntos de la comparación existente, propuestas A/B/C extensibles, selección y carga temporal de imágenes local. Los archivos y selecciones de revisión no se envían al servidor.
- Las capturas existentes permanecen en el comparador de Sites autenticado. El repositorio público no contiene las imágenes; si el navegador bloquea la carga entre dominios, se ofrece el enlace protegido y carga local.
- No modifica Sites, Apps Script, Firebase ni los sistemas productivos.

## Acceso y nombre (2026-12-27)
- Nombre visible: Growth Desarrollo Comercial. Se conserva la URL y el repositorio existentes.
- El catálogo requiere una cuenta Google verificada @fibrazo.com o la excepción administrativa personal ya autorizada en los demás dashboards. Las demás cuentas no pueden ver el catálogo y se cierra su sesión.
- Restricción de interfaz mediante Firebase Authentication; GitHub Pages y el repositorio continúan públicos. No constituye protección del código o de archivos estáticos. Cada dashboard conserva sus propios permisos. La auditoría integral de seguridad queda pendiente.
