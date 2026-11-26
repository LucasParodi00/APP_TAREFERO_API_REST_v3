---
type: requirements
module: "COS"
status: Aprobado
owner: "Analista"
---

# Cosechas — Requerimientos

## 1. Reglas de negocio

### COS-BR-001 — Pertenencia empresarial del hecho

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Tipo:** Invariante
- **Regla:** Todo hecho productivo individual pertenece a una única Empresa y sus referencias de origen y Empleado deben pertenecer a esa misma Empresa.
- **Si se incumple:** se rechaza con `COS_TENANT_INVALIDO`.

| Situación | Resultado |
|---|---|
| Origen, Empleado y hecho pertenecen a la misma Empresa | Se acepta |
| El hecho identifica su Empresa de forma estable | Se acepta |
| El Empleado pertenece a otra Empresa | Se rechaza con `COS_TENANT_INVALIDO` |

### COS-BR-002 — Atribución productiva individual

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Tipo:** Invariante
- **Regla:** Cada hecho identifica un único Empleado y una cantidad productiva individual; COS no entrega a PER una cantidad colectiva sin atribución individual ni un importe monetario.
- **Si se incumple:** se rechaza con `COS_ATRIBUCION_INDIVIDUAL_INVALIDA`.

| Situación | Resultado |
|---|---|
| Dos Empleados participan y cada uno posee su cantidad | Se aceptan dos hechos individuales |
| Una producción posee un solo participante identificado | Se acepta un hecho individual |
| Se intenta confirmar una cantidad colectiva sin Empleado | Se rechaza con `COS_ATRIBUCION_INDIVIDUAL_INVALIDA` |

### COS-BR-003 — Unidad canónica compatible

- **Estado:** Aprobado
- **Origen:** `COS-Q-002`
- **Tipo:** Validación
- **Regla:** COS valida la identidad canónica y la compatibilidad de la unidad de toda cantidad productiva antes de confirmarla; el hecho conserva código, símbolo y magnitud mínimos y nunca una unidad de texto libre.
- **Si se incumple:** se rechaza con `COS_UNIDAD_HECHO_INVALIDA`.

| Situación | Resultado |
|---|---|
| Una cantidad usa una unidad canónica compatible con su producción | Se acepta |
| La denominación visible cambia posteriormente | La versión histórica conserva su instantánea |
| Se informa “cajones aprox.” como texto libre | Se rechaza con `COS_UNIDAD_HECHO_INVALIDA` |

### COS-BR-004 — Historia de correcciones y anulaciones

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Tipo:** Transición
- **Regla:** Una corrección crea otra versión sin sobrescribir la anterior y una anulación no elimina el hecho; ambas conservan obligatoriamente actor, fecha y motivo y permiten identificar la versión afectada y la vigente cuando exista.
- **Si se incumple:** se rechaza con `COS_HECHO_HISTORICO_INMUTABLE`.

| Situación | Resultado |
|---|---|
| Se corrige una cantidad con actor, fecha y motivo | Se crea otra versión y se conserva la anterior |
| Se anula un hecho sin versión sustituta | Se conserva la historia y la anulación |
| Se sobrescribe o se corrige sin motivo | Se rechaza con `COS_HECHO_HISTORICO_INMUTABLE` |

### COS-BR-005 — Provisión exclusiva de hechos confirmados

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Tipo:** Validación
- **Regla:** COS proporciona a PER exclusivamente versiones confirmadas no anuladas e informa de forma trazable sus correcciones y anulaciones; un hecho no confirmado nunca puede utilizarse para POR_PRODUCCION.
- **Si se incumple:** se rechaza con `COS_HECHO_NO_CONFIRMADO`.

| Situación | Resultado |
|---|---|
| PER solicita una versión confirmada vigente | COS la proporciona |
| Una corrección confirmada sustituyó a otra | COS identifica ambas versiones y la vigente |
| Se intenta proporcionar un hecho no confirmado como calculable | Se rechaza con `COS_HECHO_NO_CONFIRMADO` |

### COS-BR-006 — Vinculación territorial y agronómica obligatoria

- **Estado:** Aprobado
- **Origen:** `B-02`
- **Tipo:** Invariante
- **Regla:** Toda Cosecha pertenece obligatoriamente a una Empresa, identifica fecha y responsable, y debe vincularse a una Implantación/Ciclo productivo (`CUL`) y a un Lote o Chacra (`TER`) pertenecientes a esa misma Empresa. Si se asocia a una Labor de cosecha (`LAB`), esta debe pertenecer a la misma Empresa y contexto territorial.
- **Si se incumple:** se rechaza con `COS_CONTEXTO_AGRONOMICO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Cosecha vinculada a Lote e Implantación de la misma Empresa | Se acepta |
| Cosecha vinculada a Labor de la misma Empresa y Lote | Se acepta |
| Cosecha con Lote de otra Empresa o inexistente | Se rechaza con `COS_CONTEXTO_AGRONOMICO_INVALIDO` |

### COS-BR-007 — Determinación y persistencia de pesajes

- **Estado:** Aprobado
- **Origen:** `B-04`
- **Tipo:** Cálculo
- **Regla:** En todo pesaje registrado, el peso neto se deriva obligatoriamente como `pesoBruto - pesoTara`. El peso bruto debe ser mayor o igual a la tara y la tara mayor o igual a cero. Un pesaje registrado nunca sobrescribe ni elimina pesajes anteriores de la cosecha o despacho; se conserva con fecha, balanza, momento (origen o destino) y ticket/remito adjunto si existe.
- **Si se incumple:** se rechaza con `COS_PESAJE_INVALIDO`.

| Situación | Resultado |
|---|---|
| Bruto 15.000 kg, tara 5.000 kg | Neto derivado 10.000 kg, se acepta |
| Tara 6.000 kg y bruto 5.000 kg | Se rechaza con `COS_PESAJE_INVALIDO` |
| Se registra un segundo pesaje para la misma cosecha | Se conserva como segundo registro sin borrar el primero |

### COS-BR-008 — Control de ruta de salida y asignación de cantidad

- **Estado:** Aprobado
- **Origen:** `B-05`
- **Tipo:** Validación
- **Regla:** Toda línea de producto cosechado puede destinarse a almacenamiento en Inventario o a entrega directa a destino. La suma de las cantidades enviadas a almacén más las cantidades asignadas a entregas directas no puede exceder la cantidad neta confirmada de la línea de cosecha.
- **Si se incumple:** se rechaza con `COS_SOBREASIGNACION_COSECHA`.

| Situación | Resultado |
|---|---|
| Línea de 10.000 kg: 4.000 kg a almacén y 6.000 kg a entrega directa | Se acepta (suma = 10.000 kg) |
| Línea de 10.000 kg: se intenta asignar una entrega por 7.000 kg habiendo 4.000 kg en almacén | Se rechaza con `COS_SOBREASIGNACION_COSECHA` |
| Línea de 5.000 kg destinada a entrega directa | Queda disponible para despacho sin crear almacén intermedio |

### COS-BR-009 — Despacho con destino y trazabilidad de transporte

- **Estado:** Aprobado
- **Origen:** `B-06`
- **Tipo:** Invariante
- **Regla:** Todo despacho de entrega directa debe identificar un Destino (Tercero), fecha de salida, identificación de transporte o vehículo, documento/remito de traslado y las cantidades asignadas por cada línea de cosecha de origen.
- **Si se incumple:** se rechaza con `COS_DESPACHO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Despacho con Destino registrado, remito, patente y líneas identificadas | Se acepta |
| Despacho sin Destino o sin líneas de cosecha de origen | Se rechaza con `COS_DESPACHO_INVALIDO` |
| Despacho que reúne líneas de distintas cosechas conservando origen | Se acepta |

### COS-BR-010 — Inmutabilidad y conciliación de recepción en destino

- **Estado:** Aprobado
- **Origen:** `B-07`
- **Tipo:** Transición
- **Regla:** Al asentarse la recepción en destino, se registra la cantidad neta aceptada y el comprobante/pesaje de destino. Si existen diferencias con la cantidad despachada (mermas físicas, impurezas o rechazo), estas deben registrarse como ajuste/merma conciliada con motivo explícito, sin modificar retroactivamente la cantidad cosechada ni la cantidad despachada.
- **Si se incumple:** se rechaza con `COS_CONCILIACION_DESTINO_INVALIDA`.

| Situación | Resultado |
|---|---|
| Despachado 10.000 kg, destino acepta 9.800 kg con merma 200 kg y motivo "humedad" | Se registra conciliación y se conservan los 10.000 kg originales |
| Se intenta editar la cantidad despachada original para igualarla a la recibida | Se rechaza con `COS_CONCILIACION_DESTINO_INVALIDA` |
| Recepción sin cantidad aceptada ni motivo de diferencia | Se rechaza con `COS_CONCILIACION_DESTINO_INVALIDA` |

---

## 2. Requerimientos funcionales

### COS-REQ-001 — Registrar y confirmar cantidades individuales

- **Estado:** Aprobado
- **Origen:** `B-01`, `COS-Q-001`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir al Capataz registrar en campo y al Administrador confirmar cantidades productivas individuales por Empleado, con Empresa, origen, unidad canónica y versión.
- **Reglas que aplica:** `COS-BR-001` a `COS-BR-003`.

### COS-REQ-002 — Corregir o anular hechos productivos

- **Estado:** Aprobado
- **Origen:** `B-01`, `COS-Q-001`
- **Prioridad:** Must
- **Requerimiento:** Cuando un hecho productivo confirmado deba modificarse o invalidarse, el sistema debe permitir al Administrador corregirlo mediante otra versión o anularlo conservando historia, actor, fecha y motivo.
- **Reglas que aplica:** `COS-BR-004`.

### COS-REQ-003 — Proveer cantidades productivas a Personal

- **Estado:** Aprobado
- **Origen:** `B-01`, `COS-Q-002`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe proporcionar a PER hechos confirmados por Empleado con Empresa, origen productivo, cantidad, unidad canónica, versión y estado de confirmación, e informar correcciones y anulaciones sin entregar importes monetarios.
- **Reglas que aplica:** `COS-BR-001` a `COS-BR-005`.

### COS-REQ-004 — Registrar cosecha con origen agronómico y líneas de producto

- **Estado:** Aprobado
- **Origen:** `B-02`, `B-03`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar una Cosecha asociada a una Empresa, fecha, responsable, Implantación/Ciclo productivo, Lote o Chacra y opcionalmente a una Labor, con una o más líneas de producto obtenido indicando partida, clasificación y cantidad con unidad canónica.
- **Reglas que aplica:** `COS-BR-003`, `COS-BR-006`.

### COS-REQ-005 — Registrar pesajes de cosecha y despacho

- **Estado:** Aprobado
- **Origen:** `B-04`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar pesajes asociados a una cosecha o entrega (bruto, tara, neto derivado, balanza, momento origen/destino y comprobante adjunto), preservando la historia de todas las mediciones.
- **Reglas que aplica:** `COS-BR-007`.

### COS-REQ-006 — Ingresar línea cosechada a almacenamiento

- **Estado:** Aprobado
- **Origen:** `B-05`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir destinar total o parcialmente una línea de cosecha a almacenamiento en Inventario (`INV`), generando la entrada de existencias por producto y partida en el Almacén seleccionado y actualizando la cantidad disponible de la línea.
- **Reglas que aplica:** `COS-BR-008`.

### COS-REQ-007 — Registrar despacho y entrega directa

- **Estado:** Aprobado
- **Origen:** `B-05`, `B-06`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar el despacho y entrega directa de una o más líneas de cosecha hacia un Destino (Tercero), indicando transporte, remito, fecha y cantidades despachadas, validando que no se supere la cantidad disponible de cada línea.
- **Reglas que aplica:** `COS-BR-008`, `COS-BR-009`.

### COS-REQ-008 — Registrar recepción en destino y conciliar mermas

- **Estado:** Aprobado
- **Origen:** `B-07`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir asentar la recepción en destino de una entrega, registrando la cantidad neta aceptada, pesaje/ticket de destino y conciliando cualquier diferencia respecto a lo despachado con motivo explícito e inmutabilidad.
- **Reglas que aplica:** `COS-BR-010`.

---

## 3. Dependencias con otros módulos

### COS-DEP-001 — Empresas — Pertenencia

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Módulo:** `EMP` (Empresas)
- **Dirección:** Este módulo consume
- **Qué:** identidad y vigencia de la Empresa propietaria del hecho y de la cosecha.
- **Para qué:** `COS-BR-001`, `COS-BR-006`, todos los requerimientos.

### COS-DEP-002 — Personal — Empleado y consumidor de hechos

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Módulo:** `PER` (Personal)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume identidad de Empleados y provee cantidades productivas individuales confirmadas para liquidación POR_PRODUCCION.
- **Para qué:** `COS-BR-001`, `COS-BR-002`, `COS-BR-005`, `COS-REQ-001`, `COS-REQ-003`.

### COS-DEP-003 — Identidad y acceso — Actor autorizado

- **Estado:** Propuesto
- **Origen:** `B-01`, `COS-Q-001`
- **Módulo:** `ACC` (Identidad y acceso)
- **Dirección:** Este módulo consume
- **Qué:** contexto de Empresa, Cuenta, rol y permisos del actor (Capataz o Administrador).
- **Para qué:** `COS-REQ-001`, `COS-REQ-002`, `COS-REQ-004` a `COS-REQ-008`.

### COS-DEP-004 — Inventario — Unidad canónica

- **Estado:** Aprobado
- **Origen:** `COS-Q-002`; término canónico Unidad
- **Módulo:** `INV` (Inventario)
- **Dirección:** Este módulo consume
- **Qué:** identidad, código, símbolo y magnitud de la unidad canónica.
- **Para qué:** `COS-BR-003`, `COS-REQ-001`, `COS-REQ-003`, `COS-REQ-004`.

### COS-DEP-005 — Territorio — Lote y Chacra

- **Estado:** Propuesto
- **Origen:** `B-02`
- **Módulo:** `TER` (Territorio)
- **Dirección:** Este módulo consume
- **Qué:** identidad y pertenencia empresarial de la Chacra y Lote donde se realiza la cosecha.
- **Para qué:** `COS-BR-006`, `COS-REQ-004`.

### COS-DEP-006 — Cultivos — Implantación y Ciclo productivo

- **Estado:** Propuesto
- **Origen:** `B-02`
- **Módulo:** `CUL` (Cultivos)
- **Dirección:** Este módulo consume
- **Qué:** identidad y pertenencia empresarial de la Implantación, Ciclo productivo y Campaña.
- **Para qué:** `COS-BR-006`, `COS-REQ-004`.

### COS-DEP-007 — Labores — Labor de cosecha vinculada

- **Estado:** Propuesto
- **Origen:** `B-02`
- **Módulo:** `LAB` (Labores)
- **Dirección:** Este módulo consume
- **Qué:** referencia opcional a la Ejecución de Labor de cosecha para asociar tiempos y cuadrilla.
- **Para qué:** `COS-BR-006`, `COS-REQ-004`.

### COS-DEP-008 — Inventario — Almacén y existencias

- **Estado:** Propuesto
- **Origen:** `B-05`
- **Módulo:** `INV` (Inventario)
- **Dirección:** Este módulo provee y consume
- **Qué:** Almacén de destino y generación de movimiento de entrada física de Existencias por producto y partida.
- **Para qué:** `COS-BR-008`, `COS-REQ-006`.

### COS-DEP-009 — Terceros — Destinos y transportistas

- **Estado:** Propuesto
- **Origen:** `B-06`, `B-07`
- **Módulo:** `TCE` (Terceros)
- **Dirección:** Este módulo consume
- **Qué:** identificación del Destino receptor (cliente/secadero/planta) y opcionalmente de la empresa de transporte.
- **Para qué:** `COS-BR-009`, `COS-BR-010`, `COS-REQ-007`, `COS-REQ-008`.

### COS-DEP-010 — Archivos — Tickets y remitos adjuntos

- **Estado:** Propuesto
- **Origen:** `B-04`, `B-06`, `B-07`
- **Módulo:** `ARC` (Archivos)
- **Dirección:** Este módulo consume
- **Qué:** almacenamiento y vinculación de fotos de tickets de balanza y remitos de traslado.
- **Para qué:** `COS-BR-007`, `COS-BR-009`, `COS-BR-010`, `COS-REQ-005`, `COS-REQ-007`, `COS-REQ-008`.

---

## 4. Fuera de alcance

- Liquidación monetaria, facturación, cuentas por cobrar y cobranzas derivadas de las entregas — módulo `ECO` (Gestión económica); origen: `B-01`, `doc/01` §6.10.
- Gestión física y reubicación de existencias dentro de almacenes una vez ingresadas — módulo `INV`; origen: `B-05`.
- Tarifas, cálculo y conservación de devengos de remuneración de personal — módulo `PER`; origen: `B-01`.
- Mantenimiento y calibración física de balanzas y básculas; origen: intención de arquitectura.
