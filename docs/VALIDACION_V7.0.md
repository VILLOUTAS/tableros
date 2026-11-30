# Validación de la entrega V7.0.0

Validación realizada el 29 de noviembre de 2026, zona America/Santiago, con datos sintéticos y una copia del código. No se modificó una base real ni se publicaron cambios de producción.

## Resultado

- Node 24.22.3, instalación reproducible con `npm ci --include=dev`.
- `npm test`: **104 pruebas aprobadas, 0 fallidas, 0 omitidas**.
- Compilación Vite correcta. Se mantiene un aviso de tamaño del paquete principal; no es un fallo de compilación.
- Chromium: flujo de equipos, avances, validación diaria y mensual; filtros del CRM; duplicación; descarga y recarga del Excel; apertura de plano y exportación PDF. Sin errores de JavaScript.
- Vista de escritorio 1440 × 1000 y móvil 390 × 844. El panel móvil no presenta desbordamiento horizontal.
- PDF de prueba de tres páginas: resumen, listado y plano. Verificación visual del plano y de sus cortes, retazos, consumo de disco y firmas.

## Optimización

Se reconstruyó como prueba la geometría de las dos placas del pantallazo: útil 2580 × 1810 mm, disco 5 mm, 13 piezas en la penúltima y 3 en la última, con orientación longitudinal fija. El motor V7 ubica las tres P003 de 177 × 624 mm en las cavidades junto a la pieza P004: coordenadas (344,628), (526,628) y (708,628). Las 16 piezas quedan en una sola placa.

La prueba comprueba límites del tablero, separación por disco, orientación, cantidad conservada, retazos y cortes guillotina que no atraviesan piezas. El resultado original no se muta. Pruebas adicionales usan geometrías variadas, ambos modos y disco de 2, 3, 4 y 5 mm; V7 no aumenta las placas frente al motor anterior para esos casos.

Esta prueba resuelve las dos placas visibles. No se contó con el archivo completo del proyecto de diez placas para ejecutar su resultado global. El algoritmo hace una búsqueda acotada de reubicaciones y no promete el óptimo matemático de todo conjunto posible.

## Operación y pagos

Se verificaron generación automática, producción sin responsable, equipos de varias personas, vigencia por día, tarifa congelada, avance de varios días, espera, cantidad registrada una vez y reparto exacto de pesos. Dos avances concurrentes no pueden exceder el pedido. Dos solicitudes de pago del mismo registro generan un pago único.

Se bloquea el pago nuevo sin aprobación mensual. La asignación tardía conserva tarifa y cantidad. Se probó cierre hacia Despacho sin transporte, actividades generales con permisos del Supervisor, servicio no codificado con tarifa pendiente y asignación de equipo. Los registros anteriores conservan sus importes.

## Catálogo e historia

La descarga/recarga sin editar no crea revisiones de referencias. Se probaron nuevos productos/servicios, reclasificación, inactivación, recodificación con sucesor, cero explícito, celdas vacías, fórmulas rechazadas, restricciones de costos y detección de cambios posteriores a la descarga.

Las pruebas SQL usan PGlite, motor PostgreSQL embebido. Se probaron migraciones repetidas, aplicación de lote y rollback completo ante un error deliberado en la segunda inserción. Ese caso imprime un error SQL esperado en la salida de pruebas; la prueba comprueba que no queda aplicada ninguna parte del lote y finaliza correctamente.

También se probaron duplicación de grupos completos, repetición de entregados a precios actuales, referencias retiradas como borradores y conservación del proyecto original. Un cambio comercial de estado en una cotización V6.1 conserva motor, snapshots, resumen, revisión e historia.

La validación contra el servicio Render y la base real debe realizarse después de instalar el paquete, siguiendo ACTUALIZACION_V7.0.md.
