# Historial de versiones

## 0.9.5 DEV — Inicio, cuentas, historial, movimientos y nóminas

- Inicio calcula el patrimonio a fecha de hoy o al cierre del mes consultado. El gráfico reúne seis meses. Las cuentas etiquetadas como saldo actual siguen mostrando el saldo de hoy.
- Se conserva el orden de las tarjetas existentes. Para adoptar la distribución nueva, abre la rueda de Inicio, pulsa «Usar diseño compacto» y guarda los cambios. La cantidad de movimientos recientes sigue siendo configurable.
- En Cuentas, toca la cuenta o tarjeta para ver su actividad. Los tres puntos abren las acciones. La previsión de cada tarjeta descuenta solo esa deuda. La de la cuenta considera todas sus tarjetas de crédito.
- Toca un movimiento para abrir su ficha. En el móvil también puedes mantenerlo pulsado. El historial conserva búsqueda, filtros, agrupación por día y páginas.
- El teclado integrado calcula mientras escribes. El porcentaje divide el operando entre 100. Por ejemplo, 200 × 15 % da 30. Para descontar el 15 %, escribe 200 − 200 × 15 %. El teclado del sistema sigue disponible en Configuración.
- Nóminas reúne el selector anual, el neto, el gráfico mensual de bruto y neto y el historial desplegable.
- Al editar una regla puedes elegir desde cuándo aplicar los cambios. Los vencimientos anteriores conservados requieren revisión manual, incluso si la regla es automática. Las fechas ya perdidas antes de instalar esta versión no se reconstruyen.
- Los objetivos de una cuenta comparten su saldo disponible. Se reserva primero el porcentaje indicado en cada objetivo y el resto se divide entre los que tienen el porcentaje vacío. El cambio puede modificar el progreso mostrado, sin mover dinero. El redondeo hacia abajo puede dejar céntimos sin asignar.

## 0.9.4 DEV — Diseño y navegación

- Programados reúne las reglas en filas desplegables. Los vencimientos por revisar aparecen primero. Desliza una regla a la izquierda para editarla o a la derecha para confirmar una pausa o reanudación. Los mismos controles están dentro de la fila.
- La previsión mensual cuenta los vencimientos activos de ese mes todavía sin registrar, incluidas las posibles coincidencias pendientes de revisión. Se excluyen fechas omitidas y se muestran los traspasos aparte. Cada regla aparece una vez en la lista, agrupada por su próximo vencimiento. Cambiar el mes de la previsión solo afecta al resumen.
- Pulsa el periodo entre las flechas para elegir mes o año. En Nóminas, toca el año para cambiar de ejercicio.
- Cambiar el color en Editar cuenta activa el estilo personalizado. Vuelve a elegir Identidad automática para recuperar la del banco. Toca el icono de un objetivo para elegir símbolo y color.
- Configuración guarda sin volver a enfocar el selector. Incluye ajustes de movimiento y un interruptor de privacidad. Compartidos sigue en Movimientos.
- Se permite seleccionar cifras y editar texto dentro de los campos. La interfaz respeta el movimiento reducido del sistema.
- Se conserva el formato de datos local. Antes de actualizar exporta una copia privada y mantenla fuera del repositorio.

## 0.9.3 DEV — Cuentas, tarjetas y registro de gastos

- En Configuración → Nuevos gastos elige los medios habituales, la categoría inicial y el teclado. La calculadora local admite +, −, × y ÷. Pulsa = para aplicar el resultado al campo y Guardar para registrar la operación. AC y = vacían un campo opcional.
- El selector agrupa cuentas y tarjetas. El débito carga la cuenta vinculada y el crédito aumenta la deuda. Las preferencias de visibilidad conservan el historial.
- Añade Mis tarjetas desde el engranaje de Inicio. Desliza entre cuentas o tarjetas. La importación se abre desde cada detalle compatible. La cruz oculta la diferencia de ese extracto mientras no cambie.
- Al editar una cuenta, deja la corrección vacía para conservar el saldo. Si una versión anterior registró un ajuste por error, revisa el historial antes de corregirlo. No se eliminan ajustes antiguos automáticamente.
- Las estrellas priorizan categorías. Al eliminar una, sus movimientos, reglas, plantillas y presupuestos pasan a Otros tras confirmar. Se protegen Otros, Nómina y Otros ingresos.
- Historial paginado con 15 movimientos por defecto. Los netos diarios y la exportación incluyen todos los resultados filtrados. Programados y Plantillas siguen en Movimientos. La visibilidad de importes sigue en Configuración.
- Antes de actualizar, exporta una copia local. Conserva el mismo origen de GitHub Pages y los datos del navegador.

## 0.9.2 DEV — Bizum en gastos compartidos

- En Movimientos → Compartidos, elige el medio de pago y comprueba «Recibir Bizum en». Automática sigue la cuenta bancaria o de ahorro asociada a la tarjeta. Si no es compatible, se propone la primera cuenta apta, con prioridad para favoritas. Puedes fijar otra por reparto. Los cobros anteriores conservan su destino.
- Pulsa «Recibido» solo después de comprobar el abono en tu banco. Registra el pendiente de esa persona con la fecha y hora locales. No hay conexión bancaria ni se envía dinero. En «Más opciones» puedes registrar parte del importe, corregir la fecha o vincular un ingreso ya existente.
- «Deshacer» pide confirmación. Si el abono ya estaba vinculado o conciliado, se conserva como ingreso ordinario. Las demás devoluciones manuales se eliminan al anular el cobro.
- Una coincidencia de importe y cuenta en los últimos tres días puede requerir revisión. Los cobros de otros participantes del reparto se distinguen aunque coincidan en importe. Al importar un extracto se señalan posibles duplicados para verificar y vincular.
- La previsión descuenta todo el crédito pendiente asociado a la cuenta receptora. El pago de la tarjeta es un traspaso. Los reembolsos reducen el pendiente de cobro sin aumentar los ingresos ordinarios.
- Actualización incremental sobre 0.9.1 DEV. Los repartos anteriores usan la selección automática mientras no se fije una cuenta.

## 0.9.1 DEV — gastos compartidos y orden horario

- En Movimientos → Compartidos, elige Nuevo gasto, introduce concepto y total, comprueba el medio de pago y añade una fila por cada persona aparte de ti. Los nombres son opcionales. Se mantiene el reparto personalizado y se retira la agenda de contactos de la interfaz. Las copias anteriores siguen siendo compatibles.
- Los liquidados quedan plegados. La papelera permite eliminar el cargo y su reparto tras confirmar, incluso con cobros. Puedes conservar los reembolsos como ingresos ordinarios o eliminar también los manuales. Los cobros vinculados o conciliados se conservan. Desvincular mantiene todos los movimientos.
- Fecha y hora descendentes en Inicio, Movimientos y detalle de cuenta. La hora se puede editar en los registros manuales. Los que carecen de hora se muestran al final de su día por orden inverso de registro. Los extractos admiten horas en columna separada o junto a la fecha. Exportación CSV con columna Hora.
- Actualización incremental sobre 0.9.0 DEV. Los datos locales siguen en el esquema 1.

## 0.9.0 DEV — experiencia de uso

- Cabeceras de 132 px en móvil y 138 px en tableta y escritorio. Título y subtítulo centrados, periodo independiente con flechas y fotografías originales.
- Inicio conserva cinco movimientos por defecto. Tendencias de seis meses para ingresos, gastos y ahorro. Acceso a cuentas con un toque y previsión de tarjeta desplegable.
- Historial agrupado por fecha. El neto suma los cambios de saldo de las filas filtradas, incluidos ajustes y Bizum. Los traspasos se compensan en el conjunto y tienen signo según la cuenta elegida. El ahorro mensual sigue usando el gasto personal de cada reparto. Desliza una fila editable a la derecha para editar o a la izquierda para solicitar el borrado. Las nóminas y los repartos se gestionan desde su origen.
- Registro con sugerencias locales de conceptos, salto desde concepto a importe y controles de guardado separados del área desplazable.
- Nóminas con desgloses plegados y comparación del neto con el mismo mes del año anterior cuando existen registros en ambos.
- Presupuestos con estimación lineal según días transcurridos y objetivos vinculados con evolución a 30 días. Las previsiones no alteran saldos.
- Configuración de densidad, tamaño de tarjetas de Inicio, animaciones y privacidad. Las preferencias previas y el esquema de datos se conservan.
- Para actualizar, exporta antes una copia JSON desde Configuración. Instala el paquete sobre 0.8.10 o usa el completo. Abre la PWA con conexión, busca actualizaciones y verifica 0.9.0 DEV en Configuración. No borres los datos locales.

## 0.8.10 DEV — cabeceras compactas

- Altura común reducida de 214 a 132 px en móviles y de 174 a 138 px en escritorio (138 px también en tableta).
- En móvil y tableta se integran el selector de mes y los controles en una única fila superior. Los títulos y subtítulos mantienen la alineación central.
- Se conserva el encuadre integrado de las imágenes aprobadas, con sombras y degradado legibles. Se mantienen los nombres de sección y todas las acciones.
- Sin cambios en los datos ni en la lógica financiera.

## 0.8.9 DEV — títulos centrados

- Eliminado el icono de marca en las cabeceras y en la barra lateral; Inicio sigue disponible desde la navegación habitual.
- Títulos y subtítulos de los ocho apartados centrados horizontalmente, con las acciones y el selector de periodo en una fila independiente. El espacio se conserva en las secciones sin selector.
- Degradado revisado para mantener el contraste del texto sobre las fotografías. Se conservan las imágenes, los acabados y las alturas de cabecera de la versión anterior.

## 0.8.8 DEV — cabeceras minimalistas

- Se retiran el nombre y subtítulo de la marca en la navegación y el distintivo visible de versión. Se conserva el acceso a Inicio mediante el icono.
- La versión se mantiene en Configuración → Acerca de MONEDERO y en los mecanismos internos de actualización offline.
- Se preservan las ilustraciones, tamaños de cabecera y acabados de la versión anterior.

## 0.8.7 DEV — corrección visual

- Se recuperan las siete cabeceras originales de 0.8.5 y se mantiene el edificio bancario de Inicio de 0.8.6.
- Mismo marco adaptable en los ocho apartados. Se respeta la proporción de las imágenes.
- Se corrigen los seis materiales de las tarjetas. Las muestras, la vista previa y el detalle comparten la textura.
- Prueba de integridad de cada imagen para evitar intercambios accidentales.

## 0.8.6 DEV — identidad bancaria y alta definición

- Reconocimiento de entidades, colores y distintivos; edición de imagen local y color.
- Gráficas de evolución referenciadas a movimientos reales y privacidad de importes.
- Aumento de calidad y resolución de cabeceras y acabados.
- Actualización coherente de recursos y módulos de la PWA.

## 0.8.5 DEV — diseño de tarjetas

En Cuentas y tarjetas, edita una tarjeta o crea una nueva. Elige Grafito, Titanio, Champán, Zafiro, Esmeralda, Carbono o Color propio. La vista previa muestra el diseño antes de guardar. Las tarjetas anteriores conservan su color. Las nuevas empiezan en Grafito.

La casilla opcional aplica el acabado una sola vez a las demás tarjetas existentes de la misma entidad. Se compara el campo de entidad de las cuentas de cargo, ignorando mayúsculas y espacios adicionales. Si está vacío o no hay coincidencias, la casilla queda oculta. Color propio también copia el color. Los seis fondos están disponibles sin conexión tras la actualización de la PWA.

## 0.8.4 DEV — cabeceras de sección

Las ocho pantallas principales tienen imágenes WebP propias sobre el fondo grafito. En móvil la fotografía ocupa la zona derecha bajo la barra de controles. Las imágenes se sirven desde la propia aplicación y se guardan en la caché 084. Los datos financieros y las preferencias existentes se conservan.

## 0.8.3 DEV — conceptos de nómina agrupados

Los apuntes repetidos se muestran con el total y una flecha debajo. Pulsa el resumen para consultar el detalle. Las líneas con sufijo Retro y mes se suman al concepto de la misma clave. Los códigos de nómina diferentes se conservan por separado. Las cantidades negativas restan y los grupos que suman cero se mantienen.

Esta vista se aplica al abrir registros guardados, al cargar el desglose de una nómina y al consultar el observatorio salarial. El detalle se mantiene en los datos originales. Los cambios de importe actualizan el total y los cambios de nombre se reagrupan al guardar y volver a abrir. El resumen de un grupo no se contabiliza como una partida adicional.

## 0.8.2 DEV — nóminas municipales de varias páginas

Se suman las partidas de las hojas con cabecera compatible y resumen idéntico. El pie repetido se utiliza una sola vez. Las aportaciones empresariales se mantienen separadas aunque continúen en otra página. Se rechazan hojas duplicadas y discrepancias en la suma. Revisa que el PDF incluya todas las páginas, especialmente las que solo contienen aportaciones empresariales.

## 0.8.1 DEV — Configuración e Inicio

- Inicio con cinco movimientos por defecto, filtros de actividad y límites de cuentas personalizables.
- Cuenta y categoría iniciales para nuevos gastos. Vista previa de la cuenta propuesta.
- Configuración agrupada, espaciado compacto y animaciones reducidas. Caché 081 compatible con la instantánea anterior.

## 0.8.0 DEV — importación de nóminas
- Lectura local de PDF digital, PDF escaneado, JPG, PNG y WebP. OCR en español integrado en la caché 080.
- Clasificación editable por concepto, revisión de importes, bases y tipos de retención. Perfiles de emisor opcionales.
- Comprobación de diferencias en céntimos y confirmación de las lecturas generales y por OCR antes de registrar el ingreso.
- Se conserva el lector municipal. 132 pruebas automatizadas con documentos sintéticos y comprobación de la caché sin conexión.

## 0.7.2 DEV — lector de nóminas
- Interpretación flexible por columnas, reconstrucción de fragmentos, conceptos y claves variables, páginas de un único recibo; no se mezclan recibos.
- Regularizaciones con signo en devengos, deducciones y aportaciones empresariales; saldos vinculados y observatorio coherentes.
- Lectura parcial revisable con cotejo explícito, diferencias frente a totales impresos y opción de adjuntar sin interpretar.
- Actualización PWA 072 y compatibilidad con los datos anteriores. 118 pruebas automatizadas; nómina real de referencia comprobada sin cambio de importes. Pendiente comprobar variantes reales de compañeros y Safari/iPhone físico.

## 0.7.1 DEV — mantenimiento
- Inicio e historial: movimientos de todas las cuentas y tarjetas, diez recientes por mes, ordenación coherente y apertura sin filtros residuales; identificación del medio de pago.
- Búsqueda normalizada, filtros de cuenta/tarjeta y CSV del historial coherente con la selección; exportación completa desde Configuración.
- Extractos: búsqueda indexada de coincidencias, validación de rango y saldos, reversión conservadora ante categorías o referencias incompatibles.
- Revisión de privacidad, importes, textos largos, acciones táctiles, intervalos y gráficos de saldo. No hay módulos nuevos.
- Actualización PWA coherente y compatibilidad temporal con módulos diferidos de 070; validación de vínculos de nóminas y retribuciones.
- 105 pruebas automatizadas superadas, dos extractos privados revalidados; pendiente prueba física en iPhone/Safari.

## 0.7.0 DEV
- Detalle de cuentas y tarjetas, historial filtrable por mes/año/intervalo, balance, categorías y CSV firmado desde cada cuenta.
- Lectura local de XLS BIFF8, XLSX y CSV; formatos Santander de cuenta y crédito comprobados con extractos privados, sin incluirlos en la distribución.
- Conciliación con transacciones previas, transferencias, nóminas, reglas y gastos compartidos; deduplicación, previsualización, saldo final y confirmación atómica.
- Importaciones consultables y reversibles de manera conservadora, categorías aprendidas, migración de copias v1 y recursos sin conexión versionados.
- 98 pruebas automatizadas superadas; pendiente validación visual y física en Safari/iPhone.

## 0.6.0 DEV
- Programados: prioridad roja, contador, orden por vencimiento, acciones directas y retorno a reglas normales tras revisión.
- Gastos compartidos: reparto igualitario/personalizado, contactos, cobros parciales, vinculación de ingresos existentes, edición, anulación y cierre explícito.
- Cálculos contables separados de caja y consumo personal; reembolsos excluidos de ingresos y pendientes incluidos como derechos de cobro en patrimonio.
- Tarjeta opcional de Inicio, resumen en Cuentas, filtrado y CSV diferenciados, migración local sin modificar registros anteriores.
- 81 pruebas automatizadas superadas. Pendiente validación visual en iPhone.

## 0.5.1 DEV
- Edición individual de vencimientos recurrentes antes de registrar, conservando el identificador de la ocurrencia y la regla original.
- Importe, concepto y notas editables; conciliación de coincidencias con los valores finales y revisión continua de pendientes.
- 71 pruebas automatizadas superadas. Pendiente comprobación visual en iPhone.

## 0.5.0 DEV
- Observatorio salarial con ingresos bruto/neto por mes, selector anual, desglose de retenciones y comparación entre años.
- Migración conservadora de retenciones históricas mal identificadas como IRPF; importación v2 privada sin duplicados ni cambios de saldo.
- Inicio más limpio, personalización en cabecera, gestos y control por teclado.
- Edición de cuentas referenciadas con validación de compatibilidad; ajuste opcional de saldo actual y recálculo de todas las vistas.
- 66 pruebas automatizadas superadas, extracción del PDF real e importación privada verificadas. Validación visual en iPhone pendiente.

## 0.4.0 DEV
- Configuración accesible desde cabecera; pantalla de inicio configurable con 15 tarjetas, selección de favoritas, orden local y restablecimiento de selección.
- Reordenación por pulsación prolongada y arrastre, desplazamiento automático, animaciones de posición y alternativa accesible Subir/Bajar.
- Desglose PDF de nóminas del Ayuntamiento de Madrid por código y columna, conciliación de bruto/deducciones/neto, paga mixta y aportaciones empresariales informativas.
- Carga automática de conceptos en la nómina nueva; confirmación para reemplazar un formulario existente. Fecha de abono desconocida permitida sin cuenta vinculada.
- Ingreso del líquido completo en una cuenta al guardar o después; reasignación del movimiento vinculado, detección de coincidencias y PDF duplicado.
- 61 pruebas automatizadas superadas, PDF real validado de forma privada. Pendiente comprobación física en iPhone.

## 0.3.0 DEV
- Versión visible en cabecera, búsqueda manual de actualizaciones y caché completa de recursos PDF.
- Cuentas favoritas y previsión de cargos de crédito por cuenta vinculada y fecha estimada.
- Notificación de revisiones entre pestañas del mismo almacenamiento; cálculos derivados de los movimientos reales.
- Rediseño de nóminas, turnos, resumen anual y fichas de periodo; importación no destructiva de históricos mensuales sin duplicar movimientos.
- Lectura local de PDF de texto, previsualización, confirmación y adjunto opcional. Sin OCR de escaneos.
- 53 pruebas automatizadas; lectura sintética de PDF comprobada. Pendiente validación visual y física en Safari/iPhone.

## 0.2.2 DEV
- Auditoría funcional: 44 pruebas automatizadas, incluidas reconciliación financiera, guardados concurrentes, PIN, flujos de formularios y gestos.
- Bloqueo del desplazamiento de fondo en formularios y menú, con restauración de posición; cabecera y acciones fijas y contenido interior desplazable.
- Gestos de periodo, pestañas, apertura del menú y cierre; confirmación para descartar cambios.
- Optimización PWA instalada: áreas seguras, adaptación a teclado, exportación mediante compartir archivos si está disponible, estado offline y aviso de actualización sin recarga forzada.
- Caché de instantánea completa y validada; conexión IndexedDB recuperable y escrituras con revisión atómica.
- Comprobación de borradores antes de guardar, historial por bloques de 100 registros, optimización del patrimonio, límites de fechas y corrección de filas sugeridas de nómina vacías.
- Esquema IndexedDB v1 y origen de datos intactos. Pendiente validación física en iPhone.

## 0.2.1 DEV
- Alineación responsive de reglas recurrentes, tarjetas, indicadores, acciones, formularios, revisión de vencimientos e historial.
- Botones de acción uniformes con etiquetas visibles, formularios sin columnas estrechas en móvil y fechas contenidas.
- Sin cambios en el motor contable ni en el esquema de datos.

## 0.2.0 DEV
- Recurrencias manuales o automáticas: ingresos, gastos, transferencias y ajustes compatibles; seis frecuencias, pausa, próxima fecha, revisión de coincidencias e historial.
- Plantillas reutilizables con importe fijo o libre, creación desde movimientos y acceso rápido.
- Recursos estáticos versionados y caché coherente por versión para corregir el error de funciones inexistentes tras actualizar.
- Refinamiento de formularios, tarjetas, navegación, vistas móviles y modales.
- Conservación de IndexedDB y migración compatible de reglas previas en modo manual.

## 0.1.2 DEV
- Campos monetarios con teclado decimal, formato español, signo opcional y validación exacta en céntimos.
- Separadores de miles y decimales coherentes en saldos, movimientos, nóminas y exportación CSV.
- Cabecera de grafito con animación tipo shader mediante CSS, y botón sol/luna persistente para cambiar de tema. Respeta las preferencias de movimiento reducido.
- Base de datos local sin migración; conserva registros y cálculos previos.

## 0.1.1 DEV
- Rediseño monocromático en grafito y gris acero: temas oscuro/claro, tarjetas, navegación, cabecera e icono.
- Bloqueo de ampliación por doble toque, pinza y gesto de trackpad dentro de los límites del navegador. Se conserva desplazamiento y tamaño de los campos móviles.
- Sin cambios en la estructura de datos ni los cálculos financieros.

## 0.1.0 DEV
- Primera versión: motor contable en céntimos, módulos de cuentas, crédito/débito, movimientos, presupuestos, objetivos, nóminas, retribuciones, estadísticas y configuración.
- PWA instalable, IndexedDB, caché offline, tema claro/oscuro, protección visual y copias.
- Demo separada, iconos propios e imagen editorial original.
- Pruebas unitarias y de generación HTML. Pendiente validación interactiva en dispositivos reales.
