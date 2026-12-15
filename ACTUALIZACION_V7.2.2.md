# Actualización V7.2.2 · Recuperación final de retazos

Antecedente de la recuperación de retazos. Para la entrega CRM 20261215 y sus 150 pruebas, consulta [ACTUALIZACION_V7.2.2_CRM.md](ACTUALIZACION_V7.2.2_CRM.md).

Actualización acumulativa sobre V7.2.0 o V7.2.1. Incluye la corrección anterior de prioridades y soluciona la falta de aprovechamiento de sobrantes dentro de las franjas.

## El problema identificado

El esquema V7.2.1 permitía apilar piezas dentro de una columna solo cuando su medida a lo largo de la franja coincidía exactamente. Una pieza más corta podía caber físicamente en un retazo, pero no era considerada para esa columna.

El ejemplo informado muestra un retazo de **885 × 295 mm** y dos piezas de **675 × 100 mm**. Ambas caben sin cambiar su orientación, incluso con 5 mm de disco. La restricción de coincidencia exacta estaba impidiendo ese aprovechamiento.

## Corrección

1. Se generan las franjas longitudinales o transversales y sus cortes de trozado/ajuste.
2. Antes de aceptar placas adicionales se intenta trasladar todas sus piezas a retazos vacíos de las placas anteriores.
3. Los retazos pueden subdividirse para piezas de menor medida. Sus cortes se identifican como una fase final de recuperación y aparecen después de los cortes principales.
4. Solo se confirma el traslado si caben todas las piezas de la placa que se desea eliminar. Si no caben, se conserva la distribución completa anterior.

La recuperación conserva las posiciones de las piezas ya ubicadas y las coordenadas de sus cortes. Respeta veta, orientación permitida, dimensiones y consumo de disco; no ocupa reservas de retazos. Se evalúa sobre las distintas propuestas de franjas antes de escoger el resultado.

**La prioridad de dirección se aplica a las franjas principales. No obliga a desperdiciar un retazo ni limita sus cortes locales a las tres etapas del esquema principal.** Esto reemplaza la restricción de etapas indicada en la documentación V7.2.1 para el aprovechamiento final de sobrantes.

Sin priorizar mantiene la búsqueda de distribuciones libres y también compara las propuestas con recuperación. La búsqueda sigue siendo heurística, sin garantía de mínimo matemático para cualquier lista de piezas.

## Proyecto ya guardado

Después de instalar, abre la cotización y pulsa **Recalcular con V7.2.2**. Selecciona la prioridad y guarda la nueva revisión. El plano y precio anteriores permanecen en Historial. Abrir una cotización o editar sus metadatos no recalcula automáticamente su distribución.

PDF, DXF, resumen de materiales, cobro por placa y consumo para despachos utilizan el resultado guardado. Si la nueva revisión utiliza menos placas, los valores derivados de esa cantidad se actualizan con las reglas vigentes de la cotización revisada.

## Instalación

Este ZIP contiene los archivos modificados y nuevos desde V7.2.0; sirve para actualizar V7.2.0 o V7.2.1 sin instalar por separado el ajuste anterior.

1. Guarda los trabajos abiertos y conserva un respaldo del repositorio/base actuales.
2. Descomprime el ZIP. Copia **todo su contenido en la raíz del repositorio existente**, combinando `src/`, `tests/` y `docs/` y reemplazando archivos coincidentes. Conserva el resto de los archivos y fotografías.
3. Mantén el mismo PostgreSQL, `DATABASE_URL`, cuentas y variables.
4. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

5. Sube los cambios a GitHub y despliega el mismo servicio Render. Build: `npm ci --include=dev && npm test && npm run build`. Start: `npm start`.
6. `/api/health` y la cabecera deben indicar **7.2.2**. Actualiza el navegador después del despliegue.

Los archivos de la V7.2.1 usados como base se compararon con el repositorio en el commit a440a182bd49f403cb54b95277048db4c978fafa: coinciden. La entrega no publica automáticamente en GitHub ni Render.

## Pruebas

134 pruebas aprobadas, 0 fallidas, 0 omitidas; compilación correcta. Incluye la reproducción del retazo 885 × 295 con dos piezas 675 × 100 y 5 mm de disco, el caso transpuesto, preservación de los cortes previos, rollback de traslados incompletos, reservas, veta e historial.

En navegador se guardó y exportó en PDF/DXF un modelo equivalente con ese retazo y esas piezas, utilizando una placa. También se probaron las tres opciones y la vista móvil. Consulta `docs/VALIDACION_V7.2.2.md`.
