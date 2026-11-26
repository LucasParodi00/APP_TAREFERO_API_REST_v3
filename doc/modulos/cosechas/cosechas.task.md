---
type: tasks
module: "COS"
---

# Cosechas — Tareas

## COS-TASK-001 — Especificar el módulo de cosechas (agronómico, logístico y hechos individuales)

- **Épica:** `EPIC-011`
- **Tipo:** Especificación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** `B-01` a `B-07`; `COS-UC-001` a `COS-UC-008`
- **Depende de:** Ninguna
- **Plan:** No aplica
- **Bloqueo:** Ninguno. `COS-Q-001` resuelta con opción a).

## COS-TASK-002 — Registrar y proveer hechos productivos individuales

- **Épica:** `EPIC-011`
- **Tipo:** Implementación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** `COS-UC-001`, `COS-UC-002`, `COS-UC-003`
- **Depende de:** `COS-TASK-001`; contratos de `COS-DEP-001` a `COS-DEP-004`
- **Plan:** `planes/PLAN-COS-0001-registrar-y-proveer-hechos-productivos-individuales.md`
- **Bloqueo:** Ninguno.

## COS-TASK-003 — Registrar cosecha agronómica, líneas de producto y pesajes

- **Épica:** `EPIC-011`
- **Tipo:** Implementación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** `COS-UC-004`, `COS-UC-005`
- **Depende de:** `COS-TASK-001`; `COS-DEP-005` a `COS-DEP-007`, `COS-DEP-010`
- **Plan:** `planes/PLAN-COS-0002-cosecha-agronomica-lineas-y-pesajes.md`
- **Bloqueo:** Ninguno.

## COS-TASK-004 — Despacho directo, ingreso a existencias y conciliación de entregas

- **Épica:** `EPIC-011`
- **Tipo:** Implementación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** `COS-UC-006`, `COS-UC-007`, `COS-UC-008`
- **Depende de:** `COS-TASK-003`; `COS-DEP-008`, `COS-DEP-009`
- **Plan:** `planes/PLAN-COS-0003-despacho-directo-existencias-y-conciliacion.md`
- **Bloqueo:** Ninguno.
