# Actualización completa V7.1.0

Este paquete consolida V7, la reparación de carga y el ajuste de responsables reales. Se instala sobre el repositorio y servicio Render existentes, manteniendo la misma base PostgreSQL.

## Instalación recomendada

1. Conserva un respaldo de la base y del código actual.
2. Abre tu repositorio VILLOUTAS/tableros en GitHub Desktop y ejecuta Fetch/Pull.
3. Descomprime el ZIP y copia **todo su contenido en la raíz del repositorio**, combinando carpetas y reemplazando archivos coincidentes. Conserva .git, .env, credenciales y fotografías propias.
4. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

5. Revisa los cambios, crea el commit `Actualizar Casa Diseño a V7.1.0` y realiza Push origin.
6. Render debe actualizar **el mismo servicio**. Mantén `DATABASE_URL`, las demás variables y el comando Build `npm ci --include=dev && npm test && npm run build`; Start `npm start`; Health `/api/health`.

La comprobación de salud debe informar `7.1.0` y PostgreSQL. Este paquete no crea otra base ni reinicia cuentas.

## Si cargas desde la web de GitHub

Carga los archivos de raíz en la raíz y las carpetas completas src, tests y docs en sus rutas correspondientes. No omitas las carpetas ni coloques src dentro de otro src. El error de carga anterior se produjo porque quedaron archivos nuevos ausentes y otros desactualizados dentro de src.

Verifica que existan, entre los demás archivos actualizados:

- src/v71-optimizer.js
- src/v71-calendar.js
- src/v71-calendar-ui.js
- tests/v71.test.mjs

También deben actualizarse logic.js, main.js, v51-ui.js, v51-domain.js y los archivos de servidor y versión incluidos. No basta con subir solo los tres módulos nuevos. Para una carga completa y verificable se recomienda GitHub Desktop.

## Aplicar el nuevo optimizador a un proyecto guardado

Los planos y precios anteriores se conservan. Abre la cotización y pulsa **Recalcular con V7.1** para crear una nueva revisión con productos vigentes; revisa piezas, veta, material y consumo de disco antes de guardar. El nuevo cálculo debe indicar motor 7.1. El anterior permanece en Historial.

El motor busca nuevas subdivisiones de los rectángulos libres, además de probar reubicaciones sobre el plano inicial. El primer corte puede tener prioridad longitudinal o transversal; los cortes secundarios pueden cambiar de dirección sin girar una pieza cuya veta esté fijada. Siempre se conserva una secuencia de cortes guillotina.

## Calendarios

En CRM Producción selecciona Calendario y el área. Mes y Semana comparten la misma información; Hoy y las flechas permiten navegar. El intervalo incluye ambos extremos y todos los días programados, también al cruzar meses o años. Si solo se indica inicio, se muestra ese día y se señala que falta definir término: no se inventan fechas futuras.

- Tableros, Placas e Instalaciones conservan sus programaciones existentes.
- Otras actividades toma las tareas generales y sus fechas de inicio y término.
- Fabricación permite programar trabajos asociados al proyecto y muestra servicios de fabricación/armado que ya tengan fechas asignadas.
- Operadores muestra los trabajos por persona y permite filtrar un operador o un subcontratista/externo. Usa el equipo vigente para cada fecha.
- Despachos utiliza los viajes sugeridos o confirmados del módulo existente. La etapa Despacho del pedido sigue indicando listo para entrega o carga.
- Total reúne las agendas. Si un proyecto tiene programación que cubre sus servicios del área ese día, los presenta agrupados; la vista por operadores permite ver el detalle de las tareas asignadas.

En una programación puedes seleccionar personas desde sus fichas; el campo de responsable escrito sigue disponible como referencia. Un nombre escrito manualmente no se convierte automáticamente en una ficha de operador. Las fichas nuevas se crean en Operadores y tareas. No se requieren horas ni se calculan pagos por ocupar días en el calendario.

Esta entrega incluye las correcciones mensuales y de participantes anteriores. Los pagos realizados siguen protegidos. La publicación y la comprobación contra la base real se realizan al desplegar el paquete.
