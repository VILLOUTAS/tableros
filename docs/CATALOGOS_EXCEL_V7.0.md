# Catálogos por Excel V7

En Administración → Catálogos y precios por Excel descarga el archivo vigente. Contiene Tableros, Tapacantos, Productos, Servicios, Categorías, Relaciones e Instrucciones. No reutilices una matriz antigua como si fuera una descarga actual: conserva identificadores y versiones de la descarga.

## Datos

Incluye código, código de proveedor, proveedor, categoría y ruta completa, nombre, detalle, costo neto, venta mínima neta, venta neta, unidad, activo, stock, marca, dimensiones, espesor, despunte, veta, servicio asociado, pago total del equipo por unidad, referencias de fotografía, peso, presentación y atributos de herrajes/tapacantos.

Los costos solo aparecen con permiso de costos. La tarifa de pago solo aparece con permiso de tarifas. Un Administrador puede administrar el catálogo y ventas, pero necesita permiso específico para costos. Producción y Finanzas pueden configurar tarifas por el módulo de servicios; la carga masiva de catálogo corresponde a Administración o Superadministración. Clientes y visitantes no acceden al archivo.

| Campo o acción | Resultado |
| --- | --- |
| ACTUALIZAR | Crea una revisión de la referencia identificada por `_ID` o código. |
| NUEVO | Crea una referencia; deja `_ID` y `_Version` vacíos e indica un código único. |
| INACTIVAR | Retira la referencia de nuevas ventas sin borrar su historia. |
| Celda vacía | Conserva el valor anterior. No sirve para borrar un dato. |
| Cero | Escribe cero explícitamente cuando el campo lo permite. |
| Fila eliminada del Excel | No elimina ni inactiva la referencia omitida. |
| `_ID` y `_Version` | Identifican la descarga y detectan revisiones posteriores. No se editan. |
| Categoría completa | Ruta separada por ` / `; permite reclasificar o crear ramas. Comienza por PRODUCTOS o SERVICIOS. |
| Categorías | Hoja de referencia con las ramas vigentes. Reclasifica desde las filas de cada catálogo. |
| Fotografía | Cambia URL/ruta o referencia. Para cargar archivos de imagen utiliza la gestión existente de fotografías. |

Los precios deben ser números netos; evita símbolos de moneda y fórmulas. El Excel admite números decimales y texto decimal con coma. SI/NO se utiliza para atributos booleanos. Máximo 25 MB por archivo y 10.000 filas por catálogo.

Para confirmar una unidad de un servicio pendiente establece Unidad pendiente de confirmar = NO y completa Unidad, venta y mínimo. Los tableros deben tener largo, ancho y espesor válidos; el despunte debe dejar superficie útil positiva. Una referencia antigua con dimensiones pendientes puede conservarse sin cambios; completar sus medidas habilita su uso.

## Relaciones

La hoja Relaciones contiene código principal, grupo, condición OBLIGATORIO/OPCIONAL, código compatible y cantidad por principal. Un grupo puede contener varias alternativas compatibles. Al incluir grupos para un código principal se sustituyen sus relaciones configuradas: conserva todas las opciones que deben seguir disponibles. Omitir sus filas conserva las relaciones anteriores.

La matriz mantiene las reglas Salice ya configuradas. Revisa acabado, serie y compatibilidad al añadir nuevas referencias. Una recodificación conserva la referencia previa como antecedente; para cambiar códigos con relaciones, actualiza también las filas de Relaciones y referencias asociadas en el mismo Excel. Las cotizaciones guardadas conservan sus códigos anteriores.

## Aplicación

Carga el Excel, revisa cantidad de referencias, categorías, filas con error y campos que cambian, con valor anterior y nuevo. Los errores bloquean el lote completo. Corrige el archivo y vuelve a cargarlo.

Al aplicar se comprueban otra vez permisos y versiones. Si otra persona modificó los mismos datos o la configuración, descarga o previsualiza nuevamente. La previsualización vence en una hora y solo puede aplicarse una vez. Todos los cambios se confirman en una transacción; una falla revierte el lote completo.

Las cotizaciones anteriores conservan sus importes. Las nuevas ventas, revisiones técnicas y duplicaciones utilizan referencias y precios vigentes. Un archivo descargado y cargado sin editar no crea revisiones de productos.
