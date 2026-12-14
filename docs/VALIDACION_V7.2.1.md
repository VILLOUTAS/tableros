# Validación V7.2.1

Pruebas locales con datos sintéticos, 14 de diciembre de 2026.

- 128 pruebas Node aprobadas, 0 fallidas, 0 omitidas.
- Compilación Vite correcta. Permanece el aviso previo de tamaño del paquete principal.
- La base V7.2 coincide con los archivos del repositorio en el commit e785a4f00cd41cd9292676a0042f06ccfefb6f12.

## Motor

El caso reproducible de 16 piezas utiliza dos placas con las prioridades por franjas y una con Sin priorizar. En los tres modos se mantienen las dimensiones y la veta longitudinal de las piezas. Esto verifica que las prioridades afectan al esquema de corte y que el modo libre sigue buscando alternativas con menos placas.

Diez conjuntos variados, cuatro valores de disco (2, 3, 4 y 5 mm) y tres modos producen 120 distribuciones verificadas. Se comprueban cantidades, veta, límites, ausencia de solapamientos, consumo de disco y que ningún corte atraviesa una pieza. En modo libre el número de placas es igual o inferior al de ambas alternativas por franjas en estos conjuntos.

En las distribuciones priorizadas todos los cortes principales recorren el largo o ancho útil según la selección. Los cortes se agrupan por etapas y cada recorrido del árbol contiene un máximo de dos cambios de eje. El llenado de columnas se comprueba con un caso que apila piezas compatibles dentro de una misma franja.

Las ejecuciones repetidas son deterministas. No se afirma una solución global óptima para cualquier lista de piezas.

## Datos y revisiones

La API incorpora la nueva política a cálculos nuevos o revisados. Una cotización V7.2 sin esa política conserva su snapshot al editar solo metadatos. Recalcular agrega la política y archiva el resultado anterior. Las posiciones de una distribución manual se conservan.

Las pruebas anteriores de roles, recursos, catálogos, pagos, concurrencia y migraciones PostgreSQL siguen aprobadas.

## Interfaz y documentos

Chromium de escritorio: tres opciones correctas, cambio de modo, guardado, descarga de PDF y DXF de cada alternativa, y selector en Material y piezas. Sin errores JavaScript.

Chromium móvil 390 × 844: selector y resultado sin desbordamiento global; los planos y tablas se desplazan dentro de sus tarjetas.

Se revisó el PDF con prioridad transversal: todas las separaciones principales figuran antes de los cortes secundarios. El encabezado indica PRIORIDAD TRANSVERSAL. Los DXF de los tres modos abrieron con unidades mm y auditoría sin errores con ezdxf.

No se modificó ni se probó físicamente el software de la CNC. La exportación conserva las reglas DXF ya entregadas en V7.2.
