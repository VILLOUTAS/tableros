# Operación V7: tareas, equipos y pagos

## Pedido y tareas

El pedido facturado y pagado genera sus servicios desde la venta. Producción, Logística, Instalación y Administración pueden asignar equipos habilitados para el área. El encabezado reúne cliente, proyecto y código para distinguir nombres repetidos. Los operadores e instaladores conservan consulta de lo asignado y pueden cerrar sus tareas cuando la cantidad está validada.

La tarea puede comenzar sin operador asignado. No es necesario agendar transporte para producir o pasar un pedido procesado y revisado a Despacho. La programación de viajes sigue en Despachos.

## Trabajo por día

En Panel → Servicios y tareas pendientes elige la fecha. Asigna una o varias personas y fecha de inicio; el término previsto es opcional. El trabajo abierto sigue apareciendo después del término previsto hasta su cierre real. En espera exige un motivo, por ejemplo falta de material o definición de un corte.

Registra la cantidad realizada por **todo el equipo una sola vez** y las observaciones del día. No se exigen minutos ni horas. La suma de todos los avances no puede superar la cantidad del pedido, incluyendo los registros anteriores. Los avances de varias fechas pueden completar una misma tarea.

La asignación tiene vigencia desde una fecha. Si cambia la cuadrilla, los nuevos días usan el equipo correspondiente a esa fecha. Los días ya registrados conservan sus participantes. Para un avance sin responsable se puede asignar posteriormente su equipo en Registros diarios; se conserva la tarifa que tenía al registrarse.

## Actividades generales

Nueva actividad general permite registrar carga/descarga de camión, movimiento con grúa horquilla, preparación/separación de material, aseo, mantención u otras tareas. Escribe nombre, detalle, fecha inicial y equipo. El registro diario exige describir lo realizado. Puede continuar varios días y cerrarse después.

Por defecto una actividad general registra trabajo, sin incentivo adicional. Administración, Producción o Finanzas pueden definir una unidad y tarifa de incentivo cuando corresponda. El Supervisor puede crear actividades generales y revisar registros; no obtiene permisos de costos, catálogos, usuarios ni modificación de precios.

Un servicio adicional del pedido que no exista en la matriz se agrega mediante Servicio no codificado, indicando cantidad, unidad, área y motivo. Si falta tarifa, un perfil autorizado puede completarla antes de la revisión mensual. No se reemplazan las tarifas de registros ya valorizados.

## Reparto y validación

La tarifa de servicio es el **importe total del equipo por unidad**. Por ejemplo: 10 unidades × $1.000 = $10.000; entre dos participantes corresponde $5.000 a cada uno. Para $10.001 entre tres corresponden $3.334, $3.334 y $3.333, con orden estable de identificadores. La producción física sigue siendo 10 unidades.

1. El encargado registra el avance diario.
2. Un perfil autorizado aprueba la validación diaria.
3. En Revisión mensual selecciona registros del mes y apruébalos. Deben tener validación diaria, equipo y tarifa. La aprobación guarda usuario y fecha.
4. Administración o Finanzas registra el pago desde servicios por pagar con fecha y referencia del comprobante.

El sistema bloquea el pago nuevo sin revisión mensual y el pago repetido de un registro. Un cierre de producción o la confirmación de pedido listo no crea un pago. Un importe cero no genera una transferencia pendiente.

El reporte por persona muestra fecha, cliente/proyecto, servicio, producción del equipo, número de participantes e incentivo individual cuando el perfil tiene permiso. El CSV respeta las restricciones de importes. El Panel conserva el resumen de servicios por pagar para Administración, Logística, Finanzas y Superadministración.

Los registros y comprobantes antiguos mantienen sus importes y reglas anteriores; no requieren volver a pagar ni reconstruir su historia.
