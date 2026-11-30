# Actualización a V7.0.0

Este paquete contiene las fuentes completas de la aplicación y se instala sobre el repositorio, servicio Render y base PostgreSQL existentes. La base recuperada V6.1.1 coincide, archivo por archivo, con los 114 archivos comunes del repositorio verificado antes de esta actualización.

## Instalación

1. Respalda la base de datos actual y conserva la revisión anterior del repositorio para recuperación.
2. Actualiza tu copia del repositorio con Fetch/Pull.
3. Descomprime el paquete y copia **su contenido en la raíz del repositorio**. Allí deben quedar `package.json`, `server.mjs`, `v7-server.mjs`, `v7-catalog.mjs`, `render.yaml`, `src/` y `tests/`. No subas solamente el ZIP ni una carpeta adicional que los contenga.
4. Conserva `.git`, `.env`, `DATABASE_URL`, credenciales, fotografías y archivos propios ajenos al paquete. El ZIP no contiene datos reales de producción ni secretos.
5. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

6. Revisa los cambios y realiza el commit sugerido: `Actualizar plataforma Casa Diseño a V7.0.0`. Publica con la cuenta autorizada.
7. En **el mismo servicio Render** mantén Build `npm ci --include=dev && npm test && npm run build`, Start `npm start` y Health `/api/health`. Conserva su base y variables actuales. El archivo `render.yaml` mantiene los nombres existentes; no es necesario crear otro Blueprint.

## Conservación de datos

La inicialización V7 crea un marcador en los documentos existentes y conserva la configuración previa. No reinicia usuarios, contraseñas, fotografías, cotizaciones, operadores ni pagos. Los registros nuevos de equipos y revisiones se guardan en el almacenamiento documental existente.

Una cotización anterior abierta o con cambios comerciales de estado conserva su motor, precios y plano guardados. Una modificación técnica, nueva revisión o duplicación se calcula con V7 y precios vigentes. Las revisiones anteriores quedan en el historial. Los cambios de catálogo crean revisiones, sin reescribir cotizaciones guardadas.

Las tareas anteriores y sus pagos permanecen disponibles. Al continuar un trabajo con el registro V7, solo el nuevo avance utiliza el equipo, tarifa y validaciones de V7. El sistema descuenta la cantidad antigua ya registrada para no exceder el total. Los comprobantes e importes históricos permanecen intactos.

## Comprobar después del despliegue

- `/api/health` debe indicar `7.0.0` y base `postgresql`.
- Abre una cotización anterior y compara código, venta neta, plano e historial con tu respaldo.
- Prueba una nueva cotización y descarga su PDF. Revisa veta, consumo de disco y secuencia de cortes.
- En CRM busca por cliente dentro de una fase y duplica un proyecto entregado. La copia debe quedar en Cotización con otro identificador.
- Asigna un servicio a dos personas, registra la cantidad una vez y valida el día. Revisa que ambas participaciones sumen el importe total.
- Aprueba el mes antes de registrar el pago. Los registros sin equipo o tarifa deben permanecer pendientes.
- Descarga el Excel vigente desde Administración, edita una referencia y revisa los cambios antes de aplicarlos. Comprueba que una cotización anterior mantenga su importe.
- Comprueba un pedido listo para retiro del cliente: puede pasar a Despacho sin contratar ni programar transporte.

Esta entrega prepara el paquete y las pruebas. La publicación y comprobación contra la base real corresponden al despliegue de este paquete en el servicio existente.
