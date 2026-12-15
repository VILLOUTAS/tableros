# Validación V8.0.0 · Viajes de despacho

## Automatizada

- 160 pruebas aprobadas, sin fallos ni omisiones, incluyendo las 150 de la actualización CRM anterior.
- Compilación Vite completada. Se mantiene el aviso de tamaño del paquete JavaScript existente.
- Nuevo viaje vacío, incorporación posterior de entregas y retiros, productos de catálogo/manuales y datos automáticos de pedidos.
- Permisos: escritura exclusiva para Logística/Administración, consulta por persona/proyecto, aislamiento de otros clientes y proveedores, control de versiones y rechazo de escrituras concurrentes.
- Calendario: todos los días programados, Mes/Semana, equipo, supresión del evento de actividad asociado y del despacho valorizado vinculado.
- Cambios de fecha: traslado de las paradas y conservación de los avances reales, participaciones, validaciones y pagos históricos.
- Finalización: todas las paradas requieren resultado; incidencias requieren descripción; hoja finalizada de consulta. Corrección del borrador antes de finalizar.
- Documentos de pedidos actualizados en planificación y hoja histórica conservada al finalizar. Los estados comerciales de los pedidos no cambian por programar la ruta.
- PostgreSQL mediante PGlite: reversión conjunta de ruta, actividad y permisos del pedido ante fallo de escritura; persistencia al reiniciar.
- Precios, valorización de despacho, catálogo y pagos anteriores conservados. Pruebas anteriores de disco, veta, retazos, PDF/DXF, editor, Excel, equipos y remuneraciones incluidas.

## Navegador Chromium

Se completó un caso ficticio con dos entregas de clientes y un retiro de proveedor en el retorno:

1. Crear y guardar el viaje sin paradas.
2. Seleccionar un pedido y verificar dirección/contacto automáticos.
3. Agregar un despacho valorizado existente.
4. Incorporar proveedor, orden de compra y tres unidades de un producto del catálogo.
5. Guardar y descargar la hoja de ruta CSV; verificar su contenido.
6. Ver el viaje durante ambos días en Despachos y Operadores, sin eventos duplicados.
7. Arrastrar desde un día intermedio, revisar las nuevas fechas y guardar; comprobar el traslado del retiro.
8. Editar con rol Logística; comprobar consulta sin edición con rol Supervisor.
9. Finalizar después de registrar los resultados de las paradas.
10. Comprobar la interfaz de escritorio y móvil de 390 px, sin desbordamiento de página ni errores JavaScript observados.

Se utilizaron datos ficticios, memoria local y PostgreSQL local. El paquete no publica cambios automáticamente en GitHub ni Render. La compatibilidad del ZIP se verifica superponiéndolo sobre las versiones anteriores y comparando los archivos resultantes con el código probado.
