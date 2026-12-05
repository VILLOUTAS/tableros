# Validación V7.2.0

Pruebas locales con datos sintéticos, 5 de diciembre de 2026. Esta validación corresponde al paquete; no implica publicación en GitHub/Render ni una prueba física de la CNC.

## Resultados

- 122 pruebas Node aprobadas, 0 fallidas, 0 omitidas.
- Compilación Vite correcta con Node 24. Permanece el aviso de tamaño del paquete principal.
- Chromium de escritorio: editor, arrastre real, posiciones exactas, medidas, deshacer/rehacer, bloqueo, reserva, reoptimización, aplicación, revisión y guardado; PDF y DXF descargados.
- Chromium: creación y edición de recursos, conservación del nombre de la actividad al incluir insumos, cantidades previstas/reales y configuración de layers.
- Chromium: calendarios mensuales y semanales, todos los días de intervalos, filtro por externo, fabricación, despachos y total. Sin errores JavaScript.
- Vista móvil de 390 × 844 sin desbordamiento global en las pantallas revisadas.
- DXF descargados abiertos con un lector independiente ezdxf: unidades mm y auditoría sin errores.

## Geometría y precios

Las pruebas anteriores del motor V7.1 se conservan: el caso de 16 piezas utiliza dos placas con V7.0 y una con V7.1/V7.2, con veta fija; 96 combinaciones de geometrías, prioridades y disco de 2–5 mm verifican cantidades, límites, separación y cortes.

Se agregan 48 reconstrucciones de propuestas variadas en el editor. Se conservan coordenadas, cantidades de placas y venta neta al aplicar la misma distribución. También se prueban múltiples materiales, reservas exactas y cambios de número de placas con sus efectos en el precio.

Los planos manuales rechazan identidades repetidas, faltantes o ajenas; colisiones, disco insuficiente, límites, giro contra veta y distribuciones sin una secuencia de subdivisiones rectangulares. Las dimensiones se obtienen de las piezas de origen. La edición de posiciones no permite enviar un costo o tamaño de placa arbitrario al servidor.

Las propuestas automáticas sin restricciones mantienen el motor V7.1. La reoptimización con bloqueos/reservas es una búsqueda acotada; no certifica el mínimo matemático para cualquier conjunto. No se dispone de todas las piezas del proyecto original de diez placas para afirmar una reducción exacta a nueve en ese proyecto particular.

## Datos, recursos y permisos

- Guardar un plano manual crea una revisión y conserva el snapshot anterior.
- Un intento inválido no reemplaza el plano guardado. El DXF usa ese snapshot guardado.
- Una persona activa se puede asignar a una tarea fuera de su especialidad, conservando los permisos de acceso.
- Recursos por actividad con costos protegidos, historial y control de versiones. Una edición concurrente se rechaza.
- La misma solicitud identificada de actividad general produce una sola actividad. Un recurso inválido revierte la creación completa.
- Plantillas aplicadas a servicios nuevos sin alterar necesidades de tareas históricas ni duplicarlas al consultar operaciones.
- Recursos de tareas incluidos en las necesidades y en costos por proyecto sin multiplicarlos por participantes. La mano de obra conserva su registro y reparto anteriores.
- Las pruebas PostgreSQL existentes de transacciones, carga de catálogos, repetición de migraciones, cotizaciones y pagos continúan aprobadas.

## Alcance DXF

DXF ASCII AC1015, mm, líneas de contorno y asignación por terminación de cada lado. Se prueba la correspondencia de un lado a 45° al rotar una pieza. Contorno de fábrica y textos opcionales; nombres únicos y colores ACI válidos.

El modelo actual es rectangular. Se declaran los layers configurables de curvas, perforaciones y ranurados, sin emitir geometrías inexistentes. No se genera código NC ni se verificó físicamente CNC BRIDGE CUTTING SYSTEM V1.1.67. La compensación y preparación del programa se realizan en el software de máquina.

Referencias del formato: [Autodesk DXF Header](https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-DXF/files/GUID-A85E8E67-27CD-4C59-BE61-4DC9FADBE74A.htm) e [INSUNITS](https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Core/files/GUID-A58A87BB-482B-4042-A00A-EEF55A2B4FD8.htm).
