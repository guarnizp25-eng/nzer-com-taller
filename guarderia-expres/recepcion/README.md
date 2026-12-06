# Guardería Exprés · NZER Kids
La pantalla está en guarderia-expres/index.html, con fecha/hora elegida por la familia, dos pasos y tarifa por día de Lima. Se solicita un cupo, no se confirma automáticamente ni se cobra. No se consulta ni modifica NZER Lite.
## Antes de activar la página pública
1. Crear una hoja privada de titularidad NZER, tab Solicitudes, columnas ID, Recibida, Fecha, Inicio, Recojo, Horas, Tarifa, Total, Apoderado, Celular, Estado. No compartir la hoja.
2. Crear un proyecto dedicado Apps Script con Code.gs y el manifiesto, configurar NZER_SHEET_ID como propiedad del script y autorizar con la cuenta propietaria. Desplegar como aplicación web ejecutada como titular y capaz de recibir solicitudes de familias sin cuenta.
3. Sustituir __NZER_ENDPOINT__ en la página con la URL /exec verificada. Ajustar el origen solo si se verifica un dominio alternativo de NZER. La página sin endpoint usa datos ficticios y no transmite solicitudes.
4. Probar desde un origen permitido antes de enlazar el botón público: recepción anónima, fila Pendiente, validación en servidor, reintento sin duplicado, sin WhatsApp automático, sin datos de niños ni permisos públicos en la hoja. Probar celular y escritorio; confirmar horarios pendientes de configuración comercial.
