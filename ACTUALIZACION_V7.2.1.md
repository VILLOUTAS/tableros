# Actualización V7.2.1 · Prioridad de corte

Corrección sobre V7.2.0. La base se comparó con el repositorio VILLOUTAS/tableros, commit e785a4f00cd41cd9292676a0042f06ccfefb6f12: todos los archivos locales de la V7.2 coinciden con esa revisión.

## Las tres opciones

- **Priorizar corte longitudinal:** genera franjas principales paralelas al largo de la placa. Primero se realizan sus separaciones; después se trozan las franjas y finalmente se ajustan o separan piezas dentro de cada columna.
- **Priorizar corte transversal:** utiliza el mismo procedimiento con franjas principales paralelas al ancho de la placa.
- **Sin priorizar:** compara esquemas longitudinales, transversales y distribuciones recursivas de sobrantes, buscando primero reducir la cantidad de placas. Puede combinar direcciones.

La veta es una condición independiente de las piezas. Elegir transversal no cambia una pieza con veta longitudinal a veta transversal, ni permite girarla si no está autorizado. Se mantienen las medidas, despuntes, consumo de disco y terminaciones.

La prioridad se aplica a todas las franjas principales, no solo a la primera subdivisión. Los cortes perpendiculares para trozar las franjas siguen siendo necesarios. Las opciones priorizadas mantienen un máximo de tres etapas por recorrido del árbol de corte: franja, trozado y ajuste. Se prueban varias ordenaciones y llenados de columnas, incluyendo piezas de igual largo de corte apiladas dentro de la franja cuando caben.

La secuencia del plano agrupa primero todos los cortes de franjas; después los de trozado; al final los ajustes. Los encabezados de los planos indican la prioridad seleccionada.

Puede haber conjuntos en que las franjas ordenadas requieran más placas que una distribución libre. Sin priorizar se utiliza cuando se busca la mayor eficiencia de material sin fijar un esquema de franjas. La búsqueda es heurística; no garantiza el mínimo matemático para todos los conjuntos.

## Dónde seleccionar

En **Material y piezas**, junto a la selección de inicio Automática/Manual, encontrarás **Dirección de corte**. También puedes cambiarla en **Optimización → Parámetros → Modo de optimización**, sin volver a los pasos anteriores.

Las opciones son exactamente:

1. Priorizar corte longitudinal.
2. Priorizar corte transversal.
3. Sin priorizar.

La distribución manual continúa disponible para decisiones de diseño. En ese modo se respeta la distribución explícita del usuario y se valida su secuencia de cortes; no se desplazan las piezas bloqueadas para forzar un esquema automático.

## Proyectos guardados

Los planos y precios anteriores se conservan. Abre una cotización editable y pulsa **Recalcular con V7.2.1** para preparar una nueva revisión. Selecciona la prioridad y guarda. El resultado anterior permanece en Historial.

El cálculo comercial mantiene el identificador 7.2 y agrega una política de distribución diferenciada. Esto permite seguir ejecutando las reglas anteriores cuando una cotización histórica no contiene esa política. Abrir, consultar o editar metadatos de una cotización no aplica automáticamente esta corrección a sus planos.

## Instalar el paquete

Este ZIP contiene únicamente los archivos modificados o nuevos sobre V7.2.0. Conserva el resto del repositorio.

1. Descomprime el ZIP.
2. Copia **todo su contenido en la raíz del repositorio existente**, combinando `src/`, `tests/` y `docs/` y reemplazando archivos coincidentes. `server.mjs` y `package.json` quedan en la raíz. No crees una segunda carpeta `src` dentro de la actual.
3. Conserva la misma base PostgreSQL, variables, cuentas y fotografías.
4. Con Node 24 ejecuta:

```bash
npm ci --include=dev
npm test
npm run build
```

5. Sube los cambios a GitHub y despliega el mismo servicio Render. Mantén `DATABASE_URL` y los demás parámetros existentes. Build: `npm ci --include=dev && npm test && npm run build`. Start: `npm start`.
6. `/api/health` debe informar `7.2.1`; la cabecera de la plataforma también indica V7.2.1. Actualiza el navegador al terminar el despliegue.

La entrega no publica automáticamente los cambios en GitHub ni Render.

## Verificación

128 pruebas aprobadas, 0 fallidas y 0 omitidas; compilación correcta con Node 24. Se mantienen las 122 pruebas anteriores y se agregan seis pruebas del esquema por franjas, independencia de la veta, disco de 2–5 mm, secuencia agrupada, modo libre e historial.

En Chromium se comprobaron las tres selecciones, su guardado y sus descargas PDF/DXF. La selección también se verificó antes de optimizar y en móvil. Los DXF descargados abrieron con unidades mm y auditoría sin errores en un lector independiente. Se revisó visualmente el plano PDF y su secuencia.

Consulta `docs/VALIDACION_V7.2.1.md` para el detalle.
