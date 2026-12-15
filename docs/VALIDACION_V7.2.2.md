# Validación V7.2.2

Pruebas locales con datos sintéticos, 14 de diciembre de 2026.

- 134 pruebas Node aprobadas, 0 fallidas y 0 omitidas.
- Las 128 pruebas anteriores permanecen vigentes; sus comprobaciones de la política V7.2.1 siguen ejecutando el motor histórico correspondiente. Las comprobaciones de la API actual utilizan la política V7.2.2.
- Compilación Vite correcta. Permanece el aviso previo de tamaño del paquete principal.
- Base V7.2.1 comparada con el commit a440a182bd49f403cb54b95277048db4c978fafa del repositorio.

## Regresión informada

Se construyó un panel con un retazo exacto de 885 × 295 mm y una segunda placa con dos piezas de 675 × 100 mm. Con disco de 5 mm, la recuperación las ubica dentro de ese retazo y elimina la segunda placa.

La prueba comprueba que las piezas originales de la primera placa mantienen sus posiciones, y que todos sus cortes originales conservan eje, coordenadas y recorrido. Los cortes nuevos se sitúan al final de la secuencia, dentro del retazo. El dato de entrada permanece intacto.

Se ejecuta además el optimizador completo con un modelo equivalente: una franja de 400 mm de alto, una pieza de 450 × 400 mm y una columna de 885 mm con una pieza de 885 × 100 mm. Las dos piezas adicionales de 675 × 100 mm requieren dos placas con V7.2.1 y una con V7.2.2. El caso transpuesto también pasa, respetando la veta transversal de las piezas.

Se prueba el espacio insuficiente: si falta sitio para una de las piezas, se descarta todo el intento y se conserva la distribución previa. También se comprueban presupuesto de búsqueda agotado, reservas y prohibición de giros que contradigan la veta.

No se dispone del archivo de piezas completo de la cotización BLANCO 15; la reproducción usa las medidas identificadas del retazo y de las dos piezas mostradas, no una copia de toda esa cotización.

## Geometrías y datos

Ocho conjuntos variados, dos valores de disco y tres modos generan 48 comparaciones con V7.2.1. Se verifican cantidades, medidas, límites, separación por disco, veta, ausencia de cortes que atraviesen piezas, conservación de la dirección de los cortes principales y fase final de recuperación. En estos conjuntos no aumenta el número de placas frente a V7.2.1.

La API conserva snapshots V7.2.1 al editar metadatos. Recalcular crea una revisión con la nueva política y archiva el resultado anterior. El DXF utiliza el plano guardado. Las pruebas anteriores de catálogos, recursos, roles, pagos, concurrencia y migraciones PostgreSQL siguen aprobadas.

## Navegador

Chromium: selección longitudinal/transversal/sin priorizar antes y después de optimizar; guardado, PDF y DXF. Un modelo con el retazo y las dos piezas anteriores se guardó con una sola placa y cuatro piezas totales. Vista móvil 390 × 844 sin desbordamiento global y sin errores JavaScript.

Los cambios no generan código NC ni modifican la configuración física de la CNC. La exportación DXF conserva las reglas entregadas en V7.2.
