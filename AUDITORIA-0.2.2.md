# Auditoría funcional MONEDERO 0.2.2 DEV

## Alcance y método

Revisión de la base 0.2.1 DEV (código completo de la PWA): motor contable, controles de formularios, gestores de acciones, almacenamiento, actualizaciones, UX móvil y funcionamiento instalado. Se ejecutaron 44 pruebas automatizadas con Node, controles de sintaxis y revisión del contenido de los paquetes. Los flujos de interfaz usan un DOM simulado y datos ficticios; el adaptador IndexedDB y el service worker se comprueban mediante simulación. No se conectó con un banco ni se utilizó información financiera real.

## Hallazgos y resolución

| Área | Hallazgo o riesgo | Resolución | Verificación |
|---|---|---|---|
| Cuentas, tarjetas y patrimonio | Cuentas y tarjetas vinculadas: comprobar que la liquidación no duplica el gasto; cálculo repetido por cuenta en gráficos. | Se conserva el modelo contable; patrimonio calculado en un solo recorrido por fecha. | Reconciliación de cada saldo y patrimonio, crédito, débito, liquidación, transferencia y ajuste. |
| Movimientos | Un historial grande generaba todas las filas móvil y escritorio; filtros con render retrasado podían interferir con otro apartado. | Bloques iniciales de 100 y botón Mostrar más; recuento y CSV completos; filtro solo se repinta en el historial. | Revisión de código y generación del historial; alta de gasto con datos ficticios. |
| Recurrencias | Confirmar que no se duplica un vencimiento y que ignorar/pausar/editar no reescribe datos pasados. | Se mantiene identificador por regla y fecha y revisión de coincidencias. Se evita copiar todo el historial si no hay vencimientos libres. | Pruebas de seis frecuencias, años bisiestos, omisiones, pausas, edición, duplicados y reapertura. Alta de traspaso automático ficticio. |
| Plantillas | Importe libre y precarga no deben registrar un movimiento por sí solos. | Se conserva confirmación explícita. | Pruebas de plantilla, validación de referencias y creación por formulario simulado. |
| Nóminas, cobros y PDFs | Las filas de devengos/deducciones sugeridas sin importes exigían borrarse manualmente; cobro futuro podía anotarse por error. | Se omiten únicamente las filas vacías o sugeridas sin importe; conceptos personalizados sin importe se validan. Límites de fecha de cobro/liquidación en formulario. Compartir PDF si el navegador lo permite. | Pruebas de neto, IRPF, ingreso vinculado, edición, cobro parcial, anulación y alta mediante formulario. PDF real y hoja de compartir pendientes en iPhone. |
| Presupuestos, objetivos y estadísticas | Proyecciones fuera del horizonte y límites extremos de fecha podían provocar errores de visualización. | Fechas con cálculo de calendario explícito; resumen de metas a más de 100 años sin desbordamiento. | Pruebas de presupuestos/objetivos mediante formulario simulado; límites de mes y de año y precisión de céntimos. |
| Datos y copias | Una mutación incoherente podía escribirse y fallar en la siguiente apertura; una conexión fallida podía quedar memorizada. | Validación de borrador antes del guardado; reapertura de conexión; exportación de recuperación cuando se puede leer el estado y no existe PIN; nunca se borra automáticamente el contenido. | Restauración lógica, referencias, revisión optimista, rechazo de escritura obsoleta y simulación de fallo de almacenamiento. |
| PIN y privacidad | El PIN es un bloqueo visual, no cifrado. | Se mantienen PBKDF2, sal y almacenamiento local; no se añade telemetría ni backend. Las copias no contienen PIN. | Prueba del hash y la sal; inspección del código. No equivale a auditoría de seguridad del sistema operativo. |
| Superposiciones y teclado | Se podía desplazar el contenido de fondo; botones del pie podían desaparecer durante la edición. | Bloqueo de body con posición previa, fondo inerte, control de encadenamiento de scroll, ventana adaptada al visualViewport y pie separado del contenido. Confirmación al cerrar con cambios; no se cierra durante el guardado. | Pruebas de estado y restauración de scroll, diálogos simulados y clasificación de gestos. Validación táctil real pendiente. |
| PWA y caché | Con conexión intermitente, el shell online podía adelantarse a los recursos almacenados; no había aviso explícito de actualización. | Recursos versionados y completos. La navegación del shell activo usa la instantánea preparada. Worker nuevo verifica JS, CSS y módulos antes de activarse; aviso de actualización sin imponer recarga. | Simulación offline, rechazo de recursos obsoletos, conservación de caché anterior ante instalación fallida y comunicación de versión. |
| Entorno iPhone | Teclado, áreas seguras, navegación por gestos, compartir e instalación dependen de WebKit/iOS. | Ajustes de safe-area, tamaño visual del modal, gestos en zonas concretas, acceso a inicio, soporte de compartir archivos con alternativa de descarga y ayuda de instalación. | Clasificación/estado probados automáticamente; no se ha validado en un iPhone real. |

## Resultado

44/44 pruebas automatizadas superadas. Se conserva el nombre de la base IndexedDB `monedero-local-v1`, su versión 1 y el origen de la PWA. La estructura financiera no requiere una migración destructiva. Los archivos ZIP de versión completa e incremental se verifican por extracción. La aplicación no ejecuta operaciones bancarias; los apuntes automáticos se crean al usar la app. El rendimiento percibido y la compatibilidad en WebKit real no se han medido.

## Checklist en el iPhone (preferiblemente en la demo)

1. Antes de actualizar, exporta copia JSON desde Configuración y guárdala en Archivos. No elimines los datos de Safari.
2. Actualiza con conexión y cierra/reabre MONEDERO; comprueba versión 0.2.2 DEV y tus saldos.
3. En Safari, Compartir → Añadir a pantalla de inicio; abre MONEDERO desde su icono. Comprueba tus datos: Safari y la instalación pueden utilizar almacenamiento separado. Restaura la copia únicamente si no están disponibles en la instalación, confirmando antes el destino.
4. En una pantalla larga, baja hasta una tarjeta; abre editar. Intenta desplazar el fondo, desplaza solo el contenido de la ventana y cierra. Debe recuperar la misma posición. Repite con Más y una confirmación.
5. Con el teclado decimal visible, comprueba los importes, el pie Guardar/Cancelar y la fecha; rota el dispositivo y repite. Haz un cambio y desliza el tirador: se debe pedir confirmación antes de descartarlo.
6. Comprueba el gesto de cambiar de mes/año, deslizar pestañas, abrir Más y cerrar desde el tirador. Desliza verticalmente una lista: no debe navegar a otra pantalla.
7. En la demo, prueba una transferencia, un gasto con crédito y una liquidación. El patrimonio no cambia por transferencias internas y el gasto de crédito no se cuenta dos veces. Añade nómina con línea sugerida vacía, un cobro parcial, presupuesto, objetivo, recurrente y plantilla.
8. En Configuración, espera a que Disponibilidad offline indique Preparada. Activa modo avión, cierra y vuelve a abrir la PWA. Guarda un dato en la demo o un registro de prueba real explícitamente autorizado; comprueba persistencia (la demo no persiste al salir). Revierte el registro de prueba antes de usar la base real.
9. Exporta JSON y CSV y prueba la hoja de compartir/Guardar en Archivos. Para restauración, utiliza la demo o un perfil de prueba, no sobre tu base real salvo que quieras reemplazarla; conserva copia.
10. Comprueba PIN, tema claro/oscuro y actualización desde una conexión estable. Si aparecen errores, conserva los datos y la copia, y captura el mensaje exacto.

## Limitaciones

No había binarios ejecutables de Playwright Chromium o WebKit en el entorno. No se ha medido el rendimiento en un dispositivo real, ni comprobado manualmente el selector nativo de iOS, los PDF de usuario, la persistencia tras presión de almacenamiento, la transición real de instalación de Safari a la pantalla de inicio ni el comportamiento de iOS en segundo plano. La PWA sigue siendo local; no hay garantía de que el sistema operativo no purgue datos bajo presión, ni cifrado de la base. Se recomienda mantener copias periódicas.
