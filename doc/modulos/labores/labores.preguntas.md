---
type: questions
module: "LAB"
---

# Labores — Preguntas

<!-- Registro único de preguntas del módulo. Las respuestas del ingeniero son origen de especificación, con la misma autoridad que el brief.
Una pregunta se abre cuando: falta un dato, una frase admite más de una interpretación, dos párrafos se contradicen, o el agente quiere proponer algo que el brief no dice.
Bloqueante = impide aprobar los ítems que la marcan con [[Q:...]].
No borrar preguntas respondidas: cambian de estado. -->

## LAB-Q-001 — Tarea y Labor

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-02`
- **Afecta:** terminología de todo el módulo
- **Pregunta:** ¿La palabra “tarea” del brief se refiere al catálogo de trabajos posibles y “Labor” al trabajo concreto planificado o realizado?
- **Interpretaciones posibles:**
  - a) Sí. Se usa Tipo de Labor para “cortar pasto” o “reparar alambrado”, y Labor para cada trabajo concreto.
  - b) Tarea y Labor son entidades distintas con otro significado.
- **Recomendación del agente:** opción a), para usar el término canónico Labor y no confundirlo con una tarea técnica del proyecto.
- **Respuesta:** Opción a), conforme al planteo aprobado en `B-05`.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-002 — Vigencia del catálogo entre Campañas

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-04`
- **Afecta:** Tipo de Labor y relación con Campaña
- **Pregunta:** ¿Los Tipos de Labor definidos por una Empresa permanecen disponibles para Campañas posteriores, mientras solo las Órdenes y ejecuciones comienzan desde cero?
- **Interpretaciones posibles:**
  - a) Sí. El catálogo pertenece a la Empresa y se reutiliza; cada hecho de trabajo pertenece a una Campaña.
  - b) Cada Campaña crea su propio catálogo independiente de Tipos de Labor.
- **Recomendación del agente:** opción a), porque “cortar pasto” o “reparar alambrado” son configuraciones reutilizables y `CUL-BR-016` reinicia hechos, no catálogos maestros.
- **Respuesta:** Opción a). El catálogo pertenece a la Empresa y se reutiliza entre Campañas; cada Orden y ejecución pertenece a una Campaña concreta.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-003 — Campaña obligatoria

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-04`; `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-018`
- **Afecta:** todas las Órdenes y ejecuciones de Labor
- **Pregunta:** ¿Toda Orden y ejecución debe seleccionar explícitamente una Campaña válida, incluso para mantenimiento general sin Implantación o Ciclo?
- **Interpretaciones posibles:**
  - a) Sí. La Campaña es obligatoria; Ciclo e Implantación dependen del contexto de la Labor.
  - b) Las Labores generales pueden existir fuera de una Campaña.
- **Recomendación del agente:** opción a), conforme a `B-04` y para obtener costos e historia completos por Campaña.
- **Respuesta:** Opción a). Todo hecho de Labor lleva `campaniaId`; una Campaña nueva comienza sin hechos propios y las anteriores conservan su historia.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-004 — Planificación opcional

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-01`, `B-05`
- **Afecta:** creación de Orden y registro directo
- **Pregunta:** ¿Se permite registrar una ejecución no planificada además de crear Órdenes para fechas futuras?
- **Interpretaciones posibles:**
  - a) Sí. La Orden es opcional y una ejecución imprevista puede registrarse directamente.
  - b) Toda ejecución requiere una Orden previa.
- **Recomendación del agente:** opción a), porque el trabajo de campo incluye necesidades imprevistas.
- **Respuesta:** Opción a), incluida en el planteo aprobado en `B-05`.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-005 — Relación entre Orden y ejecución

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`; `doc/arquitectura.md` §4
- **Afecta:** ciclo de vida y entidades principales
- **Pregunta:** Cuando una Labor se planifica, ¿una Orden puede originar una o varias ejecuciones reales?
- **Interpretaciones posibles:**
  - a) Una única entidad Labor cambia de PLANIFICADA a EN_CURSO y luego a FINALIZADA.
  - b) Una Orden conserva la planificación y puede originar una o varias ejecuciones reales, por ejemplo en días o sectores diferentes.
  - c) Orden y ejecución están separadas, pero cada Orden admite exactamente una ejecución.
- **Recomendación del agente:** opción b), porque la arquitectura ya distingue Orden y Registro de labor, permite comparar plan con realidad y cubre trabajos realizados en varias jornadas.
- **Respuesta:** Opción b). Una Orden conserva la planificación y puede originar una o varias ejecuciones reales.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-006 — Estados operativos y confirmación

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-05`
- **Afecta:** ciclo de vida de Orden y ejecución
- **Pregunta:** ¿Se aprueba distinguir planificación, operación y revisión administrativa mediante BORRADOR, PLANIFICADA, EN_CURSO, PAUSADA, FINALIZADA, CONFIRMADA y CANCELADA, aplicados a la entidad que corresponda según `LAB-Q-005`?
- **Interpretaciones posibles:**
  - a) Sí. FINALIZADA indica que el trabajo terminó y CONFIRMADA que el Administrador aceptó sus datos y efectos.
  - b) FINALIZADA confirma todo automáticamente y no existe revisión administrativa.
- **Recomendación del agente:** opción a), para revisar participantes, consumos y remuneración antes de fijarlos.
- **Respuesta:** Opción a), incluida en el planteo aprobado en `B-05`.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-007 — Administración y operación

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-02`, `B-05`
- **Afecta:** permisos del módulo
- **Pregunta:** ¿El Administrador mantiene Tipos de Labor, planifica y confirma; mientras el Capataz inicia, pausa, reanuda, finaliza y carga la ejecución?
- **Interpretaciones posibles:**
  - a) Sí, y ambos pueden consultar según su alcance.
  - b) Solo el Administrador opera todo el ciclo.
- **Recomendación del agente:** opción a), consistente con la operación diaria descripta.
- **Respuesta:** Aclarada posteriormente por `LAB-Q-021` y `LAB-Q-022`: el Administrador mantiene Tipos de Labor y confirma; tanto el Administrador como el Capataz pueden crear una Labor planificada o directa; el Capataz controla todo el ciclo cotidiano hasta dejarla FINALIZADA.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-008 — Cuadrilla prevista y participantes reales

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-05`; `PER-BR-013`, `PER-BR-014`
- **Afecta:** asignación e historia de participación
- **Pregunta:** Si se asigna una Cuadrilla, ¿la ejecución debe conservar igualmente a cada Empleado que participó realmente?
- **Interpretaciones posibles:**
  - a) Sí. La Cuadrilla es una referencia prevista u operativa y la participación histórica siempre es individual.
  - b) Se conserva solo la Cuadrilla y se reconstruyen integrantes desde su composición actual.
- **Recomendación del agente:** opción a), para que cambios posteriores de la Cuadrilla no alteren la historia.
- **Respuesta:** Opción a), conforme al planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-009 — Dueño de tarifas y devengos

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-03`, `B-05`; `PER-Q-032`
- **Afecta:** límite entre LAB y PER
- **Pregunta:** ¿LAB conserva hechos, cantidades y participación, mientras PER conserva reglas monetarias, propone importes y confirma el devengo?
- **Interpretaciones posibles:**
  - a) Sí. La pantalla puede ser unificada, pero la propiedad de la remuneración permanece en PER.
  - b) LAB conserva también tarifas e importes finales de pago.
- **Recomendación del agente:** opción a), para separar el trabajo ocurrido de la política de remuneración.
- **Respuesta:** Opción a), conforme al planteo aprobado en `B-05`.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-010 — Distribución de una Labor remunerable

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-03`, `B-05`
- **Afecta:** participación individual y propuesta de remuneración
- **Pregunta:** ¿Se aprueba que una Labor con monto total proponga partes iguales, permita al Administrador cambiar porcentajes con motivo y considere también la participación de Empleados mensuales sin generarles un adicional automático?
- **Interpretaciones posibles:**
  - a) Sí. Los porcentajes representan contribución al trabajo; PER decide qué participantes generan pago variable.
  - b) El total se divide solo entre quienes cobran por Labor.
- **Recomendación del agente:** opción a), porque reproduce el ejemplo de Juan mensual y Pedro por Labor.
- **Respuesta:** Opción a), incluida en el planteo aprobado en `B-05`.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

**Aclaración posterior:** `LAB-Q-023` reemplaza la consecuencia monetaria de esta respuesta. Los porcentajes pueden conservarse como hechos operativos individuales, pero no existe un monto colectivo distribuible ni un reparto monetario igualitario.

## LAB-Q-011 — Ajuste del monto predeterminado

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-01`, `B-03`, `B-05`
- **Afecta:** integración con PER
- **Pregunta:** ¿El Administrador puede modificar para una Labor concreta el monto sugerido por el Tipo de Labor, dejando motivo y conservando el valor original?
- **Interpretaciones posibles:**
  - a) Sí.
  - b) No; siempre se usa el monto predeterminado.
- **Recomendación del agente:** opción a), para atender condiciones reales sin perder trazabilidad.
- **Respuesta:** Opción a), incluida en el planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

**Aclaración posterior:** `LAB-Q-023` retira el importe monetario sugerido y el importe ajustado. Una corrección de hechos operativos sigue siendo versionada y auditada; no constituye un ajuste monetario de LAB.

## LAB-Q-012 — Asistencia e imputación a Labores

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-03`, `B-05`; `PER-BR-016` a `PER-BR-020`
- **Afecta:** tiempos individuales y validación
- **Pregunta:** ¿La asistencia y la imputación a Labores permanecen separadas, se muestran diferencias sin rechazarlas automáticamente y se impiden intervalos de Labor simultáneos para un mismo Empleado?
- **Interpretaciones posibles:**
  - a) Sí.
  - b) Toda hora de asistencia debe imputarse obligatoriamente y las diferencias bloquean.
- **Recomendación del agente:** opción a), porque puede haber pausas, traslados o carga pendiente.
- **Respuesta:** Opción a), incluida en el planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-013 — Confirmación de consumos

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-02`; integración con `INV`
- **Afecta:** confirmación de ejecución y salidas de Existencia
- **Pregunta:** Si una Labor declara varios Insumos y uno no puede confirmarse por falta de Existencia, ¿qué sucede con el resto y con la Labor?
- **Interpretaciones posibles:**
  - a) Cada consumo se confirma o rechaza por línea; la Labor puede confirmarse mostrando efectos pendientes o rechazados.
  - b) La confirmación es atómica: si falla un consumo, no se confirma ningún consumo ni la Labor.
  - c) La Labor se confirma, pero ningún consumo afecta Existencia hasta una revisión posterior conjunta.
- **Recomendación del agente:** opción a), porque conserva el hecho real, evita afirmar consumos inexistentes y funciona mejor con carga móvil o diferida.
- **Respuesta:** Opción a). Cada consumo se confirma o rechaza por línea; la Labor puede confirmarse mostrando claramente efectos pendientes o rechazados.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-014 — Pausa o cancelación con ejecución parcial

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-05`
- **Afecta:** historia, consumos y remuneración parcial
- **Pregunta:** ¿Una Labor cancelada después de comenzar conserva participantes, tiempos, cantidades y recursos ya utilizados, y puede originar remuneración parcial?
- **Interpretaciones posibles:**
  - a) Sí; se exige motivo y no se revierten automáticamente hechos reales.
  - b) Cancelar elimina toda la ejecución.
- **Recomendación del agente:** opción a), por trazabilidad.
- **Respuesta:** Opción a), incluida en el planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-015 — Notas, imágenes e informes

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-02`, `B-05`
- **Afecta:** evidencia de Orden y ejecución
- **Pregunta:** ¿LAB conserva notas y referencias a imágenes o informes privados cuyo contenido binario pertenece a ARC?
- **Interpretaciones posibles:**
  - a) Sí.
  - b) LAB almacena también los binarios.
- **Recomendación del agente:** opción a), consistente con la arquitectura de Archivos.
- **Respuesta:** Opción a), conforme al brief y al planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-016 — Trabajo que cruza Campañas

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-04`; `CUL-BR-016`, `CUL-BR-018`
- **Afecta:** cierre de Campaña y continuidad de Órdenes o ejecuciones
- **Pregunta:** Si una Orden o ejecución comienza en una Campaña y continúa cuando debe imputarse trabajo a otra, ¿cómo se conserva la separación?
- **Interpretaciones posibles:**
  - a) El trabajo se divide: se cierra o cancela la parte de la Campaña anterior y se crea otra Orden o ejecución para la nueva.
  - b) Todo permanece en la Campaña donde comenzó, aunque parte del trabajo ocurra después.
  - c) Se permite cambiar `campaniaId` mientras no esté CONFIRMADA.
- **Recomendación del agente:** opción a), porque impide trasladar hechos y costos entre Campañas y respeta `CUL-BR-016`.
- **Respuesta:** Opción a). El trabajo se divide entre Campañas; se cierra o cancela la parte anterior y se crea otra Orden o ejecución para la nueva.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-017 — Identidad y ciclo del Tipo de Labor

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-01`; propuesta IA
- **Afecta:** catálogo de Tipos de Labor
- **Pregunta:** ¿Se aprueba que cada Tipo de Labor tenga código y nombre obligatorios, únicos dentro de la Empresa, descripción opcional y estados ACTIVO e INACTIVO sin borrado físico?
- **Interpretaciones posibles:**
  - a) Sí; el código es inmutable y los Tipos usados conservan historia.
  - b) Usar otra identidad o permitir eliminación, indicándola.
- **Recomendación del agente:** opción a), para referenciar tarifas e historia sin depender de nombres editables.
- **Respuesta:** Opción a). Código y nombre obligatorios y únicos dentro de la Empresa, código inmutable, estados ACTIVO e INACTIVO y sin borrado físico.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-018 — Contexto exigido por Tipo de Labor

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-04`, `B-05`; `TER-DEP-004`, `CUL-DEP-004`
- **Afecta:** ubicación y contexto productivo
- **Pregunta:** ¿Cada Tipo de Labor determina si requiere Chacra, Lote, Implantación, Ciclo o instalación, manteniendo siempre Campaña obligatoria?
- **Interpretaciones posibles:**
  - a) Sí. Una reparación general no inventa una Implantación; una intervención productiva exige el contexto compatible.
  - b) Toda Labor exige siempre Lote, Implantación y Ciclo.
- **Recomendación del agente:** opción a), para cubrir mantenimiento y trabajos productivos.
- **Respuesta:** Opción a), incluida en el planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-019 — Cosechar como Labor y Cosecha como producción

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `B-01`, `B-03`, `B-05`
- **Afecta:** límite entre LAB y COS
- **Pregunta:** ¿“Cosechar” puede ser un Tipo de Labor que registra trabajo y participantes, mientras COS registra producción, pesajes y cantidades obtenidas sin duplicarlas en LAB?
- **Interpretaciones posibles:**
  - a) Sí; ambos hechos se vinculan cuando corresponda.
  - b) LAB registra también la producción completa.
- **Recomendación del agente:** opción a), para separar trabajo de producto obtenido.
- **Respuesta:** Opción a), incluida en el planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-020 — Reportes por Campaña

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-04`, `B-05`; `CUL-BR-019`
- **Afecta:** límite entre LAB y REP
- **Pregunta:** ¿LAB conserva los hechos con `campaniaId` y REP calcula vistas e indicadores por Campaña sin copiar ni reiniciar registros?
- **Interpretaciones posibles:**
  - a) Sí.
  - b) LAB almacena reportes y acumulados reiniciables.
- **Recomendación del agente:** opción a), consistente con el módulo de Reportes.
- **Respuesta:** Opción a), conforme a `B-04` y al planteo aprobado.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-021 — Creación de Labores por Administrador y Capataz

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** aclaración del Ingeniero posterior a `LAB-Q-007`
- **Afecta:** permisos para crear Órdenes y ejecuciones
- **Pregunta:** ¿Quién puede crear una Labor planificada o directa?
- **Interpretaciones posibles:**
  - a) Tanto el Administrador como el Capataz pueden crearla; el Capataz necesita hacerlo porque conoce la necesidad en el campo.
  - b) Solo el Administrador crea y el Capataz opera registros existentes.
- **Recomendación del agente:** opción a), manteniendo la administración del catálogo de Tipos de Labor y la confirmación final bajo el Administrador.
- **Respuesta:** Opción a). El Capataz debe poder crear Labores porque está en el campo y conoce qué debe hacerse; el Administrador también debe poder crearlas.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-022 — Ciclo cotidiano a cargo del Capataz

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** aclaración del Ingeniero posterior a `LAB-Q-021`
- **Afecta:** permisos sobre Órdenes, ejecuciones e historia operativa
- **Pregunta:** ¿Hasta qué estado puede gestionar el Capataz una Labor?
- **Interpretaciones posibles:**
  - a) Puede crearla, modificarla y recorrer todas sus fases operativas hasta dejarla FINALIZADA; el Administrador realiza el control final y la pasa a CONFIRMADA.
  - b) El Capataz solo carga datos y cada cambio de estado requiere al Administrador.
- **Recomendación del agente:** opción a), porque el Capataz gestiona el día a día de campo y la confirmación administrativa mantiene el control final.
- **Respuesta:** Opción a). El Capataz puede hacer todo lo referido al ciclo cotidiano de la Labor, crear, modificar y avanzar hasta completar el trabajo. El Administrador da el control final de conformidad.
- **Respondida por / fecha:** Parodi Lucas / 2026-11-06

## LAB-Q-023 — Reconciliación de hechos de Labor con Personal

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `PER-Q-040`, `PER-CAMBIO-002`; decisión expresa del Ingeniero
- **Afecta:** `LAB-Q-010`, `LAB-Q-011`, `LAB-BR-016` a `LAB-BR-018`, `LAB-REQ-003`, `LAB-REQ-008`, `LAB-REQ-011`, `LAB-REQ-013`, `LAB-REQ-016`, `LAB-DEP-004`, `LAB-UC-002`, `LAB-UC-006`, `LAB-UC-009`, `LAB-UC-011`, `LAB-UC-014`
- **Pregunta:** ¿Qué hechos entrega LAB a PER y qué significado conservan las participaciones o porcentajes?
- **Interpretaciones posibles:**
  - a) LAB entrega por Empleado cantidad o tiempo, participación cuando corresponda, unidad canónica, versión, confirmación, corrección y anulación; no entrega montos ni distribuciones monetarias.
  - b) LAB propone un monto colectivo, su reparto igualitario y ajustes monetarios.
- **Recomendación del agente:** opción a), para reconciliar LAB con la decisión individual aprobada en `PER-Q-040`.
- **Respuesta:** Opción a). Prevalece `PER-Q-040`. No existe reparto implícito de un monto colectivo. LAB no entrega ni conserva para PER monto total distribuible, reparto monetario igualitario, importe monetario sugerido ni importe monetario ajustado. Las participaciones o porcentajes pueden permanecer como hechos operativos individuales, pero no producen por sí mismos una distribución monetaria. Esta respuesta reemplaza las consecuencias monetarias de `LAB-Q-010` y `LAB-Q-011`.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-024 — Unidad de los hechos individuales

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `PER-CAMBIO-003`; decisión expresa del Ingeniero
- **Afecta:** cantidades individuales, confirmación y provisión de hechos
- **Pregunta:** ¿Quién valida la identidad y compatibilidad de la unidad incluida en un hecho de Labor?
- **Interpretaciones posibles:**
  - a) LAB la valida antes de confirmar y entrega su identidad canónica a los consumidores.
  - b) Cada consumidor interpreta un texto libre de unidad.
- **Recomendación del agente:** opción a), porque LAB es dueño del hecho y ya conoce la magnitud exigida por el Tipo de Labor.
- **Respuesta:** Opción a). LAB valida identidad y compatibilidad de la unidad de sus hechos y entrega los datos canónicos mínimos necesarios para que PER conserve una instantánea histórica; no entrega texto libre.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-025 — Resolución automática de la Campaña

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `LAB-Q-003`, `CUL-BR-011`, `CUL-BR-015`; decisión expresa del Ingeniero
- **Afecta:** `LAB-BR-004`, `LAB-BR-006`, `LAB-REQ-004`, `LAB-REQ-006`, `LAB-DEP-002`, `LAB-UC-003`, `LAB-UC-005`, `LAB-ENT-003`, `LAB-ENT-005`
- **Pregunta:** ¿La persona debe indicar la Campaña cada vez que crea una Orden o una ejecución, o LAB debe resolverla automáticamente desde el contexto seleccionado?
- **Interpretaciones posibles:**
  - a) La persona selecciona normalmente el Lote, Ciclo, Implantación u otro contexto aplicable y LAB resuelve la Campaña activa compatible; solo solicita elegir una Campaña cuando una labor general queda asociada a más de una Campaña activa y el contexto no permite distinguirla.
  - b) La persona selecciona siempre la Campaña además del contexto, aunque el sistema pueda inferirla.
- **Recomendación del agente:** opción a), porque evita una carga repetitiva sin perder la imputación ni la trazabilidad por Campaña.
- **Respuesta:** Opción a). La Campaña no es un dato de carga habitual. LAB la resuelve automáticamente desde la Orden o desde el Lote, Ciclo, Implantación y demás contexto informado. Si existe una sola Campaña activa compatible, la asigna; si no existe ninguna, rechaza la creación; y si existen varias, primero permite precisar el Ciclo o la Implantación y, para una labor general que siga siendo ambigua, solicita elegir la Campaña como excepción. La Campaña resuelta queda almacenada e inmutable. Esta respuesta reemplaza únicamente la selección explícita habitual indicada en `LAB-Q-003`; no elimina la pertenencia obligatoria de cada Orden y ejecución a una Campaña.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-026 — Alcance territorial operativo del Capataz

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `ACC-Q-022`, `ACC-Q-023`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** permisos y contexto de `LAB-UC-003` a `LAB-UC-008`, `LAB-UC-013`
- **Pregunta:** ¿El Capataz puede operar Labores de toda la Empresa o únicamente dentro de sus Chacras asignadas?
- **Interpretaciones posibles:**
  - a) Solo puede crear, modificar, operar y consultar Labores dentro de sus Chacras asignadas; una Labor sin Chacra queda reservada al Administrador en la primera versión.
  - b) Puede operar cualquier Labor de la Empresa.
- **Recomendación del agente:** opción a), conforme al alcance territorial vigente definido por ACC.
- **Respuesta:** Opción a). El Capataz opera únicamente dentro de sus Chacras asignadas. En la primera versión, las Labores sin Chacra solo pueden ser creadas y operadas por el Administrador.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-027 — Cancelación con hechos parciales

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `LAB-Q-014`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-BR-011`, `LAB-REQ-007`, `LAB-UC-008`, `LAB-UC-009`
- **Pregunta:** ¿Cómo se revisan los efectos reales de una ejecución CANCELADA que ya tiene hechos parciales?
- **Interpretaciones posibles:**
  - a) La ejecución permanece CANCELADA y el Administrador confirma o rechaza por separado sus hechos parciales y efectos externos.
  - b) La revisión cambia la ejecución CANCELADA a CONFIRMADA.
- **Recomendación del agente:** opción a), para no confundir la cancelación operativa con la validez de lo efectivamente ocurrido.
- **Respuesta:** Opción a). La ejecución conserva el estado CANCELADA; el Administrador revisa separadamente los hechos parciales y sus efectos sin convertirla en CONFIRMADA.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-028 — Sustitución atómica de una corrección

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `LAB-BR-025`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-BR-025`, `LAB-REQ-012`, `LAB-UC-010`, `LAB-ENT-005`, `LAB-ENT-006`
- **Pregunta:** ¿Cuándo una versión correctiva reemplaza a la versión confirmada vigente?
- **Interpretaciones posibles:**
  - a) La corrección nace EN_PREPARACION; la versión anterior sigue vigente hasta que el Administrador confirma la nueva y ambas cambian atómicamente a SUSTITUIDA y CONFIRMADA.
  - b) La versión anterior deja de estar vigente apenas se inicia la corrección.
- **Recomendación del agente:** opción a), para que nunca exista una ejecución sin una versión confirmada vigente por una corrección inconclusa.
- **Respuesta:** Opción a). No se admite edición directa ni sustitución anticipada; la confirmación de la corrección realiza el cambio de vigencia de forma atómica.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-029 — Operaciones que bloquean la inactivación de un Lote

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `TER-BR-018`, `TER-BR-019`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-DEP-003`, estados de Orden y ejecución
- **Pregunta:** ¿Qué registros de LAB se consideran operaciones pendientes para impedir la inactivación de un Lote?
- **Interpretaciones posibles:**
  - a) Bloquean las Órdenes BORRADOR, PLANIFICADA o EN_EJECUCION; las ejecuciones BORRADOR, EN_CURSO, PAUSADA o FINALIZADA; y las CANCELADAS cuyos hechos parciales aún no fueron revisados. No bloquean estados terminales ya revisados.
  - b) Cualquier registro histórico bloquea indefinidamente.
- **Recomendación del agente:** opción a), porque distingue trabajo pendiente de historia cerrada.
- **Respuesta:** Opción a). Además, LAB rechaza nuevas Órdenes y ejecuciones sobre un Lote INACTIVO.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-030 — Orden originada en una Observación

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** `OBS-Q-008`, `OBS-Q-009`, `OBS-DEP-006`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-REQ-004`, `LAB-UC-003`, `LAB-ENT-003`, dependencias de LAB
- **Pregunta:** ¿Qué conserva LAB cuando una Observación origina una Orden?
- **Interpretaciones posibles:**
  - a) Conserva `observacionOrigenId` inmutable y una prioridad inicial derivada de la urgencia; la prioridad puede ajustarse con motivo y cambios posteriores en OBS no eliminan ni reescriben la Orden.
  - b) Copia toda la Observación y mantiene ambos registros sincronizados.
- **Recomendación del agente:** opción a), para conservar procedencia sin duplicar la Observación.
- **Respuesta:** Opción a). Una Observación puede originar varias Órdenes. La Campaña se rige por `LAB-Q-025`: LAB la resuelve desde el contexto y rechaza la Orden si no existe una compatible. Esta decisión posterior reemplaza únicamente la posibilidad de crear una Orden sin Campaña aprobada previamente en `OBS-Q-008`.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-031 — Campos dinámicos de Perfil destinados a LAB

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `CUL-ENT-004`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** alcance actual de LAB y cambio futuro en CUL
- **Pregunta:** ¿LAB captura campos dinámicos de Perfil de cultivo en la primera versión?
- **Interpretaciones posibles:**
  - a) No; el destino `LABOR` debe retirarse del modelo de CUL en su propia sesión de Fase 1.
  - b) Sí; LAB debe incorporar captura dinámica ahora.
- **Recomendación del agente:** opción a), porque LAB no tiene requerimientos ni casos de uso aprobados para esa capacidad.
- **Respuesta:** Opción a). LAB no captura campos dinámicos de Perfil de cultivo en esta versión.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-032 — Maquinaria y Servicios en la primera versión

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `LAB-DEP-010`, `LAB-ENT-012`, glosario `Servicio`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-DEP-010`, `LAB-ENT-012`, alcance de LAB
- **Pregunta:** ¿La primera versión de LAB incluye uso de Maquinaria y administración de Servicios?
- **Interpretaciones posibles:**
  - a) No; ambas capacidades quedan futuras y fuera del alcance actual.
  - b) Sí; deben implementarse aunque MAQ y la especificación de Servicios todavía no existan.
- **Recomendación del agente:** opción a), para no diseñar contratos sobre módulos aún no especificados.
- **Respuesta:** Opción a). `LAB-DEP-010` y `LAB-ENT-012` se retiran del alcance actual sin borrar su antecedente; Servicios permanece como capacidad futura.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-033 — Catálogo canónico de Unidades antes de INV

- **Estado:** Respondida
- **Bloqueante:** Sí para planificar las tareas que usan cantidades
- **Origen:** `LAB-Q-024`, `ADR-0015`; recomendación del agente aceptada por el Ingeniero
- **Afecta:** `LAB-DEP-005`, `LAB-BR-019`, `LAB-BR-029`, tareas con cantidades y unidades
- **Pregunta:** ¿LAB crea un catálogo propio de Unidades mientras INV no está disponible?
- **Interpretaciones posibles:**
  - a) No; reutiliza el catálogo transitorio compartido definido por `ADR-0015`, que luego adopta INV con identidades estables.
  - b) Sí; crea otro catálogo local de LAB.
- **Recomendación del agente:** opción a), para evitar duplicar una capacidad canónica.
- **Respuesta:** Opción a). LAB no crea un catálogo propio. Por excepción expresa del Ingeniero en esta sesión, `ADR-0015` fue aceptado y extendido transversalmente a LAB el 2026-11-19.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-034 — Términos canónicos de Labores

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** normalización del brief; recomendación del agente aceptada por el Ingeniero
- **Afecta:** glosario y toda la especificación LAB
- **Pregunta:** ¿Se aprueban Tipo de Labor, Orden de Labor y Ejecución de Labor como términos específicos, usando Labor solo como término general cuando no haga falta distinguirlos?
- **Interpretaciones posibles:**
  - a) Sí.
  - b) Usar Tarea como término funcional indistinto.
- **Recomendación del agente:** opción a), para no confundir una Labor de campo con una tarea técnica del proyecto.
- **Respuesta:** Opción a). Se aprueban los cuatro términos y sus definiciones propuestas.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## LAB-Q-035 — Precisión de cantidades, superficies y porcentajes

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** convenciones §2; recomendación del agente aceptada por el Ingeniero
- **Afecta:** atributos decimales de `LAB-ENT-003`, `LAB-ENT-006`, `LAB-ENT-008`, `LAB-ENT-010`
- **Pregunta:** ¿Qué precisión y unidad conservan los valores decimales de LAB?
- **Interpretaciones posibles:**
  - a) Cantidades, superficies y usos usan Decimal con precisión 18 y escala 4; porcentajes usan precisión 5 y escala 2; toda superficie se expresa como valor más Unidad canónica, sin fijarla a hectáreas en el nombre del atributo.
  - b) Cada implementación elige precisión y algunas superficies quedan fijadas implícitamente a hectáreas.
- **Recomendación del agente:** opción a), para cumplir las convenciones y evitar unidades implícitas.
- **Respuesta:** Opción a). `superficieRealHa` se reemplaza por `superficieReal` y `unidadSuperficieId`.
- **Respondida por / fecha:** Ingeniero / 2026-11-19
