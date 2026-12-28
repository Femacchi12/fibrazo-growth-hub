# Visuales FIBRAZO

Dashboard de evaluación visual de Mi Fibrazo, independiente del portal productivo. Base: nueve puntos del comparador Sites v21 (ocho estados + Mis atajos). Permite contrastar las dos referencias con propuestas de diseño A, B, C y siguientes. Las tres vigencias del servicio activo pertenecen a la misma propuesta, no son diseños rivales.

Las alternativas aún no diseñadas se muestran vacías, no como propuestas aprobadas. Las elecciones y los archivos de prueba agregados en el navegador se guardan localmente por usuario; no son votaciones globales ni cambios productivos. Las alternativas compartidas se incorporan por cambios versionados en GitHub.

Las 25 imágenes originales únicas (26 referencias) se cargan con el ID token de Firebase mediante la ruta de lectura protegida del comparador Sites v22. No se guardan en el repositorio público. El servidor verifica identidad y dominio; la interfaz permite cargar una copia local si falla la carga. El dashboard no requiere ni realiza escrituras a los sistemas productivos.

- 2026-12-28: incorporación de las imágenes del comparador original, sin cambios de diseño ni alternativas nuevas. No se modifican Apps Script ni otros dashboards. La prueba con una sesión real sigue siendo necesaria.

- 2026-12-28: Visuales FIBRAZO pasa a ser el espacio principal de trabajo de las propuestas; navegación lateral fija con indicador de sección, números ampliados, sin exportación ni enlaces al comparador anterior en la interfaz. En pantallas estrechas la navegación queda fija horizontalmente para mantener espacio para las imágenes. Se conserva el almacenamiento protegido y el carácter local de selecciones y alternativas.
