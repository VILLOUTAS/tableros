# Validación V7.1.0

Pruebas locales con datos sintéticos, 4 de diciembre de 2026. Se comparó el código con main de VILLOUTAS/tableros: la base contiene todos los archivos V7; el paquete V7.1 incorpora además el ajuste anterior de responsables reales que no figuraba en esa revisión del repositorio.

## Verificación

- 113 pruebas aprobadas, 0 fallidas y 0 omitidas, con Node 24.22.3.
- Compilación Vite correcta. Permanece un aviso de tamaño del paquete principal.
- Chromium: ocho calendarios, continuidad diaria, mes/semana, filtro por externo, Fabricación, Despachos y Total. Sin errores JavaScript.
- Vista móvil de 390 × 844 sin desbordamiento de la página; la cuadrícula tiene desplazamiento horizontal propio.
- Exportación PDF de tres páginas y revisión visual de plano con cortes secundarios y lista de piezas.

## Motor

El conjunto reproducible de 16 piezas del test V7.1 de reorganización requiere dos placas con el motor V7.0 y una con V7.1, manteniendo la veta longitudinal y 3 mm de disco. No se modifican las piezas de entrada ni las reglas del motor histórico.

Se verificaron 96 combinaciones adicionales de conjuntos, prioridades longitudinal/sin prioridad y disco de 2, 3, 4 y 5 mm: cantidades completas, piezas dentro de los límites útiles, ausencia de solapamientos, separación por disco y veta conservada. En esos casos V7.1 utiliza igual o menor cantidad de placas que V7.0.

También se probaron las piezas de 872 × 440 mm y 80 × 864 mm en los tres modos y cortes secundarios en ambos ejes. Cada corte permanece dentro de su panel y no atraviesa piezas.

La búsqueda prueba varias estrategias y tiene un presupuesto acotado para evitar bloqueos en importaciones grandes. No garantiza el mínimo matemático de cualquier proyecto. Las fotografías no contienen el listado completo del pedido: no se afirma un resultado global de diez a nueve para ese pedido sin ejecutarlo con su archivo original.

## Calendario y datos anteriores

Se verificaron extremos inclusivos, días intermedios, tareas anuladas, cambios de equipo por fecha, semana lunes-domingo, febrero bisiesto y cambios de mes/año. La vista Total agrupa las tareas cubiertas por una programación del mismo proyecto/área/día; no crea registros ni altera cantidades producidas.

La API de Fabricación valida personas activas, fechas, permisos y versión. Una programación asignada a una cuenta de operador da acceso al proyecto correspondiente, conservando los importes. La actualización concurrente obsoleta se rechaza; se preserva el historial de la programación.

Una cotización reconstruida con motor 7.0 conserva motor, snapshot y resumen tras editar metadatos. Siguen aprobadas las pruebas anteriores de migraciones PostgreSQL, catálogos, despachos, equipos, corrección de responsables y protección de pagos.

No se accedió ni se modificó una base de producción. Verificar la instalación real siguiendo ACTUALIZACION_V7.1.md.
