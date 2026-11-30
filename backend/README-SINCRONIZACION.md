# Sincronización NZER ADMIN → NZER STORE

Estado: código de lectura y API preparados; **NO está conectada ni desplegada una base de datos central**.

## Arquitectura
- Google Sheets privado: hoja `NZER_CATALOG` con JSON en A1.
- Apps Script `nzer-catalog-api.gs`: GET devuelve solamente productos con estado `Publicado`; POST permite reemplazar el catálogo con clave privada en propiedades de script.
- NZER STORE: `assets/app.js` consulta GET si `window.NZER_CATALOG_API_URL` está configurado en `assets/catalog-api-config.js`.
- NZER ADMIN: por ahora sigue guardando en localStorage; NO hay escritura central conectada ni autenticación privada de administrador.

## Pendientes antes de activar
1. Crear hoja privada y desplegar Apps Script Web App, configurando `NZER_SHEET_ID`.
2. Sustituir el secreto compartido del prototipo por autenticación de Google Identity con validación de tokens y lista de correos autorizados. No colocar secretos en HTML, JavaScript público ni localStorage.
3. Añadir endpoint autenticado para operaciones de ADMIN con validación de concurrencia, inventario y versionado; evitar reemplazos de catálogo que pierdan cambios.
4. Almacenar fotografías en un repositorio de imágenes público autorizado; las imágenes base64 locales no pueden compartirse como URLs.
5. Probar alta, modificación, publicación, retiro, reposición, multiusuario y recuperación ante fallos antes de activar URL.
6. Activar `NZER_CATALOG_API_URL` únicamente después de completar pruebas.

**Importante:** GitHub Pages es estático y no puede recibir escrituras autenticadas por sí mismo. No confundir prototipo local con sincronización comercial activa.
