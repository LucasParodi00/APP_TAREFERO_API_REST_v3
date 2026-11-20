---
type: requirements
module: "LAB"
status: Aprobado
owner: "Analista"
---

# Labores — Requerimientos

## 1. Reglas de negocio

### LAB-BR-001 — Aislamiento por Empresa

- **Estado:** Aprobado
- **Origen:** `B-01`; arquitectura multiempresa aprobada
- **Tipo:** Invariante
- **Regla:** Todo Tipo de Labor, Orden, ejecución, participación y recurso declarado pertenece a una única Empresa mediante `empresaId`; todas sus referencias deben pertenecer a esa misma Empresa.
- **Si se incumple:** se rechaza con `LAB_TENANT_INVALIDO`.

| Situación | Resultado |
|---|---|
| Una Orden referencia un Tipo de Labor de su Empresa | Se acepta |
| Dos Empresas usan el código PODA | Se acepta |
| Una ejecución incorpora un Empleado de otra Empresa | Se rechaza con `LAB_TENANT_INVALIDO` |

### LAB-BR-002 — Identidad del Tipo de Labor

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-017`
- **Tipo:** Invariante
- **Regla:** Cada Tipo de Labor tiene código inmutable y nombre obligatorios, únicos dentro de la Empresa; puede cambiar entre ACTIVO e INACTIVO, no se elimina físicamente y sus usos históricos permanecen consultables.
- **Si se incumple:** se rechaza con `LAB_TIPO_LABOR_INVALIDO`.

| Situación | Resultado |
|---|---|
| Código nuevo y nombre nuevo dentro de la Empresa | Se acepta |
| Otra Empresa usa el mismo código | Se acepta |
| Se repite código o se intenta borrar un Tipo usado | Se rechaza con `LAB_TIPO_LABOR_INVALIDO` |

### LAB-BR-003 — Catálogo reutilizable entre Campañas

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-04`, `LAB-Q-002`
- **Tipo:** Invariante
- **Regla:** Los Tipos de Labor pertenecen a la Empresa y pueden reutilizarse entre Campañas; no pertenecen a una Campaña ni reinician con ella.
- **Si se incumple:** se rechaza con `LAB_CATALOGO_CAMPANIA_INVALIDO`.

| Situación | Resultado |
|---|---|
| La Campaña nueva usa el Tipo Cortar pasto existente | Se acepta |
| Se inactiva un Tipo después de usarlo | La historia permanece |
| Se intenta trasladar una ejecución histórica a otra Campaña | Se rechaza con `LAB_CATALOGO_CAMPANIA_INVALIDO` |

### LAB-BR-004 — Campaña obligatoria e inmutable

- **Estado:** Aprobado
- **Origen:** `B-04`, `LAB-Q-003`, `LAB-Q-016`, `LAB-Q-025`; `CUL-BR-016`, `CUL-BR-018`
- **Tipo:** Invariante
- **Regla:** Toda Orden y ejecución referencia una Campaña válida de su Empresa; esa referencia no cambia después de crear el registro y una Campaña CERRADA no admite nuevos hechos.
- **Si se incumple:** se rechaza con `LAB_CAMPANIA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Reparación general asociada a una Campaña válida | Se acepta |
| Consultar una ejecución de una Campaña anterior | Se acepta |
| Crear un hecho en Campaña CERRADA o cambiar su Campaña | Se rechaza con `LAB_CAMPANIA_INVALIDA` |

### LAB-BR-005 — Separación al cambiar de Campaña

- **Estado:** Aprobado
- **Origen:** `B-04`, `LAB-Q-016`; `CUL-BR-016`
- **Tipo:** Temporal
- **Regla:** El trabajo que deba imputarse a otra Campaña se registra en otra Orden o ejecución; nunca se reasignan a la nueva Campaña hechos, tiempos, recursos o costos de la anterior.
- **Si se incumple:** se rechaza con `LAB_CRUCE_CAMPANIA_INVALIDO`.

| Situación | Resultado |
|---|---|
| Se cierra una parte y se crea otra en la Campaña nueva | Se acepta |
| Ambas partes quedan vinculadas para consulta | Se acepta |
| Se cambia `campaniaId` de la ejecución anterior | Se rechaza con `LAB_CRUCE_CAMPANIA_INVALIDO` |

### LAB-BR-006 — Contexto exigido por Tipo de Labor

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-04`, `LAB-Q-018`, `LAB-Q-025`; `TER-DEP-004`, `CUL-DEP-004`
- **Tipo:** Validación
- **Regla:** Cada Tipo de Labor declara el contexto territorial y productivo que exige; toda Labor requiere Campaña y puede requerir Chacra, Lote, Implantación, Ciclo o instalación según su naturaleza, sin inventar referencias no aplicables.
- **Si se incumple:** se rechaza con `LAB_CONTEXTO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Reparar un alambrado con Campaña y Chacra | Se acepta |
| Poda productiva con Lote, Implantación y Ciclo compatibles | Se acepta |
| Intervención productiva sin el contexto exigido | Se rechaza con `LAB_CONTEXTO_INVALIDO` |

### LAB-BR-007 — Orden y ejecuciones reales

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-004`, `LAB-Q-005`
- **Tipo:** Invariante
- **Regla:** Una Orden conserva la planificación y puede originar una o varias ejecuciones reales; cada ejecución conserva sus propios participantes, tiempos, cantidades y recursos.
- **Si se incumple:** se rechaza con `LAB_EJECUCION_ORDEN_INVALIDA`.

| Situación | Resultado |
|---|---|
| Una Orden se ejecuta durante tres jornadas | Se registran tres ejecuciones |
| Una ejecución difiere de la superficie planificada | Se conserva la diferencia |
| Se reemplazan ejecuciones reales por los datos de la Orden | Se rechaza con `LAB_EJECUCION_ORDEN_INVALIDA` |

### LAB-BR-008 — Ejecución directa

- **Estado:** Aprobado
- **Origen:** `LAB-Q-004`, `LAB-Q-025`
- **Tipo:** Invariante
- **Regla:** Una ejecución imprevista puede registrarse sin Orden previa, pero debe cumplir las mismas reglas de Empresa, Campaña, contexto, participantes y trazabilidad.
- **Si se incumple:** se rechaza con el código de la regla incumplida.

| Situación | Resultado |
|---|---|
| Reparación urgente sin planificación | Se acepta como ejecución directa |
| Ejecución directa con todos los datos exigidos | Se acepta |
| Ejecución directa cuyo contexto no permite resolver una Campaña ACTIVA | Se rechaza con `LAB_CAMPANIA_NO_RESUELTA` |

### LAB-BR-009 — Ciclo de la Orden

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-005`, `LAB-Q-006`, `LAB-Q-022`
- **Tipo:** Transición
- **Regla:** Una Orden pasa de BORRADOR a PLANIFICADA, de PLANIFICADA a EN_EJECUCION cuando comienza su primera ejecución y a COMPLETADA cuando se declara cumplida; puede CANCELARSE con motivo y nunca elimina ejecuciones existentes.
- **Si se incumple:** se rechaza con `LAB_TRANSICION_ORDEN_INVALIDA`.

| Situación | Resultado |
|---|---|
| Planificar una Orden BORRADOR válida | Pasa a PLANIFICADA |
| Completar una Orden con sus ejecuciones conservadas | Se acepta |
| Cancelar y borrar una ejecución realizada | Se rechaza con `LAB_TRANSICION_ORDEN_INVALIDA` |

### LAB-BR-010 — Ciclo de la ejecución

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-006`, `LAB-Q-014`, `LAB-Q-022`
- **Tipo:** Transición
- **Regla:** Una ejecución usa BORRADOR, EN_CURSO, PAUSADA, FINALIZADA, CONFIRMADA, CANCELADA o ANULADA; FINALIZADA requiere revisión antes de pasar a CONFIRMADA.
- **Si se incumple:** se rechaza con `LAB_TRANSICION_EJECUCION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Pausar y luego reanudar una ejecución | Se acepta |
| Finalizar y luego confirmar | Se acepta |
| Volver una ejecución CONFIRMADA a EN_CURSO | Se rechaza con `LAB_TRANSICION_EJECUCION_INVALIDA` |

### LAB-BR-011 — Cancelación con hechos parciales

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-014`, `LAB-Q-027`
- **Tipo:** Transición
- **Regla:** Cancelar una ejecución iniciada exige motivo y conserva participantes, tiempos, cantidades, notas y recursos efectivamente utilizados; la ejecución permanece CANCELADA y, si existen hechos parciales, el Administrador los revisa por separado sin cambiar ese estado ni revertir automáticamente sus efectos reales.
- **Si se incumple:** se rechaza con `LAB_CANCELACION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Cancelar antes de iniciar | Se conserva la cancelación y su motivo |
| Cancelar después de consumir un Insumo | Se conserva el consumo real y queda pendiente su revisión administrativa |
| Revisar los hechos parciales | Se confirman o rechazan sus efectos y la ejecución permanece CANCELADA |
| Cancelar intentando borrar la actividad parcial | Se rechaza con `LAB_CANCELACION_INVALIDA` |

### LAB-BR-012 — Participación individual histórica

- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-008`; `PER-BR-013`, `PER-BR-014`
- **Tipo:** Invariante
- **Regla:** Toda ejecución conserva los Empleados que participaron realmente; una Cuadrilla asignada es una referencia operativa y nunca sustituye el detalle individual ni se reconstruye desde su composición futura.
- **Si se incumple:** se rechaza con `LAB_PARTICIPACION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Participan dos integrantes y uno ajeno a la Cuadrilla | Se conservan los tres Empleados reales |
| La Cuadrilla cambia después | La ejecución no cambia |
| Se confirma solo con `cuadrillaId` y sin participantes | Se rechaza con `LAB_PARTICIPACION_INVALIDA` |

### LAB-BR-013 — Tiempo y cantidad individual

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-008`, `LAB-Q-010`
- **Tipo:** Validación
- **Regla:** Cada participación puede conservar intervalos, minutos y cantidad atribuida individualmente; los valores deben ser no negativos, usar la unidad exigida y corresponder a la ejecución.
- **Si se incumple:** se rechaza con `LAB_APORTE_INDIVIDUAL_INVALIDO`.

| Situación | Resultado |
|---|---|
| Una persona participa seis horas y otra tres | Se conservan nueve horas-persona |
| Un participante no recibe cantidad porque solo se registran horas | Se acepta cuando el Tipo lo permite |
| Cantidad negativa o unidad incompatible | Se rechaza con `LAB_APORTE_INDIVIDUAL_INVALIDO` |

### LAB-BR-014 — Sin superposición individual

- **Estado:** Aprobado
- **Origen:** `LAB-Q-012`
- **Tipo:** Temporal
- **Regla:** Un Empleado no puede tener intervalos confirmados que se superpongan entre ejecuciones de Labor de la misma Empresa.
- **Si se incumple:** se rechaza con `LAB_INTERVALO_SUPERPUESTO`.

| Situación | Resultado |
|---|---|
| Dos intervalos consecutivos | Se acepta |
| Intervalos borrador todavía no confirmados | Se muestran para revisión |
| Dos intervalos confirmados superpuestos | Se rechaza con `LAB_INTERVALO_SUPERPUESTO` |

### LAB-BR-015 — Diferencia respecto de asistencia

- **Estado:** Aprobado
- **Origen:** `B-03`, `LAB-Q-012`
- **Tipo:** Validación
- **Regla:** La diferencia entre tiempo de asistencia y tiempo imputado a Labores se informa para revisión, pero no bloquea automáticamente una ejecución; asistencia e imputación conservan fuentes independientes.
- **Si se incumple:** no aplica; se informa la diferencia.

| Situación | Resultado |
|---|---|
| Ocho horas de asistencia y ocho imputadas | Se informa coincidencia |
| Ocho horas de asistencia y siete imputadas | Se informa una hora no imputada |
| No existe asistencia confirmada | La Labor conserva su propio registro y se informa la ausencia de contraste |

### LAB-BR-016 — Participación operativa individual

- **Estado:** Aprobado
- **Origen:** `B-03`, `B-05`, `LAB-Q-010`, `LAB-Q-023`
- **Tipo:** Validación
- **Regla:** Cuando el Tipo de Labor requiera participación o porcentaje, cada participante puede conservar su valor operativo individual entre 0 y 100; LAB no propone partes iguales, no lo interpreta como porcentaje de un monto y no exige una distribución monetaria colectiva.
- **Si se incumple:** se rechaza con `LAB_PARTICIPACION_OPERATIVA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Un participante informa 80 % como contribución operativa | Se conserva como hecho individual |
| No corresponde informar porcentaje y existe cantidad individual | Se acepta sin porcentaje |
| Se informa 120 % o se intenta usar el porcentaje para repartir dinero | Se rechaza con `LAB_PARTICIPACION_OPERATIVA_INVALIDA` |

### LAB-BR-017 — Separación de hechos y remuneración

- **Estado:** Aprobado
- **Origen:** `B-03`, `LAB-Q-009`, `LAB-Q-010`, `LAB-Q-023`; `PER-Q-032`, `PER-Q-040`
- **Tipo:** Invariante
- **Regla:** LAB conserva por Empleado participantes, tiempos, cantidades, participación o porcentaje cuando corresponda, unidad, versión, confirmación, corrección y anulación; PER es dueño de modalidades, tarifas y Devengos. LAB no conserva ni provee monto total distribuible, reparto monetario igualitario, importe monetario sugerido ni importe monetario ajustado.
- **Si se incumple:** se rechaza con `LAB_REMUNERACION_FUERA_DE_MODULO`.

| Situación | Resultado |
|---|---|
| LAB entrega 80 % de participación de Pedro | Se acepta |
| PER determina el importe variable de Pedro | Se acepta |
| LAB registra el pago final del Empleado | Se rechaza con `LAB_REMUNERACION_FUERA_DE_MODULO` |

### LAB-BR-018 — Ajuste remunerativo trazable

- **Estado:** Retirado
- **Origen:** `B-03`, `LAB-Q-011`; retirado por `LAB-Q-023`
- **Tipo:** Invariante
- **Regla:** Regla histórica retirada: LAB ya no participa en importes monetarios sugeridos o ajustados. Las correcciones de hechos operativos se rigen por `LAB-BR-025`.
- **Si se incumple:** no aplica; cualquier intento de registrar esos importes se rechaza por `LAB-BR-017`.

| Situación | Resultado |
|---|---|
| Se corrige una cantidad confirmada | Se crea una versión conforme a `LAB-BR-025` |
| Se intenta conservar un importe sugerido o ajustado | Se rechaza con `LAB_REMUNERACION_FUERA_DE_MODULO` |

### LAB-BR-019 — Magnitud exigida por Tipo de Labor

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-018`
- **Tipo:** Validación
- **Regla:** El Tipo de Labor define si exige superficie, tiempo, cantidad u otra unidad controlada; una ejecución no se confirma sin la magnitud requerida y su unidad compatible.
- **Si se incumple:** se rechaza con `LAB_MAGNITUD_REQUERIDA`.

| Situación | Resultado |
|---|---|
| Cortar pasto exige horas y se informan intervalos | Se acepta |
| Cosechar exige hectáreas y se informa una superficie positiva | Se acepta |
| Falta la cantidad exigida | Se rechaza con `LAB_MAGNITUD_REQUERIDA` |

### LAB-BR-020 — Superficie realmente trabajada

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-05`, `LAB-Q-018`
- **Tipo:** Validación
- **Regla:** La superficie ejecutada es positiva cuando se exige y puede diferir de la superficie del Lote o de la planificada; nunca modifica la geometría territorial.
- **Si se incumple:** se rechaza con `LAB_SUPERFICIE_INVALIDA`.

| Situación | Resultado |
|---|---|
| Se trabajan 2 ha de un Lote de 5 ha | Se acepta |
| Se ejecuta menos que lo planificado | Se conserva la diferencia |
| Se informa superficie negativa | Se rechaza con `LAB_SUPERFICIE_INVALIDA` |

### LAB-BR-021 — Consumo declarado

- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-013`
- **Tipo:** Validación
- **Regla:** Cada consumo declarado identifica Artículo, Almacén de origen, cantidad positiva y unidad; cuando INV exija partida también debe identificarla.
- **Si se incumple:** se rechaza con `LAB_CONSUMO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Insumo con Almacén, cantidad y unidad | Se acepta como declarado |
| Artículo con partida obligatoria y partida informada | Se acepta |
| Cantidad cero o Almacén ajeno | Se rechaza con `LAB_CONSUMO_INVALIDO` |

### LAB-BR-022 — Confirmación independiente de consumos

- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-013`
- **Tipo:** Transición
- **Regla:** Cada consumo pasa de DECLARADO a CONFIRMADO o RECHAZADO por INV; un rechazo no oculta ni revierte otros consumos y la ejecución puede confirmarse mostrando explícitamente sus líneas no confirmadas.
- **Si se incumple:** se rechaza con `LAB_ESTADO_CONSUMO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Dos consumos confirmados y uno rechazado | Se conservan los tres estados |
| La ejecución se consulta | Muestra el efecto parcial |
| Se presenta como totalmente consumido lo rechazado | Se rechaza con `LAB_ESTADO_CONSUMO_INVALIDO` |

### LAB-BR-023 — Evidencia referenciada

- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-015`
- **Tipo:** Invariante
- **Regla:** Órdenes y ejecuciones pueden conservar notas y referencias a imágenes o informes; los binarios pertenecen a ARC y no se copian en LAB.
- **Si se incumple:** se rechaza con `LAB_EVIDENCIA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Ejecución con nota y referencia de imagen | Se acepta |
| Ejecución sin adjuntos | Se acepta |
| LAB intenta guardar el binario | Se rechaza con `LAB_EVIDENCIA_INVALIDA` |

### LAB-BR-024 — Finalización y confirmación separadas

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-05`, `LAB-Q-006`, `LAB-Q-007`, `LAB-Q-022`
- **Tipo:** Transición
- **Regla:** FINALIZADA declara que terminó el trabajo y CONFIRMADA declara que se revisaron contexto, participantes, magnitudes, unidades, participación operativa y recursos.
- **Si se incumple:** se rechaza con `LAB_CONFIRMACION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Finalizar con datos completos | Pasa a FINALIZADA |
| Revisar y confirmar | Pasa a CONFIRMADA |
| Confirmar sin revisión válida | Se rechaza con `LAB_CONFIRMACION_INVALIDA` |

### LAB-BR-025 — Corrección y anulación auditadas

- **Estado:** Aprobado
- **Origen:** `B-02`, `B-05`, `LAB-Q-028`; propuesta IA aceptada mediante `LAB-Q-006`
- **Tipo:** Transición
- **Regla:** Una ejecución CONFIRMADA no se edita ni elimina en lugar; el Administrador corrige mediante una versión EN_PREPARACION y la anterior continúa vigente hasta que la nueva se confirma, momento en que ambas cambian atómicamente a SUSTITUIDA y CONFIRMADA, o ANULA con motivo conservando actor, fecha y versión anterior.
- **Si se incumple:** se rechaza con `LAB_HECHO_CONFIRMADO_INMUTABLE`.

| Situación | Resultado |
|---|---|
| Iniciar una corrección con motivo | Se crea una versión EN_PREPARACION y la confirmada continúa vigente |
| Confirmar la corrección | La anterior pasa a SUSTITUIDA y la nueva a CONFIRMADA en una misma operación |
| Anular conservando la versión confirmada | Se acepta |
| Sobrescribir una ejecución confirmada | Se rechaza con `LAB_HECHO_CONFIRMADO_INMUTABLE` |

### LAB-BR-026 — Trabajo y producción separados

- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-019`
- **Tipo:** Invariante
- **Regla:** LAB registra el trabajo de cosechar y sus participantes; COS registra producción, pesajes y cantidades obtenidas. Cuando corresponda se vinculan, pero no duplican la misma cantidad como dos fuentes productivas.
- **Si se incumple:** se rechaza con `LAB_PRODUCCION_DUPLICADA`.

| Situación | Resultado |
|---|---|
| Labor de cosecha vinculada con una Cosecha | Se acepta |
| Labor conserva horas y COS conserva kilogramos obtenidos | Se acepta |
| LAB vuelve a contabilizar la producción de COS | Se rechaza con `LAB_PRODUCCION_DUPLICADA` |

### LAB-BR-027 — Historia y reportes por Campaña

- **Estado:** Aprobado
- **Origen:** `B-04`, `LAB-Q-020`; `CUL-BR-016`, `CUL-BR-019`
- **Tipo:** Invariante
- **Regla:** LAB conserva cada hecho con su Campaña y REP calcula indicadores y acumulados desde esos hechos; iniciar otra Campaña no reinicia, elimina ni reasigna historia.
- **Si se incumple:** se rechaza con `LAB_HISTORIA_CAMPANIA_INALTERABLE`.

| Situación | Resultado |
|---|---|
| Consultar una Campaña nueva | No contiene ejecuciones propias todavía |
| Consultar una Campaña anterior | Conserva Labores y costos relacionados |
| Mover ejecuciones anteriores para reiniciar totales | Se rechaza con `LAB_HISTORIA_CAMPANIA_INALTERABLE` |

### LAB-BR-028 — Resolución automática de la Campaña

- **Estado:** Aprobado
- **Origen:** `LAB-Q-025`; `CUL-BR-011`, `CUL-BR-015`
- **Tipo:** Validación
- **Regla:** Al crear una Orden o una ejecución directa, LAB resuelve la Campaña ACTIVA compatible con el contexto informado y la almacena conforme a `LAB-BR-004`; la persona solo elige la Campaña cuando existen varias compatibles y ni el Ciclo ni la Implantación permiten desambiguarla.
- **Si se incumple:** si no existe una Campaña compatible se rechaza con `LAB_CAMPANIA_NO_RESUELTA`; si existen varias y no se aporta contexto o selección excepcional suficiente se rechaza con `LAB_CAMPANIA_AMBIGUA`.

| Situación | Resultado |
|---|---|
| El Ciclo informado pertenece a una Campaña ACTIVA | LAB asigna esa Campaña automáticamente |
| El Lote informado pertenece a una sola Campaña ACTIVA compatible | LAB asigna esa Campaña automáticamente |
| Una labor general es compatible con varias Campañas y no tiene Ciclo o Implantación que las distinga | Se solicita elegir la Campaña como excepción |
| El contexto no pertenece a ninguna Campaña ACTIVA | Se rechaza con `LAB_CAMPANIA_NO_RESUELTA` |

### LAB-BR-029 — Unidad canónica del hecho individual

- **Estado:** Aprobado
- **Origen:** `LAB-Q-024`
- **Tipo:** Validación
- **Regla:** Toda cantidad individual de Labor se confirma con una unidad canónica cuya identidad y compatibilidad con la magnitud del Tipo de Labor valida LAB; los consumidores reciben el código, símbolo y magnitud mínimos, nunca una unidad de texto libre.
- **Si se incumple:** se rechaza con `LAB_UNIDAD_HECHO_INVALIDA`.

| Situación | Resultado |
|---|---|
| El Tipo exige superficie y se informa una unidad canónica de superficie | Se acepta |
| Una corrección conserva la unidad de la versión reemplazada | Ambas versiones quedan interpretables |
| Se informa texto libre o una unidad de masa para superficie | Se rechaza con `LAB_UNIDAD_HECHO_INVALIDA` |

### LAB-BR-030 — Alcance territorial del Capataz

- **Estado:** Aprobado
- **Origen:** `LAB-Q-026`; `ACC-Q-022`, `ACC-Q-023`
- **Tipo:** Autorización de dominio
- **Regla:** El Capataz solo crea, modifica, opera y consulta Órdenes y ejecuciones cuya Chacra pertenece a su alcance territorial vigente; en la primera versión, una Labor sin Chacra solo puede ser creada y operada por el Administrador.
- **Si se incumple:** se rechaza con `LAB_ALCANCE_TERRITORIAL_DENEGADO`.

| Situación | Resultado |
|---|---|
| Capataz opera una Labor de una Chacra asignada | Se acepta |
| Capataz intenta operar una Labor de otra Chacra | Se rechaza con `LAB_ALCANCE_TERRITORIAL_DENEGADO` |
| Labor general sin Chacra | Solo el Administrador puede crearla y operarla |

### LAB-BR-031 — Lote activo para trabajo nuevo

- **Estado:** Aprobado
- **Origen:** `LAB-Q-029`; `TER-BR-018`
- **Tipo:** Validación
- **Regla:** Una Orden o ejecución nueva que referencia un Lote requiere que el Lote esté ACTIVO al momento de crearla; su inactivación posterior no elimina ni altera la historia.
- **Si se incumple:** se rechaza con `LAB_LOTE_INACTIVO`.

| Situación | Resultado |
|---|---|
| Crear una Orden sobre un Lote ACTIVO | Se acepta |
| Crear una ejecución sobre un Lote INACTIVO | Se rechaza con `LAB_LOTE_INACTIVO` |
| Consultar una ejecución histórica cuyo Lote fue inactivado | Se acepta |

### LAB-BR-032 — Operaciones pendientes de un Lote

- **Estado:** Aprobado
- **Origen:** `LAB-Q-029`; `TER-BR-019`
- **Tipo:** Cálculo
- **Regla:** LAB informa que un Lote tiene operaciones pendientes cuando existe una Orden BORRADOR, PLANIFICADA o EN_EJECUCION; una ejecución BORRADOR, EN_CURSO, PAUSADA o FINALIZADA; o una ejecución CANCELADA con hechos parciales aún no revisados. Los estados terminales ya revisados no bloquean la inactivación territorial.
- **Si se incumple:** se rechaza la resolución con `LAB_ESTADO_OPERACIONES_LOTE_INVALIDO`.

| Situación | Resultado |
|---|---|
| Orden PLANIFICADA sobre el Lote | LAB informa operaciones pendientes |
| Ejecución CANCELADA con efectos parciales sin revisar | LAB informa operaciones pendientes |
| Ejecuciones CONFIRMADAS o CANCELADAS ya revisadas | LAB informa que no bloquean por sí mismas |

### LAB-BR-033 — Procedencia desde una Observación

- **Estado:** Aprobado
- **Origen:** `LAB-Q-030`; `OBS-Q-007` a `OBS-Q-009`
- **Tipo:** Invariante
- **Regla:** Una Orden originada en OBS conserva la referencia inmutable a la Observación y una prioridad inicial derivada de su urgencia; la prioridad puede ajustarse con motivo y una corrección o anulación posterior de la Observación no elimina ni reescribe la Orden.
- **Si se incumple:** se rechaza con `LAB_ORIGEN_OBSERVACION_INVALIDO`.

| Situación | Resultado |
|---|---|
| Observación ALTA origina una Orden | La Orden conserva origen y prioridad ALTA |
| El Administrador ajusta la prioridad con motivo | Se acepta y audita |
| OBS corrige o anula después la Observación | La Orden conserva su instantánea y procedencia |

## 2. Requerimientos funcionales

### LAB-REQ-001 — Administrar Tipos de Labor
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-001`, `LAB-Q-002`, `LAB-Q-017`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir crear, consultar, modificar, inactivar y reactivar Tipos de Labor de una Empresa conservando sus usos históricos.
- **Reglas que aplica:** `LAB-BR-001` a `LAB-BR-003`.

### LAB-REQ-002 — Configurar contexto y magnitudes
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-018`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir definir para cada Tipo de Labor el contexto requerido y las magnitudes o unidades exigidas para confirmar su ejecución.
- **Reglas que aplica:** `LAB-BR-006`, `LAB-BR-019`, `LAB-BR-020`.

### LAB-REQ-003 — Asociar configuración remunerativa
- **Estado:** Retirado
- **Origen:** `B-01`, `B-03`, `LAB-Q-009`, `LAB-Q-011`; retirado por `LAB-Q-023`
- **Prioridad:** Must
- **Requerimiento:** Requerimiento histórico retirado: la configuración de tarifas de un Tipo de Labor se realiza íntegramente en PER y LAB no conserva referencias o importes monetarios de esa configuración.
- **Reglas que aplica:** `LAB-BR-017`.

### LAB-REQ-004 — Planificar una Orden
- **Estado:** Aprobado
- **Origen:** `B-01`, `B-04`, `LAB-Q-003` a `LAB-Q-005`, `LAB-Q-021`, `LAB-Q-025`, `LAB-Q-026`, `LAB-Q-029`, `LAB-Q-030`
- **Prioridad:** Must
- **Requerimiento:** Cuando se cree y planifique una Orden indicando Tipo de Labor, contexto, fecha, alcance y participantes o Cuadrilla previstos, el sistema debe resolver y conservar su Campaña sin exigirla como dato de carga habitual.
- **Reglas que aplica:** `LAB-BR-001`, `LAB-BR-004`, `LAB-BR-006`, `LAB-BR-007`, `LAB-BR-009`, `LAB-BR-028`, `LAB-BR-030`, `LAB-BR-031`, `LAB-BR-033`.

### LAB-REQ-005 — Mantener el ciclo de una Orden
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-005`, `LAB-Q-006`, `LAB-Q-022`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir modificar, completar o cancelar una Orden conservando las ejecuciones originadas y el motivo de cancelación.
- **Reglas que aplica:** `LAB-BR-007`, `LAB-BR-009`.

### LAB-REQ-006 — Registrar una ejecución
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-004`, `LAB-Q-005`, `LAB-Q-007`, `LAB-Q-021`, `LAB-Q-025`, `LAB-Q-026`, `LAB-Q-029`
- **Prioridad:** Must
- **Requerimiento:** Cuando se cree e inicie una ejecución, el sistema debe heredar la Campaña de la Orden o resolverla automáticamente desde el contexto si la ejecución es directa.
- **Reglas que aplica:** `LAB-BR-004`, `LAB-BR-006` a `LAB-BR-010`, `LAB-BR-028`, `LAB-BR-030`, `LAB-BR-031`.

### LAB-REQ-007 — Operar una ejecución
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-006`, `LAB-Q-014`, `LAB-Q-022`, `LAB-Q-026`, `LAB-Q-027`
- **Prioridad:** Must
- **Requerimiento:** Mientras una ejecución sea operable, el sistema debe permitir modificarla, pausarla, reanudarla, finalizarla o cancelarla con motivo y conservación de hechos parciales.
- **Reglas que aplica:** `LAB-BR-010`, `LAB-BR-011`, `LAB-BR-024`, `LAB-BR-030`.

### LAB-REQ-008 — Registrar participación individual
- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-008`, `LAB-Q-010`, `LAB-Q-012`, `LAB-Q-023`, `LAB-Q-024`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar los Empleados reales, intervalos, cantidades, unidad canónica y contribución operativa individual de cada participante en una ejecución sin proponer ni derivar una distribución monetaria.
- **Reglas que aplica:** `LAB-BR-012` a `LAB-BR-017`, `LAB-BR-029`.

### LAB-REQ-009 — Registrar recursos utilizados
- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-013`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir declarar por ejecución los Artículos utilizados, sus cantidades, unidades, partidas requeridas y Almacenes de origen.
- **Reglas que aplica:** `LAB-BR-021`, `LAB-BR-022`.

### LAB-REQ-010 — Adjuntar notas y evidencias
- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-015`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir agregar notas y referencias a imágenes o informes en Órdenes y ejecuciones sin almacenar binarios en LAB.
- **Reglas que aplica:** `LAB-BR-023`.

### LAB-REQ-011 — Confirmar una ejecución
- **Estado:** Aprobado
- **Origen:** `B-01` a `B-03`, `LAB-Q-006`, `LAB-Q-007`, `LAB-Q-013`, `LAB-Q-023`, `LAB-Q-024`, `LAB-Q-027`
- **Prioridad:** Must
- **Requerimiento:** Cuando una ejecución esté FINALIZADA, el sistema debe permitir revisar participantes, cantidades, tiempos, participación operativa, unidades canónicas y recursos y confirmarla; si está CANCELADA con hechos parciales, debe permitir revisar sus efectos por separado sin cambiar el estado CANCELADA.
- **Reglas que aplica:** `LAB-BR-011`, `LAB-BR-013` a `LAB-BR-017`, `LAB-BR-019` a `LAB-BR-024`, `LAB-BR-029`.

### LAB-REQ-012 — Corregir o anular una ejecución
- **Estado:** Aprobado
- **Origen:** `B-02`, `B-05`, `LAB-Q-006`, `LAB-Q-028`
- **Prioridad:** Must
- **Requerimiento:** Cuando una ejecución confirmada sea incorrecta, el sistema debe permitir corregirla mediante otra versión o anularla con motivo sin perder historia.
- **Reglas que aplica:** `LAB-BR-025`.

### LAB-REQ-013 — Revisar remuneración por Labor
- **Estado:** Retirado
- **Origen:** `B-03`, `LAB-Q-009` a `LAB-Q-011`; retirado por `LAB-Q-023`
- **Prioridad:** Must
- **Requerimiento:** Requerimiento histórico retirado: LAB no revisa, propone, confirma ni ajusta importes de remuneración. La provisión de hechos individuales a PER permanece en `LAB-REQ-016`.
- **Reglas que aplica:** `LAB-BR-017`.

### LAB-REQ-014 — Comparar asistencia e imputación
- **Estado:** Aprobado
- **Origen:** `B-03`, `LAB-Q-012`
- **Prioridad:** Should
- **Requerimiento:** El sistema debe mostrar las diferencias entre asistencia confirmada y tiempo imputado a Labores sin modificar ninguna de las fuentes.
- **Reglas que aplica:** `LAB-BR-014`, `LAB-BR-015`.

### LAB-REQ-015 — Consultar historia de Labores
- **Estado:** Aprobado
- **Origen:** `B-02`, `B-04`, `LAB-Q-020`, `LAB-Q-022`, `LAB-Q-026`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir consultar Órdenes y ejecuciones por Campaña, fechas, Tipo de Labor, contexto, estado, participantes y recursos conservando versiones y anulaciones.
- **Reglas que aplica:** `LAB-BR-003` a `LAB-BR-005`, `LAB-BR-025`, `LAB-BR-027`, `LAB-BR-030`.

### LAB-REQ-016 — Proveer hechos de Labor
- **Estado:** Aprobado
- **Origen:** `B-02` a `B-04`, `LAB-Q-009`, `LAB-Q-019`, `LAB-Q-020`, `LAB-Q-023`, `LAB-Q-024`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe proveer a módulos autorizados hechos confirmados y versionados; para PER, cada hecho identifica Empresa, Empleado, tiempo o cantidad individual, participación o porcentaje cuando corresponda, unidad canónica, versión, confirmación, corrección y anulación, sin montos, repartos ni importes monetarios.
- **Reglas que aplica:** `LAB-BR-017`, `LAB-BR-021`, `LAB-BR-022`, `LAB-BR-025` a `LAB-BR-027`, `LAB-BR-029`.

## 3. Dependencias con otros módulos

### LAB-DEP-001 — Empresas — Identidad y vigencia
- **Estado:** Aprobado
- **Origen:** `B-01`; arquitectura multiempresa
- **Módulo:** `EMP` (Empresas)
- **Dirección:** Este módulo consume
- **Qué:** Empresa propietaria y vigencia; todos los registros LAB conservan `empresaId`.
- **Para qué:** `LAB-BR-001`, todos los requerimientos.

### LAB-DEP-002 — Contexto productivo — Campaña, Ciclo e Implantación
- **Estado:** Aprobado
- **Origen:** `B-04`, `LAB-Q-002`, `LAB-Q-003`, `LAB-Q-016`, `LAB-Q-018`, `LAB-Q-025`
- **Módulo:** `CUL` (Contexto productivo)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume Campaña, Ciclo productivo e Implantación con estado, alcance territorial y compatibilidad para resolver la Campaña de cada hecho; provee referencias de hechos para historia por Campaña.
- **Para qué:** `LAB-BR-003` a `LAB-BR-006`, `LAB-BR-027`, `LAB-BR-028`, `LAB-REQ-004`, `LAB-REQ-006`, `LAB-REQ-015`.

### LAB-DEP-003 — Territorio — Chacra y Lote
- **Estado:** Aprobado
- **Origen:** `B-01`, `LAB-Q-018`, `LAB-Q-029`; `TER-BR-018`, `TER-BR-019`, `TER-DEP-004`
- **Módulo:** `TER` (Territorio)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume identidad, pertenencia y estado de Chacras y Lotes; rechaza trabajo nuevo sobre Lotes INACTIVOS y provee la resolución de operaciones pendientes definida por `LAB-BR-032`.
- **Para qué:** `LAB-BR-006`, `LAB-BR-020`, `LAB-BR-031`, `LAB-BR-032`, `LAB-REQ-002`, `LAB-REQ-004`, `LAB-REQ-006`.

### LAB-DEP-004 — Personal — Empleados, Cuadrillas, asistencia y remuneración
- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-008` a `LAB-Q-012`, `LAB-Q-023`, `LAB-Q-024`
- **Módulo:** `PER` (Personal)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume de PER únicamente el contexto autorizado de Empleados, Cuadrillas y Asistencia que necesita. Provee por Empleado tiempo o cantidad individual, participación o porcentaje cuando corresponda, unidad canónica validada, versión, confirmación, corrección y anulación. No provee ni conserva para PER monto total distribuible, reparto monetario igualitario, importe sugerido ni importe ajustado.
- **Para qué:** `LAB-BR-012` a `LAB-BR-017`, `LAB-BR-025`, `LAB-BR-029`, `LAB-REQ-008`, `LAB-REQ-011`, `LAB-REQ-014`, `LAB-REQ-016`.

### LAB-DEP-005 — Inventario — Artículos, Almacenes y movimientos
- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-013`, `LAB-Q-024`, `LAB-Q-033`
- **Módulo:** `INV` (Inventario)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume Artículos, Unidades, Almacenes, partidas y Existencia; provee declaraciones de consumo para que INV confirme una única salida por línea. Hasta que INV exista, las Unidades se resuelven mediante el catálogo transitorio compartido aceptado por `ADR-0015`, sin crear un catálogo propio en LAB.
- **Para qué:** `LAB-BR-021`, `LAB-BR-022`, `LAB-REQ-009`, `LAB-REQ-011`, `LAB-REQ-016`.

### LAB-DEP-006 — Archivos — Imágenes e informes
- **Estado:** Aprobado
- **Origen:** `B-02`, `LAB-Q-015`
- **Módulo:** `ARC` (Archivos)
- **Dirección:** Este módulo consume
- **Qué:** referencias a imágenes e informes privados; los binarios permanecen en ARC.
- **Para qué:** `LAB-BR-023`, `LAB-REQ-010`.

### LAB-DEP-007 — Cosechas — Producción obtenida
- **Estado:** Aprobado
- **Origen:** `B-01`, `B-03`, `LAB-Q-019`
- **Módulo:** `COS` (Cosechas)
- **Dirección:** Este módulo consume y provee
- **Qué:** LAB provee el trabajo de cosecha y COS provee la producción, los pesajes y las cantidades obtenidas para vincular ambos hechos sin duplicarlos.
- **Para qué:** `LAB-BR-026`, `LAB-REQ-016`.

### LAB-DEP-008 — Identidad y acceso — Contexto autorizado
- **Estado:** Aprobado
- **Origen:** `LAB-Q-007`, `LAB-Q-026`; `ACC-Q-022`, `ACC-Q-023`
- **Módulo:** `ACC` (Identidad y acceso)
- **Dirección:** Este módulo consume
- **Qué:** Cuenta de Empresa, roles, permisos y alcance territorial vigente del Capataz por Chacras asignadas.
- **Para qué:** todos los casos de uso.

### LAB-DEP-009 — Reportes — Indicadores por Campaña
- **Estado:** Aprobado
- **Origen:** `B-04`, `LAB-Q-020`
- **Módulo:** `REP` (Reportes)
- **Dirección:** Este módulo provee
- **Qué:** hechos confirmados con Campaña, contexto, participantes, cantidades y recursos para construir indicadores sin copiar ni modificar LAB.
- **Para qué:** `LAB-BR-027`, `LAB-REQ-015`, `LAB-REQ-016`.

### LAB-DEP-010 — Maquinaria — Equipos utilizados
- **Estado:** Retirado
- **Origen:** `B-05`; `IA` aprobada por el Ingeniero; retirado por `LAB-Q-032`
- **Módulo:** `MAQ` (Maquinaria)
- **Dirección:** No aplica en la versión actual
- **Qué:** dependencia histórica retirada del alcance actual; podrá reabrirse cuando MAQ tenga especificación aprobada.
- **Para qué:** antecedente de una ampliación futura.

### LAB-DEP-011 — Observaciones — Origen de Órdenes
- **Estado:** Aprobado
- **Origen:** `LAB-Q-030`; `OBS-DEP-006`
- **Módulo:** `OBS` (Observaciones)
- **Dirección:** Este módulo consume
- **Qué:** identidad de la Observación, urgencia y contexto disponibles al originar una Orden; LAB conserva procedencia e instantánea de prioridad sin copiar la Observación.
- **Para qué:** `LAB-BR-033`, `LAB-REQ-004`.

## 4. Fuera de alcance

- Ficha, estado, Cuadrilla y asistencia de Empleados — `PER`, origen: `B-01`, `B-03`, `LAB-Q-008`, `LAB-Q-012`.
- Modalidades, tarifas, montos distribuibles, repartos e importes sugeridos, ajustados, devengados o pagados — `PER` y `ECO`, origen: `B-03`, `LAB-Q-009` a `LAB-Q-011`, `LAB-Q-023`.
- Identidad y geometría de Chacras y Lotes — `TER`, origen: `LAB-Q-018`.
- Campañas, Ciclos e Implantaciones — `CUL`, origen: `B-04`, `LAB-Q-003`.
- Existencias, partidas y movimientos de stock — `INV`, origen: `B-02`, `LAB-Q-013`.
- Binarios de imágenes e informes — `ARC`, origen: `B-02`, `LAB-Q-015`.
- Producción, pesajes y entregas de Cosecha — `COS`, origen: `LAB-Q-019`.
- Cálculo y almacenamiento de reportes gerenciales — `REP`, origen: `B-04`, `LAB-Q-020`.
- Uso, datos maestros y mantenimiento de Maquinaria — `MAQ`, origen: `LAB-Q-032`, `LAB-DEP-010`.
- Administración de Servicios — capacidad futura de `LAB`, origen: `LAB-Q-032`.
- Campos dinámicos de Perfil de cultivo destinados a LAB — fuera de la primera versión; `CUL` debe retirar el destino `LABOR` en su propia Fase 1, origen: `LAB-Q-031`.
- Catálogo maestro de instalaciones, calles, alambrados o cercos — no existe un módulo dueño activo; LAB solo conserva la ubicación operativa descripta, origen: `B-01`, `LAB-Q-018`.
