# Casa Diseño Multiespacio · Plataforma V8.0.0

Actualización completa para el repositorio VILLOUTAS/tableros y su servicio Render existente. Conserva PostgreSQL, cuentas, catálogos, cotizaciones, pagos e historial.

Consulta primero [ACTUALIZACION_V8.0.md](ACTUALIZACION_V8.0.md).

V8.0.0 agrega viajes programables por Logística y Administración: entregas de varios pedidos a clientes en la ida, retiros de proveedores en el retorno, vehículo/equipo, paradas ordenadas, calendarios y hoja de ruta CSV. Se puede reservar un viaje vacío y completarlo después. Incluye toda la revisión CRM anterior.

Revisión CRM `crm-20261215`: cantidades por pedido y día; reprogramación manual; trabajos, reservas y bloques sin proyecto; plazos configurables y seis colores; panel diario/semanal/mensual con programado versus ejecutado; matriz corregida de 109 servicios. Incluye todos los cambios de la versión 7.2.2 anterior.

V7.2.1 corrige las prioridades de corte: longitudinal y transversal organizan todas las franjas principales y agrupan su secuencia. Sin priorizar compara distribuciones buscando menor uso de placas. La veta se respeta por separado. Los planos históricos se conservan hasta recalcular una nueva revisión.

V7.2.2 agrega una fase final que aprovecha retazos de las placas anteriores antes de aceptar otra placa. Conserva las franjas principales y permite ubicar piezas menores dentro de sobrantes compatibles. Incluye la corrección del retazo 885 × 295 mm para dos piezas de 675 × 100 mm con 5 mm de disco.

## Cambios

- Editor manual o automático de planos: arrastre, coordenadas, cambio de placa, medidas y terminaciones, bloqueo, intercambio, deshacer/rehacer y reservas de retazos.
- Validación compartida entre cliente y servidor: cantidades, veta, disco, límites y secuencia ejecutable de cortes por subdivisión. Revisión de placas e importe antes de aplicar.
- DXF por placa guardada, escala 1:1 mm y layers configurables por operación; PDF conservado.
- Necesidades de insumos, herramientas y máquinas por tarea. Catálogo, plantillas de servicios, cantidades previstas/reales, listados por actividad/proyecto e integración con costos.
- Todos los operadores y subcontratistas activos pueden realizar cualquier tarea; los permisos de usuario y el reparto de pagos se conservan.
- Indicador de carga y bloqueo de clics repetidos durante operaciones.

Incluye las mejoras V7.1: optimizador recursivo de sobrantes, prioridad inicial de corte, ocho calendarios mensuales/semanales, actividades de varios días, asignación por persona y correcciones de responsables reales. También conserva la carga masiva de catálogos, CRM, venta de productos/servicios, despachos, reportes, aprobaciones y protección de pagos de V7.

## Ejecutar

Requiere Node 24. Para conservar datos utiliza PostgreSQL y el mismo DATABASE_URL existente.

```bash
npm ci --include=dev
npm test
npm run build
npm start
```

Health: `/api/health`, versión `8.0.0`, build `viajes-despachos`.

El modelo geométrico sigue siendo rectangular. Los layers de curvas, perforaciones y ranuras se configuran para geometrías futuras. La preparación del programa de máquina y su compensación de herramienta se realiza en el software CNC. 

## Documentación

- [Instalación y uso de V7.2](ACTUALIZACION_V7.2.md)
- [Validación de V7.2](docs/VALIDACION_V7.2.md)
- [Operación diaria y pagos](docs/OPERACION_V7.0.md)
- [Catálogos por Excel](docs/CATALOGOS_EXCEL_V7.0.md)
- [Antecedentes V7.1](ACTUALIZACION_V7.1.md)

Las matrices originales y la documentación anterior permanecen como antecedentes; el catálogo vigente se descarga desde Administración.
