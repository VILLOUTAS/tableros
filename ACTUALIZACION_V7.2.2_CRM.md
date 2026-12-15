# Casa Diseño · V7.2.2, revisión CRM 20261215

Este paquete acumulativo actualiza una instalación V7.2.0, V7.2.1 o V7.2.2. Incluye la recuperación de retazos de V7.2.2 y los ajustes de CRM y matriz. Puede instalarse directamente sobre V7.2.1; no es necesario instalar el paquete V7.2.2 anterior.

## Instalación en el repositorio y Render actuales

1. Descomprime y copia los archivos respetando sus carpetas en la raíz del repositorio `VILLOUTAS/tableros`. Confirma el reemplazo de los archivos existentes y agrega los nuevos.
2. Conserva el servicio Render, la base PostgreSQL y su `DATABASE_URL`. Los archivos del paquete no contienen cuentas ni datos de producción.
3. Ejecuta `npm ci --include=dev`, `npm test` y `npm run build`. El inicio sigue siendo `npm start`.
4. Publica el cambio en el repositorio que utiliza Render. La primera ejecución aplica una actualización atómica de 109 servicios. Conserva las referencias anteriores y los costos de compra configurados; actualiza códigos coincidentes y agrega los cinco nuevos servicios.
5. Comprueba `/api/health`: debe indicar `version: "7.2.2"` y `build: "crm-20261215"`. Actualiza la página del navegador.

## Calendario y programación

- Cada tarjeta indica sus tableros y/o placas guardados. Cada día muestra el volumen programado, los inicios y las actividades en continuación.
- El total físico se imputa una sola vez, al inicio de producción. Una cotización con varios servicios o participantes no multiplica el volumen. Los días intermedios siguen mostrando la actividad.
- Mes y Semana conservan los filtros por persona, cliente, proyecto y actividad. El resumen respeta los filtros seleccionados.
- Producción, Administradores, Superadministrador y Supervisor pueden arrastrar trabajos o usar **Reprogramar**. Primero se revisan las nuevas fechas y luego se guardan. Arrastrar desde un día intermedio desplaza el intervalo completo.
- Al mover una programación de proyecto se trasladan las tareas pendientes de la misma agenda contenidas en su intervalo. Se conserva el equipo y su secuencia de asignación. Las tareas sin fecha o fuera del intervalo conservan sus fechas.
- Los registros reales de producción, validaciones y pagos conservan sus fechas, participantes e importes. Los cambios de planificación tienen control de versión e historial.
- La confirmación del transporte mantiene sus permisos y su flujo en Despachos.

## Actividades sin proyecto y reservas

En **CRM Producción → Trabajo o reserva sin proyecto**, o **Operadores y tareas → Nueva actividad general**, se pueden crear trabajos con material de terceros, actividades internas y reservas para ventas pendientes.

Se puede elegir agenda, cliente o referencia informativa, fechas, personas, bloque horario y cantidades de tableros/placas. El bloque horario se muestra en cada día del intervalo. Para trabajos codificados, selecciona el servicio de la matriz y su cantidad: la unidad y tarifa provienen del servicio y el pago total se divide entre participantes. Los recursos de insumos, herramientas y máquinas siguen disponibles.

Las reservas aportan volumen a la planificación y no generan producción ni pagos. **Cancelar reserva** libera esa capacidad y conserva el historial. Cuando la venta se concrete, libera la reserva y programa el pedido correspondiente para evitar duplicar capacidad. Las actividades generales libres pueden registrarse sin incentivo.

## Plazos y colores

En **Configuración → Plazos de ejecución y colores del CRM** se establecen los días y la forma de contarlos. Predeterminado confirmado: días hábiles desde el hito **Facturado y pagado**; para una actividad sin pago registrado, desde su inicio programado. El día del hito es día cero.

| Tipo | Plazo predeterminado |
| --- | ---: |
| Corte de tableros y enchape | 3 días |
| Corte de placas | 2 días |
| Instalaciones | 7 días |
| Postventa | 10 días |

Fabricación y otras actividades permiten configurar su propio plazo. Los días hábiles excluyen sábados, domingos y las fechas adicionales ingresadas en Configuración. Los feriados no se inventan: se agregan a esa lista. Las fechas de fin planificadas pueden editarse por trabajo.

| Color | Situación |
| --- | --- |
| Gris | Por pagar |
| Azul | Pagado, por iniciar |
| Amarillo | En producción |
| Rojo | Fuera de plazo, aún sin terminar |
| Naranjo | Trabajo terminado / listo para entrega |
| Verde | Trabajo entregado |

Las actividades internas y reservas sin cobro indican **Programado** o **Reserva**, sin afirmar que recibieron un pago. Una entrega o un trabajo terminado conservan su condición aunque el plazo haya vencido. Si falta la fecha histórica del pago, la tarjeta señala el uso del inicio programado.

## Panel diario, semanal y mensual

El selector del Panel cambia el intervalo de ventas e indicadores de producción. **Programado versus ejecutado** muestra tableros y placas, tareas, reservas y detalle diario. El detalle de servicios e instalaciones mantiene separadas sus unidades.

Lo ejecutado utiliza registros físicos validados del equipo y no suma de nuevo las participaciones individuales. El ingreso histórico a Despacho se usa como respaldo para pedidos sin registros de corte, indicado expresamente. Los avances pendientes de validación se informan aparte. El volumen programado incluye las reservas vigentes; el avance compara el volumen del intervalo y puede superar 100% si se ejecuta trabajo programado antes.

El resumen de remuneraciones conserva su revisión mensual y controles de pago, independientemente del intervalo seleccionado para producción.

## Matriz de servicios

Fuente: `catalog/MATRIZ_SERVICIOS_20261214.xlsx`, copia idéntica del Excel corregido recibido. Contiene 109 códigos únicos, sin precios mínimos superiores a la venta ni tarifas de pago inválidas. Incluye J90 = 1.000 y las cinco filas de movimientos y terrenos corregidas.

Los nuevos valores se aplican al catálogo y a trabajos nuevos. Las cotizaciones guardadas, sus revisiones, tareas ya creadas y pagos mantienen sus importes registrados. La actualización se aplica una sola vez; los cambios administrativos posteriores permanecen al reiniciar.

El archivo generado se reproduce con `node scripts/import-matrix-v722.mjs`. La carga y descarga masiva de Excel continúa disponible en Administración.

## Validación

Consulta `docs/VALIDACION_V7.2.2_CRM.md`. El paquete conserva PDF, DXF, editor manual, optimización con prioridad longitudinal/transversal/sin priorizar, control independiente de veta y recuperación de piezas pequeñas en retazos. No incluye modelos 3D.
