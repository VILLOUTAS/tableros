# Validación · V7.2.2 CRM 20261215

Se verificó sobre una copia de V7.2.2, manteniendo la recuperación de retazos y compatibilidad con V7.2.1.

- Pruebas Node: 150 aprobadas, sin fallos ni omisiones. Incluyen geometría, disco, veta, retazos, editor manual, DXF, precios, permisos, historial, Excel, producción, equipos y pagos.
- PostgreSQL mediante PGlite: cambios de fechas y tareas en una transacción, reservas históricas, control de versiones y reversión ante fallo de escritura. Los registros reales y pagos se compararon antes y después del cambio.
- Plazos: días hábiles/corridos, fines de semana, fechas excluidas, cambio de mes/año, hito de pago, alternativa de inicio y los seis colores.
- Matriz corregida: 109 códigos únicos, importes y unidades contrastados con el Excel. Repetir la inicialización conserva los cambios administrativos posteriores y las cotizaciones/pagos registrados.
- Navegador Chromium: cantidades diarias, continuación de varios días, arrastre desde un día intermedio, revisión de fechas antes de guardar, reprogramación por Supervisor, nueve agendas, Mes/Semana, reservas sin proyecto, bloques horarios y configuración.
- Panel: selección diario/semanal/mensual, cantidades del equipo sin duplicar participantes, avances validados y controles de alcance por perfil.
- Interfaz de escritorio y pantalla móvil de 390 px: navegación y calendario desplazable; sin errores JavaScript observados.
- Compilación Vite completada. Se mantiene el aviso de tamaño del paquete JavaScript existente.

Las pruebas utilizaron datos ficticios en memoria y PostgreSQL local. El paquete no se ha instalado en el servicio de producción. El DXF conserva la verificación de geometría del paquete anterior; no se realizó una prueba física en la CNC.
