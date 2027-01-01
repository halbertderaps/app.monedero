# MONEDERO — v0.9.5 DEV

Aplicación financiera personal PWA en castellano (EUR), sin cuenta, backend, dependencias remotas ni costes de infraestructura propios. Diseño responsive; zoom por gestos desactivado donde el navegador lo permite; paleta monocromática en grafito y gris acero, ilustración fotográfica original e icono incluidos en el proyecto. Los datos iniciales están vacíos. Hay una demostración independiente con datos ficticios que no modifica la base real.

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

- Identidad automática por entidad bancaria, opción de color personalizado e imagen local opcional.
- Logotipos monocromos disponibles y monogramas identificativos cuando no existe recurso local.
- Mini gráfico de saldo diario de los últimos 30 días en cada cuenta y en su detalle, calculado a partir del saldo inicial y los movimientos; incluye traspasos y ajustes, excluye operaciones futuras y respeta el modo privado.
- Cabeceras de mayor resolución, nueva fachada bancaria en Inicio y materiales de tarjeta de alta calidad. Los recursos se incluyen en la caché offline.
- El esquema de copia de seguridad sigue siendo v1; conserva referencias y movimientos. Las imágenes propias se incluyen en la copia.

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

## Configuración · 0.8.1 DEV

- Inicio recupera cinco movimientos del mes. Elige 3, 5, 8, 10 o 15, todos los tipos, solo gastos o solo ingresos. «Ver todos» abre el historial completo del mes. Puedes limitar el número de cuentas visibles o mostrarlas todas.
- En Nuevos gastos se propone la cuenta del movimiento más reciente por fecha. A igualdad de fecha se utiliza el último en el orden de registro. Para traspasos se toma el origen y para pagos con débito se propone la cuenta asociada. El crédito figura como cuenta propia. No se asigna automáticamente una tarjeta de débito.
- También puedes elegir el último gasto, la primera cuenta de la lista o una cuenta fija y una categoría inicial. Una cuenta indicada expresamente, una plantilla o una edición conservan sus propios valores. Si la cuenta fija desaparece se vuelve al último movimiento disponible.
- Elige espaciado compacto en Inicio y reduce las animaciones en Apariencia. Las preferencias se guardan en la base local y se incluyen en las copias.

## Lector de nóminas · 0.8.0 DEV

1. Abre Nóminas → Nueva nómina. Elige un recibo en PDF, JPG, PNG o WebP de hasta 10 MB. Convierte las fotos HEIC antes de adjuntarlas.
2. El lector conserva la plantilla de Madrid y analiza otros formatos por etiquetas, importes, secciones y posición. Usa OCR en español para imágenes y páginas sin importes legibles. Si la capa de texto del PDF falla, prueba «Reintentar con OCR». Máximo 30 páginas por PDF y 6 procesadas con OCR.
3. En la lectura general comprueba emisor, periodo, porcentaje de IRPF y totales. Corrige o excluye las filas dudosas. «Recordar conceptos y columnas» guarda reglas locales por emisor tras guardar la nómina. El nombre del concepto se normaliza y las columnas se deducen de filas coincidentes. Esas reglas se incluyen en la copia de seguridad.
4. Pulsa «Pasar al desglose». Añade las líneas ausentes y comprueba el líquido. Las bases y las cuotas empresariales son informativas. Una discrepancia con los totales indicados impide guardar el desglose. La lectura general y el OCR requieren confirmación explícita. Si el original es ilegible, utiliza la opción de solo adjuntar y transcribe los datos.
5. Vincula una cuenta únicamente si quieres registrar el ingreso. Evita duplicarlo si ya figura en un extracto.

Orientado a nóminas españolas en euros. Los diseños desconocidos, la baja resolución y los signos o decimales ilegibles pueden producir errores incluso cuando los totales coinciden. Verifica siempre el documento. Todo el análisis se ejecuta en el dispositivo. Tras la instalación completa, el motor Tesseract.js, el modelo español y PDF.js están disponibles sin conexión. Las copias incluyen adjuntos y datos personales. Guárdalas en un lugar privado.

## Arranque rápido

El modo oscuro es el predeterminado en nuevas instalaciones; el selector de apariencia conserva las preferencias existentes. No se requiere npm ni compilación. Desde la carpeta donde están `index.html` y `app.mjs`:

```bash
python3 -m http.server 8080
```

Abre http://localhost:8080 en el navegador. En Windows, si Python está instalado como `py`, usa `py -m http.server 8080`. No abras `index.html` directamente con doble clic: los módulos ES, IndexedDB y el service worker necesitan un origen HTTP/HTTPS. El modo offline requiere una primera carga correcta desde HTTPS o localhost.

## Publicación en GitHub

1. Crea el repositorio `app.monedero`, vacío (sin README generado desde GitHub).
2. Descomprime este ZIP. Desde la carpeta descomprimida, en Cloud Shell u otro terminal con Git:

```bash
git init -b main
git add .
git commit -m "MONEDERO v0.9.5 DEV"
git remote add origin https://github.com/TU_USUARIO/app.monedero.git
git push -u origin main
```

Reemplaza TU_USUARIO con tu usuario GitHub. Si ya hay commits en el servidor, clona primero el repositorio y copia dentro los archivos (no hagas force push).
3. En GitHub Settings → Pages, selecciona Deploy from a branch, main y / (root). GitHub Pages depende del plan y la visibilidad del repositorio; en una cuenta gratuita puede ser necesario que el repositorio de código sea público. **Nunca subas copias de seguridad JSON, PDF de nóminas ni registros personales al repositorio, incluso si es privado.** Los datos de usuario no forman parte del código ni se envían a GitHub.
4. Abre la URL que GitHub indique en Pages. En iPhone, Safari → Compartir → Añadir a pantalla de inicio. En Chrome/Edge, usa Instalar aplicación.

Puedes crear una rama dev después del primer commit. Las pruebas CI se ejecutan en main y dev. Para probar dev, usa servidor local o un alojamiento separado; al cambiar de URL/origen, las bases IndexedDB son independientes.

## Módulos

- Inicio: activos, deudas, patrimonio neto, ingresos, gastos, ahorro, tasa de ahorro, comparativas mensuales, gráficos, últimos movimientos, objetivos, pendientes.
- Movimientos: ingresos, gastos, transferencias, ajustes de valoración con signo, editar/eliminar, filtros, búsqueda y CSV; reglas recurrentes manuales o automáticas, con control de duplicados, historial y seis frecuencias; plantillas reutilizables con importe fijo o libre.
- Cuentas: múltiples bancos, efectivo, depósitos, inversiones y deudas, saldos iniciales, ajustes de saldo.
- Tarjetas: múltiples tarjetas de débito/crédito, últimos 4 dígitos opcionales (no almacenar PAN/CVV), vinculación a cuenta, límite, deuda inicial, crédito dispuesto/disponible y liquidación parcial/total.
- Presupuestos: por categoría y mes; copiar los del mes anterior.
- Objetivos: ahorro manual o vinculado a cuenta, aportación prevista, fecha objetivo y previsión simplificada.
- Nóminas: periodos, clases de paga, devengos y deducciones personalizables, bruto/neto/IRPF, comparativa mensual e interanual, archivo PDF local opcional hasta 10 MB por nómina. Ingreso de nómina opcional vinculado, actualizado al editar y eliminado al borrar. No vincular si ya se registró manualmente.
- Retribuciones pendientes: importe previsto, cobros parciales, anulación de cobros, creación opcional de ingreso. Si un cobro está dentro de una nómina ya registrada, marcarlo sin vincular cuenta.
- Estadísticas: saldos mensuales históricos, gastos por categoría y cierre de revisión (no bloquea ediciones).
- Configuración: categorías, tema claro/oscuro/sistema, ocultar importes, PIN de interfaz, copias JSON, restauración validada, CSV, demo y borrado con confirmación.

## Convenciones financieras

Todos los cálculos monetarios utilizan céntimos enteros. Los campos de dinero abren el teclado decimal del dispositivo y muestran valores en formato español (1.234,56 €). Admiten también 1234.56 y formatos internacionales inequívocos con ambos separadores. Una coma con tres decimales se rechaza; un punto seguido de tres cifras se interpreta como separador de miles si la agrupación es válida. El formato se aplica al salir del campo. Se permite cambiar el signo solo en saldos y ajustes que pueden ser negativos. El CSV usa coma decimal sin agrupación de miles. Los balances se reconstruyen a partir del saldo inicial y los movimientos. El saldo inicial se entiende como anterior a **todos** los movimientos importados/registrados; introduce un saldo de partida y no introduzcas además movimientos ya reflejados en él.

- Ingreso: aumenta saldo y ahorro.
- Gasto: disminuye saldo y ahorro.
- Transferencia: disminuye el origen y aumenta el destino; no cambia patrimonio ni ahorro.
- Ajuste: diferencia positiva o negativa de valor; modifica patrimonio, pero no ahorro. Introduce revalorizaciones manuales de fondos u otros activos, no cotizaciones automáticas.
- Débito: el gasto se descuenta de la cuenta vinculada.
- Crédito: la compra aumenta deuda y cuenta como gasto; pagar el recibo es una transferencia a la cuenta de crédito. No registrar el recibo como otro gasto. El límite no es dinero propio.
- Préstamos: registrar saldo inicial negativo (el formulario de deuda admite importe adeudado positivo); amortización de principal como transferencia hacia la deuda, intereses como gasto separado.
- Ahorro = ingresos − gastos. Tasa de ahorro = ahorro / ingresos; sin ingresos, no se calcula. El patrimonio incluye activos menos deudas; no equivale al ahorro del mes.
- Los objetivos manuales son anotaciones; no añaden activos. Una cuenta puede servir como referencia, pero evita atribuir su saldo completo a varios objetivos si quieres un reparto real.
- Las previsiones de objetivos usan aportaciones constantes sin rendimiento, inflación ni fiscalidad.
- Las nóminas con cuenta vinculada registran solo el neto; la deducción del IRPF no se vuelve a contar como gasto.
- Los descuentos se clasifican en IRPF, Seguridad Social, otras deducciones y retenciones sin desglose. Solo se suma como IRPF lo identificado explícitamente. No es una auditoría fiscal.

## Privacidad, uso y limitaciones

IndexedDB almacena localmente el estado y los PDF. Los recursos de la app se almacenan en una instantánea coherente por versión con un service worker. Si se instala una versión posterior, MONEDERO avisa para que actualices al terminar de editar; no te obliga a recargar un formulario abierto. La aplicación no incorpora API bancaria, telemetría ni sincronización. No hay cifrado de datos en disco: el PIN (hash con PBKDF2 y sal) es solo un bloqueo de pantalla, no una caja fuerte. El bloqueo se aplica al arrancar y se puede activar manualmente; utiliza el bloqueo/cifrado nativo del dispositivo. No existe recuperación por correo. Las copias se exportan sin PIN para facilitar la restauración y no están cifradas. Guárdalas en lugar seguro.

Exporta una copia periódica y antes de actualizar/cambiar de dispositivo. En iPhone, si el navegador ofrece la opción de compartir archivos, puedes guardar el JSON mediante la hoja nativa de compartir. Comprueba que la instalación desde la pantalla de inicio conserva tus datos; según la versión y contexto del navegador, puede utilizar almacenamiento separado. Importa tu copia solo si hace falta y después de comprobar en qué instalación estás. El navegador puede eliminar datos por limpieza, modo privado, reinstalación o falta de espacio. La restauración reemplaza todos los datos actuales y desactiva el PIN importado. Un guardado desde una pestaña desactualizada se rechaza para evitar que sobrescriba cambios hechos en otra pestaña.

La aplicación no conecta con bancos, no calcula intereses de financiación o cuotas de tarjetas automáticamente y no ejecuta transacciones reales. Los PDF se incorporan manualmente. Las recurrencias automáticas registran apuntes locales al abrir o recuperar la aplicación desbloqueada; no pueden ejecutarse si está cerrada ni ordenar operaciones bancarias. Las reglas anteriores a esta versión conservan el modo manual. Las coincidencias de fecha, tipo, cuentas e importe necesitan revisión para evitar dobles registros. El service worker utiliza recursos versionados para impedir mezclas de versiones. No borres los datos del sitio para actualizar: perderías los registros locales.


## Gestos e iPhone

- Pulsa MONEDERO para regresar a Inicio.
- Desliza la cabecera hacia la izquierda/derecha para avanzar/retroceder el mes (Inicio, Historial, Presupuestos, Estadísticas) o año (Nóminas y resumen anual).
- Desliza horizontalmente la franja de pestañas de Movimientos o Nóminas para avanzar/retroceder entre pestañas.
- Desliza hacia la derecha desde cerca del borde izquierdo (18–42 píxeles desde el lateral, fuera de controles) para abrir Más. No se captura el gesto del sistema desde el borde exacto.
- Desliza hacia abajo desde el tirador o cabecera de una ventana/menú para cerrarlo. Si hay cambios sin guardar, se pide confirmación. El guardado en curso no se puede interrumpir cerrando el formulario.
- Al abrir una ventana o el menú, el contenido de fondo se fija; al cerrar, vuelve a su posición. La cabecera y el pie de la ventana se mantienen visibles y solo el contenido interior se desplaza.
- Configuración → Acerca de MONEDERO indica si se está usando el modo independiente y si el trabajador de caché ha anunciado una instantánea preparada.
- Permite completar la primera carga online y luego prueba una apertura en modo avión. No borres datos del sitio para forzar una actualización. Cuando aparezca «Nueva versión preparada», pulsa Actualizar cuando hayas terminado de editar; también puedes cerrar y volver a abrir la app.

## Pruebas

```bash
node --check app.mjs
node --check core.mjs
node --check db.mjs
node --check mobile.mjs
node --check sw.js
node --test tests/*.test.mjs
```

61 pruebas automatizadas de lógica financiera, flujo de formularios con datos ficticios, adaptador IndexedDB simulado, PIN, importación de datos, recurrencias, plantillas, gestos y caché offline simulada. Las pruebas de navegador real (gestos, formularios, instalación, persistencia offline y compatibilidad móvil/WebKit) están pendientes: el binario de Chromium no estaba disponible y no se pudo ejecutar WebKit. El informe de auditoría está en AUDITORIA-0.2.2.md.

### Guion recomendado de validación DEV

1. Abrir la demo y recorrer ocho módulos en PC y móvil.
2. En datos reales, crear una cuenta de prueba con 1.000 €, una segunda con 0 €, una tarjeta débito y una crédito con límite 500 €.
3. Registrar gasto de crédito de 80 €: patrimonio 920 €, deuda 80 €, cuenta bancaria 1.000 €. Liquidar 80 €: banco 920 €, deuda 0 €, gasto del mes 80 €.
4. Transferir 200 € al fondo: banco 720 €, fondo 200 €, patrimonio 920 €.
5. Crear nómina bruta 1.200 €, deducciones 150 €, vincular banco: saldo 1.770 €, ingreso 1.050 €. Editarla y comprobar que el movimiento único se actualice.
6. Crear presupuesto, objetivo, retribución pendiente de 100 €, cobrar 50 € y anularlo; verificar importes.
7. Crear una transferencia automática vencida, comprobar ambos saldos y que la segunda apertura no la duplica. Probar coincidencias, pausa, saltar fecha y una regla al final de mes. Crear una plantilla con importe libre; comprobar que solo registra tras confirmar.
8. Exportar JSON, recargar, comprobar persistencia; realizar una exportación con PDF y restaurar la copia en otro perfil de prueba.
9. Cargar online, desconectar, recargar, editar y reconectar; comprobar el almacenamiento local.
10. Instalar en iPhone/iPad y escritorio; verificar que la navegación y formularios son cómodos.

## Novedades 0.3.0 DEV

- Versión discreta en la cabecera y **Configuración → Actualizaciones → Buscar**. Instala la nueva instantánea con conexión; pulsa Actualizar cuando el aviso aparezca. No desinstales la PWA ni borres sus datos para actualizar.
- Marca la estrella de cualquier cuenta física para priorizarla en el inicio, listado de cuentas y selectores. Su orden relativo se mantiene.
- Edita una tarjeta de crédito e indica opcionalmente el día estimado de cargo (1–31). La cuenta vinculada muestra crédito pendiente total, fechas orientativas de cada tarjeta y saldo estimado tras la liquidación íntegra. No se crea un gasto nuevo ni se ordena un cobro.
- Los cálculos financieros se derivan de una única base local. Se notifican revisiones a otras pestañas que compartan el mismo IndexedDB. No se envían cantidades por el canal de notificación, solo la revisión; no existe sincronización entre dispositivos o contenedores aislados.
- Nóminas: resumen anual, media por mes registrado, IRPF, pendientes, fichas por periodo, turno y documento adjunto.
- **Importar historial**: selecciona un archivo JSON del formato monedero-payroll-history-v1. Se muestran meses nuevos y existentes antes de confirmar. Se omiten los meses ocupados; no modifica movimientos ni saldos. Los resúmenes mensuales no tienen una fecha de cobro ficticia ni se duplican con nóminas individuales del mismo periodo.
- **Nueva nómina → Adjuntar PDF → Leer PDF en el dispositivo**. La biblioteca local PDF.js 5.6.205 (licencia Apache 2.0 incluida) extrae texto seleccionable; los totales deben reconciliarse y el IRPF estar identificado. Revisa y confirma la extracción antes de guardar. La fecha de cobro no se inventa. Los documentos escaneados, protegidos o de estructura no reconocida permiten transcripción manual; no se incluye OCR. El PDF se guarda localmente, máximo 10 MB y hasta 30 páginas para lectura. No se sube a servidores de análisis.

### Privacidad del histórico

El ZIP de código no incluye nóminas ni registros personales. El fichero de importación se descarga de forma privada y se abre desde MONEDERO, nunca desde GitHub o Cloud Shell. Haz copias de seguridad desde Configuración de forma periódica y mantenlas privadas.

## Novedades 0.4.0 DEV

- Botón de configuración en la cabecera, junto al selector de apariencia.
- **Configuración → Personalizar pantalla de inicio**. Selecciona las tarjetas favoritas (las visibles) de un catálogo con 15 tarjetas. Se conserva la selección y el orden en la base local y en las copias de seguridad. Las tarjetas de previsión de crédito y resumen salarial son opcionales; el diseño previo se mantiene por defecto.
- En Inicio, mantén pulsada una tarjeta o su tirador unos 440 ms y arrastra para reordenar. El desplazamiento normal prevalece si se mueve el dedo antes de la pulsación larga. El inicio conserva el orden al soltar, y ofrece desplazamiento automático cerca de los bordes. También puedes tocar el tirador y usar Subir/Bajar. Las animaciones respetan la preferencia del sistema de movimiento reducido.
- Lector específico de recibos salariales del Ayuntamiento de Madrid: clasifica abonos y deducciones según sus columnas, conserva códigos y nombres de conceptos, distingue nómina ordinaria con extra y separa las cotizaciones empresariales informativas. Verifica que las sumas por columna y el neto coincidan con el recibo. Al seleccionar un PDF verificable, carga el desglose automáticamente en un formulario nuevo sin importes introducidos; si se está editando o hay importes previos, solicita aplicar explícitamente. No inventa la fecha de cobro.
- En el formulario de nómina puedes seleccionar una cuenta de destino para registrar el líquido entero; o guardar sin modificar saldos y usar **Ingresar líquido** en su ficha después. Cambiar la cuenta de destino o editar el neto actualiza el mismo movimiento asociado, sin duplicarlo. Si coincide con otro ingreso por fecha, importe y cuenta, exige confirmar que es distinto. No efectúa transferencias reales.
- Previene volver a guardar el mismo PDF como una nómina distinta. Los resúmenes históricos importados pueden editarse para incorporar un PDF, sin duplicar el mes.
- El lector sigue admitiendo únicamente PDF con texto seleccionable. Los recibos ambiguos, no reconciliados o escaneados se completan manualmente. El documento y los datos permanecen localmente.

### Validación DEV 0.4.0

61 pruebas automatizadas superadas (incluido PDF ficticio de estructura municipal, importes patronales excluidos del neto, simulación táctil de pulsación larga y arrastre, selección y reordenamiento, vinculación/reasignación de ingresos y protección de duplicados). Se verificó localmente un PDF real facilitado por el usuario: 7 abonos, 4 deducciones, 4 aportaciones empresariales; totales reconciliados. El documento real y sus importes no se incluyen en el código ni en las pruebas. Pendiente comprobar gestos físicos y diseño en Safari/iPhone.


## Novedades 0.5.0 DEV

- Observatorio salarial: gráfica interactiva bruto/neto para los doce meses, selector de año independiente, detalle del mes, media mensual, comparativa anual e interanual por meses comunes.
- Retenciones totales separadas del IRPF, Seguridad Social, otras deducciones y partidas sin desglose; cotizaciones empresariales informativas. El formulario permite añadir conceptos en cada grupo; el lector PDF los clasifica.
- Histórico: los archivos v1 que etiquetaron bruto menos neto como IRPF se corrigen al importar; la apertura de una base antigua reclasifica exactamente la partida íntegra importada como IRPF del resumen, sin modificar importes ni movimientos. El histórico v2 incorpora tanto meses sin desglose como recibos detallados. Importación no destructiva, sin duplicados por periodo.
- Inicio: sin tiradores visibles ni instrucciones superpuestas. Icono de personalización en la cabecera de Inicio; la configuración general permanece en Más y en la barra lateral. Pulsación prolongada y arrastre; Alt+flecha arriba/abajo si la tarjeta tiene el foco.
- Cuentas: edición conservando su ID y referencias, incluidos cambios de tipo compatibles con tarjetas. Saldo inicial editable y corrección opcional del saldo actual mediante un movimiento de ajuste. No se altera el historial de ingresos/gastos. Las cuentas y el patrimonio de Inicio muestran los saldos actuales.
- Los saldos se derivan de una única base local; cada cambio actualiza vistas, previsiones, objetivos y patrimonio. No existe conexión bancaria ni sincronización entre dispositivos.
- 66 pruebas automatizadas superadas. Lectura del PDF real e importación histórica comprobadas de forma privada; pendiente validación visual y física en Safari/iPhone.

### Importar el histórico privado

En Nóminas → Importar historial, selecciona el JSON privado v2, que se entrega por separado. Los meses ya registrados se omiten, no se crean movimientos y no se cambia ningún saldo. Si ya tenías enero de 2021 a noviembre de 2026 importados, se mantendrán y la clasificación errónea se corregirá al abrir/guardar. Revisa las nóminas ya existentes antes de reemplazarlas manualmente; el importador no sustituye registros.
No subir el JSON, los PDF u hojas de nóminas a GitHub.


## Novedades 0.5.1 DEV

- Reglas recurrentes en modo revisión: Registrar, Editar u Omitir cada vencimiento. El editor permite importe real, concepto y notas; conserva fecha, tipo, cuenta, tarjeta, categoría, destino e identificador del vencimiento.
- El botón Registrar importe real contabiliza únicamente el vencimiento editado. No cambia la regla y no se vuelve a crear al reabrir la aplicación. La comprobación de coincidencias se realiza con el importe real.
- Tras registrar, editar u omitir, vuelve a la lista de vencimientos si aún quedan pendientes. Los ajustes y traspasos se mantienen en el motor contable habitual.
- Las reglas en automático mantienen su comportamiento. Para facturas variables, configura «Revisar antes de registrar».
- 71 pruebas automatizadas superadas. Pendiente validación visual en Safari/iPhone.

## Novedades 0.6.0 DEV

- **Programados:** sección roja «Por revisar» arriba de las reglas normales, ordenada por primer vencimiento pendiente. Contador de vencimientos, acceso directo a registrar, editar u omitir el más antiguo, y revisión del resto. Las reglas pasan a la sección normal al resolver sus vencimientos.
- **Compartidos:** Movimientos → Compartidos, o marca «Gasto compartido» al crear/editar un gasto ordinario. Introduce el total, la cuenta/tarjeta y las personas, reparto igualitario (incluyéndote) o cuotas personalizadas. La diferencia es tu parte. Se distribuyen céntimos exactos y los participantes pueden guardarse como contactos locales.
- Para un cobro, abre el reparto y elige «Registrar cobro» (nuevo abono, cuenta y fecha) o «Vincular ingreso» (reclasifica un ingreso existente sin duplicar saldo). Admite cobros parciales, anulación, edición de cuotas y seguimiento de importes pendientes. Las cuotas no pueden quedar por debajo de lo recibido/asumido.
- Contabilidad: gasto de 120 € repartido entre cuatro personas = cargo real 120 €, gasto personal 30 €, 90 € por cobrar. Los derechos de cobro se incluyen por su valor nominal en el patrimonio, separados del dinero disponible. Los reembolsos reducen esos derechos y aumentan el saldo, sin inflar ingresos ni ahorro. Si asumes una deuda pendiente, se imputa como gasto de la fecha en que la asumes. Las liquidaciones de tarjetas siguen siendo traspasos. Los cálculos históricos se ajustan si editas un reparto.
- «Desvincular reparto» conserva todos los movimientos como ordinarios; borrar el gasto exige anular o desvincular primero sus cobros. Anular un cobro vinculado a un ingreso previo conserva el ingreso original. El CSV identifica gastos compartidos y reembolsos y exporta sus importes de caja, no las cuotas personales.
- Tarjeta opcional «Gastos compartidos · por cobrar» en Personalizar inicio; resumen separado en Cuentas. Modo claro/oscuro y animaciones que respetan reducción de movimiento.
- Migración local compatible con copias v1 anteriores; los gastos existentes no cambian de tipo salvo conversión expresa. Las copias JSON incluyen repartos, cobros y contactos. Los datos no se envían a terceros.
- No conecta con Bizum o bancos, no solicita pagos ni detecta cobros reales de forma automática. Este módulo registra gastos adelantados por ti; no gestiona deudas tuyas frente a otra persona.
- 81 pruebas automatizadas superadas, incluido flujo simulado de reparto y cobro. Pendiente validación visual y física en Safari/iPhone.

## Novedades 0.7.0 DEV — cuentas y conciliación bancaria

### Detalle de cuentas y tarjetas
- Pulsa una cuenta/tarjeta o su botón Movimientos. Consulta saldos, abonos y cargos, ingresos computables y gasto personal (sin traspasos ni reembolsos), evolución de seis meses y categorías.
- Selecciona mes, año, historial completo o intervalo; busca y filtra por tipo/categoría. Los movimientos se editan desde su origen habitual, y el saldo se recalcula.
- Una tarjeta de débito utiliza el saldo de la cuenta vinculada: su detalle incluye solo compras etiquetadas con esa tarjeta. Las tarjetas de crédito tienen historial y deuda independientes.
- Exportación CSV individual con importes firmados desde la perspectiva de la cuenta. El CSV es un extracto de MONEDERO, no un extracto oficial del banco.

### Importar y conciliar
1. Cuentas → pulsa la cuenta o tarjeta → Importar extracto. Selecciona XLS, XLSX o CSV y analiza el archivo.
2. Verifica la cuenta de destino: el formato Santander de cuenta bancaria y el de tarjeta de crédito son diferenciados. No se guarda ningún dato al analizar.
3. Revisa las filas. Los nuevos cargos claros se proponen como nuevos; las coincidencias dudosas y anteriores se omiten inicialmente. Puedes vincular un movimiento existente, registrar uno nuevo, conciliar un traspaso/liquidación, una nómina sin abonar, un vencimiento de regla o un cobro de gasto compartido cuando hay candidatos compatibles. No se introduce una transferencia ni se reclasifica un Bizum real sin confirmación.
4. Escoge categoría y, si quieres, marca Recordar esta clasificación. Las reglas son locales, editables en Configuración → Reglas de categorización y no modifican el historial automáticamente.
5. Si el extracto incluye saldos acumulados coherentes, compara el cierre real con el saldo previsto de MONEDERO. La diferencia es saldo bancario menos saldo MONEDERO. **No se corrige automáticamente el saldo inicial**, porque el historial anterior puede existir. Para una cuenta nueva sin movimientos previos, puedes configurar manualmente como saldo inicial el anterior al primer movimiento; para una cuenta existente revisa los movimientos y utiliza un ajuste explícito si corresponde.
6. Confirma la importación. La base se actualiza atómicamente. No se permiten dos filas vinculadas al mismo movimiento de una cuenta. Los extractos parcialmente solapados se revisan mediante huella de fecha, concepto, importe, fecha valor y saldo, cuando están disponibles. Si dos operaciones son idénticas y no hay identificador único del banco, necesitan revisión.
7. Historial de extractos: consulta cada lote, sus operaciones y revierte si fuera necesario. Solo se eliminan registros nuevos que siguen intactos; se restauran las vinculaciones compatibles realizadas por ese lote. Se conservan los movimientos preexistentes, modificados, protegidos o referenciados por otro extracto. Un vencimiento manual vuelve a quedar pendiente; una regla automática activa se conserva para evitar que se regenere inmediatamente. Las reglas de categorías aprendidas se conservan.

### Límites y privacidad
- Procesamiento local y sin bibliotecas remotas. XLS BIFF8 (Excel 97–2003), XLSX estándar sin contraseña y CSV con columnas reconocibles (fecha, concepto, importe, o cargo/abono). No se garantiza compatibilidad con cualquier Excel ni se admiten PDF bancarios, OFX, QIF, fórmulas sin valor cacheado o archivos protegidos. En navegadores sin descompresión XLSX compatible, exporta a XLS o CSV.
- Máximo 15 MB, 5.000 movimientos por extracto. El lector omite filas de resumen e importe cero y señala errores no reconocibles antes de guardar. No ejecuta macros, fórmulas o contenido incrustado.
- Un abono de tarjeta de crédito sin liquidación identificada se registra, solo si lo confirmas, como ajuste positivo de deuda y no como ingreso ordinario. La ausencia de saldo acumulado en el extracto de tarjeta impide verificar su deuda total; la corrección de un reembolso de compra como gasto negativo no es automática.
- No se importan los metadatos de cabecera (titular, PAN, IBAN). Se procesan los conceptos bancarios eliminando secuencias reconocibles de números de cuenta o tarjetas; las descripciones pueden contener otra información personal. Las copias JSON incluyen historial de importaciones y reglas, y deben guardarse de forma privada.
- Los datos reales usados de manera privada para verificar el lector no se incluyen en el código ni en las pruebas distribuidas. No se conectan bancos ni se ejecutan operaciones bancarias.
- 98 pruebas automatizadas (incluido flujo simulado de cuenta, vista previa, confirmación y reversión); verificación privada de ambos extractos XLS reales (48 operaciones, cierre de cuenta exacto, reimportación y reversión). Pendiente comprobación visual en Safari/iPhone real.


## Mantenimiento 0.7.1 DEV

- Inicio: hasta diez movimientos del mes seleccionado, ordenados por fecha y, cuando coincide, por orden inverso de incorporación. Se indican la tarjeta y su tipo incluso si el gasto está asociado directamente a la cuenta de crédito. No se inventan horas de operación.
- Historial general: «Ver todos» desde Inicio abre el mes sin filtros antiguos; los filtros existentes incluyen cuentas y tarjetas de débito/crédito. Búsqueda sin distinción de acentos. El resumen mensual se distingue de los resultados filtrados y la exportación desde Historial respeta los filtros; la exportación en Configuración conserva el historial completo.
- Detalle: misma ordenación, fechas personalizadas coherentes, barras de valor cero sin altura ficticia y mejor identificación del medio de pago.
- Conciliación: índices locales para coincidencias y movimientos conocidos, sin modificar las decisiones por defecto; verificación de fechas y secuencias de saldo antes de importar. La reversión conserva registros cuya restauración dejó de ser compatible con los datos actuales.
- Privacidad: los gráficos de evolución/distribución, porcentajes y barras de progreso respetan la opción de ocultar importes. Se conservan las preferencias y los datos del esquema v1.
- PWA: instantánea 071 verificada; la caché 070 se conserva durante esta versión para que una pestaña abierta complete una lectura diferida sin recibir módulos mezclados. No se guardan datos financieros en esta caché de recursos estáticos.
- Interfaz: alineación de importes, textos largos, selectores y acciones de detalle con superficies táctiles adaptadas; sin incorporar módulos nuevos.
- **105 pruebas automatizadas superadas**, incluidas operaciones de tarjeta, liquidación, abono, edición, exportación/filtrado en el motor, privacidad, copias, actualización y generación de las ocho pantallas mediante DOM simulado. Los dos extractos Santander reales se verificaron de nuevo en privado (48 registros, 48 reconocidos al reimportar; cierre exacto para la cuenta bancaria).
- La validación visual y táctil en Safari/iPhone físico queda pendiente. Antes de actualizar, exporta la copia JSON desde Configuración. Instala la versión desde el mismo origen, sin borrar datos de Safari o desinstalar la PWA.


## Mantenimiento 0.7.2 DEV — lector municipal de nóminas

- Lectura mediante columnas de concepto, deducción y abono; admite sinónimos de cabecera, códigos desconocidos, conceptos sin clave, fragmentos de importes, líneas contiguas y continuación de un único recibo en varias páginas. No se combinan varios recibos.
- Devengos, deducciones y cotizaciones empresariales pueden contener regularizaciones negativas. El líquido vinculado a cuenta sigue siendo un único ingreso positivo, calculado en céntimos. Una nómina con líquido cero o negativo puede guardarse sin vincular cuenta; no crea un gasto automáticamente.
- Las lecturas verificadas se cargan automáticamente en una nómina nueva y vacía. Las parciales se abren mediante «Revisar conceptos detectados», muestran diferencias con el PDF y exigen cotejo explícito antes de guardar. Si el lector detecta mal una cifra, «Usar PDF solo como adjunto» permite transcribir manualmente los conceptos bajo confirmación. Si solo constan los totales coherentes, se ofrece un resumen explícito para revisión, nunca un desglose inventado.
- IRPF, restantes deducciones y aportaciones empresariales se mantienen separados; una retención desconocida no se considera IRPF. Los gráficos no representan proporciones engañosas cuando las categorías tienen valores negativos.
- Procesamiento local, sin OCR para imágenes escaneadas y sin envío de documentos; no cambia el esquema de base de datos. Conserva los datos existentes. Se actualiza la instantánea offline 072 y se mantiene temporalmente la 071 para pestañas abiertas.
- 118 pruebas automatizadas (incluidos PDFs sintéticos con variantes y validación de saldos). La nómina municipal real de referencia sigue produciendo exactamente los mismos importes y conceptos: 7 abonos, 4 deducciones y 4 aportaciones. No se incorpora ninguna nómina real al repositorio.
- Falta validar con los recibos concretos de los compañeros y con Safari/iPhone físico. No se garantiza el reconocimiento de escaneos o documentos protegidos.
