# Actualización completa V7.2.0

Paquete para actualizar el repositorio y el servicio Render existentes de Casa Diseño. Conserva la misma base PostgreSQL, las cuentas, los catálogos, las cotizaciones, el historial y los pagos. Incluye toda la V7.1 y el ajuste de responsables reales.

## Instalar en el repositorio existente

1. Conserva un respaldo del código y de la base actual.
2. En GitHub Desktop abre VILLOUTAS/tableros y ejecuta Fetch/Pull.
3. Descomprime este paquete y copia **todo su contenido dentro de la raíz del repositorio**, combinando carpetas y reemplazando los archivos coincidentes. La raíz contiene package.json y server.mjs. Conserva .git, .env, las variables y fotografías propias.
4. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

5. Crea el commit `Actualizar Casa Diseño a V7.2.0` y realiza Push origin.
6. Render debe desplegar **el mismo servicio**, manteniendo DATABASE_URL y todas las demás variables. Build: `npm ci --include=dev && npm test && npm run build`. Start: `npm start`. Health: `/api/health`.
7. La comprobación de salud debe informar `7.2.0`. Actualiza la página del navegador al terminar el despliegue.

No es necesario crear otra base ni volver a importar los catálogos. Los documentos nuevos de recursos y layers se crean cuando se utilizan. La entrega no modifica por sí sola el repositorio remoto ni el servicio publicado.

## Archivos nuevos que deben quedar presentes

- v72-server.mjs
- src/v72-layout.js
- src/v72-dxf.js
- src/v72-ui.js
- src/v72-busy.js
- src/v72.css
- tests/v72.test.mjs

También se deben reemplazar los demás archivos actualizados del paquete, especialmente main.js, logic.js y los módulos de servidor. **No basta con subir solo los nuevos.** GitHub Desktop permite cargar las carpetas completas y evita el límite de archivos de la interfaz web.

## Cómo usar los cambios

### Distribuir las piezas

En la selección de material elige **Automática** o **Manual**. Automática propone una distribución editable. Manual abre el mismo editor con las piezas pendientes de ubicar.

Desde el resultado pulsa **Mover y editar piezas**. Selecciona o arrastra una pieza; su panel permite coordenadas exactas, cambio de placa, giro cuando la veta lo permite, bloqueo e intercambio. Puedes editar medidas, cantidad, veta y tapacantos o terminaciones sin volver al asistente; el cambio afecta las unidades de la misma fila de origen. Las unidades nuevas quedan pendientes de ubicar.

Reserva un rectángulo para el retazo que quieras conservar. **Reoptimizar piezas sin bloquear** conserva los bloqueos y reservas. Sin restricciones utiliza el motor automático V7.1. Deshacer y Rehacer incluyen cambios de piezas. Restaurar propuesta automática elimina las restricciones de la propuesta de trabajo; Deshacer permite recuperarlas.

**Aplicar distribución y revisar importe** valida todas las piezas, los límites útiles, el disco, la veta y la posibilidad de ejecutar cortes rectos por subdivisiones. Muestra las placas y el neto anterior/nuevo antes de confirmar. Después pulsa **Guardar proyecto**. Se crea una revisión cuando cambia el cálculo; la anterior permanece en Historial. Cerrar el editor sin aplicar conserva el borrador durante la sesión para volver a abrirlo.

Si cambias medidas o disco fuera del editor y la distribución anterior deja de ser válida, el resultado indica que debes corregirla. No se sustituye el plano guardado por una distribución inválida.

### Exportar DXF

Guarda el proyecto. Cada placa ofrece **Descargar DXF de esta placa**, además del PDF existente. La descarga corresponde al último plano guardado e incluye las posiciones manuales.

En **Configuración → Insumos, herramientas, máquinas y layers DXF** se asignan nombres y colores ACI para corte lineal, curvo, 45°, biselado/pulido, perforaciones y ranurados. El contorno de la placa y los códigos son opcionales. El archivo es DXF ASCII AutoCAD 2000, escala 1:1 en mm, coordenadas de fábrica con el despunte incorporado y origen inferior izquierdo. Los contornos representan las medidas de corte de las piezas; la compensación de herramienta se configura en el software de la CNC.

El modelo de piezas de esta versión sigue siendo rectangular. Los layers para curvas, perforaciones y ranurados quedan configurables, sin inventar geometrías. El DXF identifica las operaciones; no genera un programa NC ni configura los ejes de una máquina. No se ha verificado una importación física con CNC BRIDGE CUTTING SYSTEM V1.1.67.

### Preparar los recursos

Los administradores mantienen un catálogo de **insumos, herramientas y máquinas**, con unidad y estado activo/inactivo. Los costos y tarifas de uso requieren el permiso de costos existente.

Al crear una actividad general o un servicio no codificado, marca qué recursos necesita y selecciona sus opciones. En tareas generadas por el pedido, utiliza **Insumos, herramientas y máquinas**. Se puede indicar una necesidad no catalogada, cantidad prevista, cantidad utilizada y observaciones.

Guarda una lista como **plantilla del servicio** para proponerla en otros trabajos. Las tareas automáticas nuevas usan la plantilla disponible al crearse; las tareas anteriores conservan sus necesidades. En actividades generales puedes proponer la plantilla del tipo seleccionado. Aplicar una plantilla a una tarea es una elección explícita.

Desde el proyecto, **Necesidades** reúne los recursos por actividad y presenta un consolidado, imprimible y descargable como CSV. Las actividades generales tienen su listado individual. Los insumos suman cantidades; herramientas y máquinas suman usos previstos, con detalle por actividad. No se multiplican por participantes. Este módulo no implementa reservas de inventario ni bloquea disponibilidad de equipos.

Los costos de insumos y tarifas de uso de los recursos registrados se incorporan al reporte de costos junto con las líneas anteriores y la mano de obra validada. La compra completa de una máquina no se carga automáticamente a cada tarea. Los cambios conservan historial y control de versión.

### Personas y carga

Todos los operadores y subcontratistas activos pueden asignarse a cualquier tipo de tarea. Las áreas indicadas son especialidades informativas. Los roles y permisos de acceso se mantienen. El pago de equipo conserva su división entre participantes.

Los botones y formularios muestran un indicador de carga mientras se procesan. Se bloquean nuevos clics durante esa operación. La creación de actividades generales usa además un identificador para evitar duplicarlas si se repite la misma solicitud. Los errores mantienen los datos del formulario para corregirlos.

Los modelos 3D continúan reservados para V8.
