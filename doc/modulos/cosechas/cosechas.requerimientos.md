---
type: requirements
module: "COS"
status: Propuesto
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

## 2. Requerimientos funcionales

### COS-REQ-001 — Registrar y confirmar cantidades individuales

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Origen:** `B-01`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar y confirmar una cantidad productiva atribuida individualmente a un Empleado, con Empresa, origen, unidad canónica y versión.
- **Reglas que aplica:** `COS-BR-001` a `COS-BR-003`.

### COS-REQ-002 — Corregir o anular hechos productivos

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Origen:** `B-01`
- **Prioridad:** Must
- **Requerimiento:** Cuando un hecho productivo confirmado sea incorrecto o deba invalidarse, el sistema debe permitir corregirlo mediante otra versión o anularlo conservando historia, actor, fecha y motivo.
- **Reglas que aplica:** `COS-BR-004`.

### COS-REQ-003 — Proveer cantidades productivas a Personal

- **Estado:** Aprobado
- **Origen:** `B-01`, `COS-Q-002`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe proporcionar a PER hechos confirmados por Empleado con Empresa, origen productivo, cantidad, unidad canónica, versión y estado de confirmación, e informar correcciones y anulaciones sin entregar importes monetarios.
- **Reglas que aplica:** `COS-BR-001` a `COS-BR-005`.

## 3. Dependencias con otros módulos

### COS-DEP-001 — Empresas — Pertenencia

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Módulo:** `EMP` (Empresas)
- **Dirección:** Este módulo consume
- **Qué:** identidad y vigencia de la Empresa propietaria del hecho.
- **Para qué:** `COS-BR-001`, todos los requerimientos.

### COS-DEP-002 — Personal — Empleado y consumidor de hechos

- **Estado:** Aprobado
- **Origen:** `B-01`
- **Módulo:** `PER` (Personal)
- **Dirección:** Este módulo consume y provee
- **Qué:** Consume la identidad operativa mínima del Empleado de la Empresa y proporciona cantidades productivas individuales confirmadas y versionadas para POR_PRODUCCION, sin importes monetarios.
- **Para qué:** `COS-BR-001`, `COS-BR-002`, `COS-BR-005`, `COS-REQ-001`, `COS-REQ-003`.

### COS-DEP-003 — Identidad y acceso — Actor autorizado

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Origen:** `B-01`, `COS-Q-001`
- **Módulo:** `ACC` (Identidad y acceso)
- **Dirección:** Este módulo consume
- **Qué:** contexto de Empresa, Cuenta, rol y permisos del actor que registra, confirma, corrige o anula.
- **Para qué:** `COS-BR-004`, `COS-REQ-001`, `COS-REQ-002`.

### COS-DEP-004 — Inventario — Unidad canónica

- **Estado:** Aprobado
- **Origen:** `COS-Q-002`; término canónico Unidad
- **Módulo:** `INV` (Inventario)
- **Dirección:** Este módulo consume
- **Qué:** identidad, código, símbolo y magnitud de la unidad canónica que COS valida contra el hecho productivo; PER no necesita consumir esta dependencia directamente.
- **Para qué:** `COS-BR-003`, `COS-REQ-001`, `COS-REQ-003`.

## 4. Fuera de alcance

- Gestión integral de Cosechas, pesajes, entregas, destinos, calidad o existencias — no definida en este corte mínimo; origen: intención expresa del Ingeniero del 2026-11-19.
- Tarifas, modalidades, cálculo y conservación de Devengos — `PER`; origen: `B-01`.
- Importes monetarios, obligaciones y pagos — fuera de COS; origen: `B-01` y reconciliación PER–LAB–COS.

