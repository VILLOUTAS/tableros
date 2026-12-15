# Casa Diseño Multiespacio · Actualización V8.0.0

Esta entrega incorpora la programación de viajes de despacho con entregas a clientes y retiros de proveedores en el retorno. Incluye íntegramente la actualización V7.2.2 CRM y su matriz corregida de 109 servicios, además de la recuperación de piezas pequeñas en retazos.

## Actualizar el repositorio y Render

El paquete es acumulativo sobre V7.2.0, V7.2.1 y V7.2.2, incluida la revisión CRM 20261215. Puede aplicarse directamente sobre V7.2.1 sin instalar los paquetes intermedios.

1. Descomprime y copia todo el contenido del ZIP en la raíz del repositorio existente `VILLOUTAS/tableros`, combinando carpetas y reemplazando los archivos coincidentes.
2. Conserva el servicio Render, sus variables, la base PostgreSQL y el mismo `DATABASE_URL`. Conserva las fotografías y archivos que el paquete no reemplaza.
3. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

4. Publica los cambios en el repositorio que utiliza Render y despliega el mismo servicio.
5. Build: `npm ci --include=dev && npm test && npm run build`. Start: `npm start`.
6. Comprueba `/api/health`: `version: "8.0.0"`, `build: "viajes-despachos"`. La cabecera debe mostrar V8.0.0. Actualiza la página del navegador.

Los viajes se guardan como documentos nuevos. Las cotizaciones, revisiones, cálculos, registros de producción, tarifas registradas y pagos existentes se conservan. Si la matriz CRM aún no estaba instalada, su actualización se aplica una sola vez al iniciar. Los cambios administrativos posteriores permanecen al reiniciar.

## Dónde programar viajes

- **Despachos → Viajes: entregas y retiros**.
- **CRM Producción → Despachos → Programar viaje de despacho**.
- En el calendario Total también se puede abrir la programación de un viaje.

Logística, Administrador y Superadministrador pueden crear y editar viajes. Producción, Supervisor, Finanzas y los demás perfiles internos conservan sus consultas según el alcance de sus proyectos. Los operadores y externos con cuenta pueden consultar los viajes asignados a su persona. Los clientes y visitantes no acceden a las rutas internas.

## Reservar una fecha y agregar las paradas después

1. Pulsa **Nuevo viaje**. Define nombre, salida y retorno; los horarios son opcionales.
2. Agrega origen, vehículo/patente, transportista y personas asignadas. Se puede indicar un conductor sin cuenta.
3. Guarda el viaje aunque todavía no tenga pedidos ni retiros. Quedará reservado en el calendario.
4. Abre el mismo viaje y continúa agregando paradas cuando se confirmen.

Las personas asignadas aparecen en el calendario de Operadores. Sus cuentas reciben acceso a los pedidos que deben transportar. También se crea una actividad de despacho asociada en Operadores y tareas. La fecha, el equipo y el cierre de esa actividad se administran desde el viaje, para mantener una sola programación.

## Entregas de ida a clientes

**Entrega de pedido** permite seleccionar cliente/proyecto y uno o varios pedidos del mismo proyecto. Se cargan automáticamente cliente, proyecto, identificación del pedido, contacto, factura, guía y productos/cantidades disponibles. La dirección puede ajustarse al destino de la entrega.

Si ya existe un despacho valorizado, utiliza **Agregar despacho ya registrado**. Así queda asociado al viaje y se evita mostrarlo otra vez como evento individual del calendario.

Para cargas parciales, marca la opción e indica exactamente qué se cargará. Las cantidades generales del pedido se muestran como referencia; el detalle de carga identifica la parte de ese viaje.

Los datos actuales de los pedidos se consultan mientras el viaje se planifica. Al finalizar, la hoja de ruta conserva la información registrada para consulta histórica.

## Retiros de proveedores en el retorno

**Retiro de proveedor** agrega una parada de retorno con:

- Proveedor, dirección, comuna, contacto y teléfono.
- Fecha y hora previstas.
- Orden de compra o referencia del documento.
- Productos del catálogo o descripción manual, código, cantidad y unidad.
- Indicaciones para la carga y observaciones.

Se pueden preparar las paradas y completar sus productos después. Estos datos constituyen la planificación del retiro y su hoja de ruta.

## Orden y estados del viaje

Las paradas se agrupan por **Ida** y **Retorno**. Las flechas permiten ordenar las paradas de cada tramo. Las fechas de las paradas deben quedar dentro de la salida y retorno del viaje.

| Estado | Uso |
| --- | --- |
| Borrador / reserva | Programación preliminar |
| Programado | Viaje planificado |
| En ruta | Viaje en ejecución |
| Finalizado | Todas las paradas tienen resultado registrado |
| Cancelado | Se conserva el registro y se libera su programación |

Cada parada tiene resultado Pendiente, Realizado o No realizado/incidencia. Una incidencia requiere una explicación. Para finalizar el viaje deben quedar registradas todas las paradas. La hoja finalizada permanece en consulta.

Registrar una parada realizada conserva el flujo comercial del pedido: la entrega del pedido y su guía se gestionan con los controles existentes. El viaje conserva historial y versiones de sus cambios.

## Calendarios y hoja de ruta

Los viajes aparecen en **Despachos**, **Operadores** y **Total**, en Mes y Semana, durante todos sus días programados. Cada día indica viajes, entregas y retiros. La actividad asociada no duplica el evento del viaje.

Logística y Administración pueden arrastrar un viaje a otro día. Se abre su hoja para revisar y guardar las nuevas fechas; se desplazan también las fechas de las paradas. También pueden editar las fechas directamente en el viaje.

**Descargar hoja de ruta CSV** entrega la versión guardada con el orden de ida y retorno, pedidos, facturas/guías, contactos, productos, cantidades, documentos de retiro e indicaciones. Se puede abrir en Excel o compartir con el equipo de transporte.

## Cotizaciones y remuneraciones

Los precios de despacho mantienen su cálculo y sus facturas. Programar entregas y retiros en un viaje conserva la valorización existente y no crea un segundo cobro de transporte.

La programación de ruta crea una actividad operativa sin incentivo automático. Los servicios remunerados se registran con sus unidades y tarifas en la matriz, como en la versión anterior. Los avances reales, sus participantes, validaciones y pagos mantienen su historial al mover el viaje.

## Cambios anteriores incluidos

- Optimización longitudinal, transversal o sin priorizar; veta independiente, consumo de disco y aprovechamiento de retazos.
- Editor de piezas y descarga PDF/DXF por placa guardada, con layers configurables.
- CRM por estados, calendarios mensuales/semanales y actividades de varios días.
- Cantidades por pedido y resumen diario imputado al inicio, sin duplicar por personas o servicios.
- Actividades y reservas sin proyecto, bloques horarios y cancelación de reservas.
- Plazos configurables y colores por avance/atraso.
- Panel diario/semanal/mensual, programado versus ejecutado y reportes de mano de obra.
- Matriz corregida de 109 servicios, carga masiva Excel y conservación de referencias históricas.
- Necesidades de insumos, herramientas y máquinas, y controles de acceso.

La versión de la aplicación es 8.0.0. El motor geométrico/de precios conserva sus identificadores históricos 7.2 para mantener la compatibilidad de los cálculos guardados. Recalcular una cotización sigue creando una nueva revisión.

Consulta `docs/VALIDACION_V8.0.md` y `docs/MANIFIESTO_V8.0.json`.
