# Casa Diseño Multiespacio · Plataforma V7.1.0

Actualización completa del repositorio `VILLOUTAS/tableros`. Conserva el servicio existente y su misma base PostgreSQL. Comienza por [ACTUALIZACION_V7.1.md](ACTUALIZACION_V7.1.md).

## Mejoras V7.1

- Motor de corte recursivo: reutiliza sobrantes mediante cortes secundarios en ambas direcciones. Prioridad inicial longitudinal, transversal o sin prioridad; varias estrategias de distribución y comparación con V7. Conserva veta, medidas útiles, despunte y consumo de disco.
- Calendarios de Tableros, Placas, Instalaciones, Otras actividades, Operadores, Despachos, Fabricación y Total. Vistas mensual/semanal, todos los días del intervalo y filtro por operador o externo.
- Agenda de fabricación y personas asignadas en las programaciones. La vista Total agrupa la programación del proyecto para evitar duplicarla con sus servicios.
- Incluye la corrección de responsables reales y registros mensuales de V7: historial, anulación y pagos protegidos.
- Cotizaciones anteriores conservan motor y resultado hasta crear una nueva revisión. Misma base de datos y mismos usuarios.

Consulta [los cambios y pruebas V7.1](docs/VALIDACION_V7.1.md).

## Funciones conservadas de V7.0

- Optimización con reutilización de cavidades y consolidación de la última placa en las anteriores. Respeta veta, orientación, medidas útiles, despuntes y consumo de disco. El plano conserva una secuencia de cortes rectangulares ejecutable. Las cotizaciones anteriores conservan su motor y resultado guardado.
- Menú principal: Panel, Proyectos, CRM Producción, Catálogo de Productos, Catálogo de Servicios, Despachos y Administración, según los permisos de cada perfil.
- Buscador por cliente, proyecto o código en cada fase del CRM, independiente del buscador general. Incluye la vista por estados de instalaciones.
- Duplicación de proyectos completos como cotizaciones independientes a precios vigentes. Conserva el origen; reinicia estados, documentos comerciales y tareas del nuevo pedido. Las referencias retiradas sin sustituto quedan identificadas para revisión.
- Tareas automáticas del pedido con cliente, nombre de proyecto, código y servicio. Asignación de una o varias personas, incluido subcontrato, por día y sin tiempos obligatorios.
- Trabajo de varios días, espera con motivo, avances diarios y cierre posterior. Puede entrar a producción y registrar trabajo con responsable pendiente.
- Actividades generales de carga/descarga, grúa horquilla, preparación/separación de material, aseo, mantención y descripción libre. No generan incentivo adicional salvo que un perfil autorizado lo defina.
- La cantidad producida se registra una sola vez por equipo. El pago total se divide por igual entre sus participantes, con redondeo de pesos reconciliado. Cada registro conserva su equipo y tarifa.
- Validación diaria y revisión mensual antes del pago de registros nuevos. Los pagos históricos conservan sus reglas, valores y comprobantes. Reporte por persona, servicio y mes; CSV; resumen de servicios por pagar en Panel.
- Excel del catálogo vigente con productos, tableros, tapacantos, servicios, categorías y relaciones. Permite actualizar, crear e inactivar con previsualización, validación y aplicación atómica. Las cotizaciones históricas conservan sus códigos y precios.

Se mantienen las reglas de precios, despachos, materiales, complementos Salice, roles y documentos de versiones anteriores. Despacho en CRM sigue significando pedido listo para retiro o carga, independientemente de contratar transporte. Los modelos 3D quedan para V8.

## Ejecutar

Requiere Node 24. En desarrollo local se puede trabajar con almacenamiento en memoria; para conservar datos entre reinicios utiliza PostgreSQL.

```bash
npm ci --include=dev
npm test
npm run build
npm start
```

En Render actualiza el servicio existente, conserva `DATABASE_URL` y las demás variables. No crees una base nueva ni reinicialices usuarios. El endpoint `/api/health` informa `7.1.0`.

## Documentación

- [Instalación y actualización](ACTUALIZACION_V7.1.md)
- [Operación diaria, equipos y pagos](docs/OPERACION_V7.0.md)
- [Carga masiva de catálogos](docs/CATALOGOS_EXCEL_V7.0.md)
- [Validación de la entrega](docs/VALIDACION_V7.0.md)

Las matrices originales y la documentación anterior permanecen en `catalog/` y `docs/`. Son antecedentes de versiones previas; el catálogo actualizado se descarga desde Administración.

© Casa Diseño Multiespacio®. Aplicación de autoría de Casa Diseño Multiespacio, marca registrada. Todos los derechos reservados. Código propietario; no se concede licencia pública de uso o redistribución.
