---
type: tasks
module: "OBS"
---

# Observaciones — Tareas

## OBS-TASK-001 — Especificar el módulo Observaciones

- **Épica:** `EPIC-010`
- **Tipo:** Especificación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** Todo el brief
- **Depende de:** Ninguna
- **Plan:** No aplica
- **Bloqueo:** Ninguno. Especificación aprobada integralmente por el Ingeniero el 2026-11-19.

## OBS-TASK-002 — Implementar historial fenológico

- **Épica:** `EPIC-010`
- **Tipo:** Implementación
- **Estado:** Bloqueada
- **Prioridad:** Alta
- **Alcance:** `OBS-UC-002` a `OBS-UC-005`; `OBS-ENT-001`
- **Depende de:** Ampliación de `CUL` para el catálogo de estados fenológicos; `OBS-DEP-003`
- **Plan:** Pendiente
- **Bloqueo:** Ampliación de `CUL` para incorporar el catálogo de estados fenológicos requerido por `OBS-DEP-003`.

## OBS-TASK-003 — Implementar catálogo y registro de Observaciones

- **Épica:** `EPIC-010`
- **Tipo:** Implementación
- **Estado:** En curso
- **Prioridad:** Alta
- **Alcance:** `OBS-UC-001`, `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-010`, `OBS-UC-011`; `OBS-ENT-002`, `OBS-ENT-003`, `OBS-ENT-007`
- **Depende de:** `OBS-DEP-001` a `OBS-DEP-005`, `OBS-DEP-007`
- **Plan:** `planes/PLAN-OBS-0001-catalogo-y-registro-observaciones.md`
- **Bloqueo:** Ninguno. Plan PLAN-OBS-0001 aprobado por el Ingeniero e implementándose en Fase 3.

## OBS-TASK-004 — Implementar Observaciones sanitarias y seguimientos

- **Épica:** `EPIC-010`
- **Tipo:** Implementación
- **Estado:** Lista
- **Prioridad:** Alta
- **Alcance:** `OBS-UC-007`, `OBS-UC-009`; `OBS-ENT-004` a `OBS-ENT-006`
- **Depende de:** `OBS-TASK-003`; `OBS-DEP-003`
- **Plan:** Pendiente
- **Bloqueo:** Ninguno. Debe respetar `OBS-TASK-003` y `OBS-DEP-003` al ordenar la planificación.

## OBS-TASK-005 — Generar y seguir Órdenes desde Observaciones

- **Épica:** `EPIC-010`
- **Tipo:** Implementación
- **Estado:** Lista
- **Prioridad:** Alta
- **Alcance:** `OBS-UC-012`, `OBS-UC-013`
- **Depende de:** `OBS-TASK-003`; capacidades aprobadas de `LAB` indicadas por `OBS-DEP-006`
- **Plan:** Pendiente
- **Bloqueo:** Ninguno. La dependencia funcional de `LAB` está resuelta por `LAB-Q-025` y `LAB-Q-030`; debe respetarse `OBS-TASK-003` al ordenar la planificación.
