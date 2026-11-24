---
type: tasks
module: "CUL"
---

# Contexto productivo — Tareas

## CUL-TASK-001 — Especificar el módulo Contexto productivo

- **Épica:** `EPIC-004`
- **Tipo:** Especificación
- **Estado:** Completada
- **Prioridad:** Alta
- **Alcance:** Todo el brief; `CUL-UC-001` a `CUL-UC-013`
- **Depende de:** Ninguna
- **Plan:** No aplica
- **Bloqueo:** Ninguno. Especificación aprobada por el Ingeniero el 03/11/2026.

## CUL-TASK-002 — Administrar catálogos y Perfiles productivos

- **Épica:** `EPIC-004`
- **Tipo:** Implementación
- **Estado:** En verificación
- **Prioridad:** Alta
- **Alcance:** `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012`, `CUL-UC-013`; `CUL-ENT-001` a `CUL-ENT-004`, `CUL-ENT-009` a `CUL-ENT-012`
- **Depende de:** `CUL-TASK-001`; contratos de `CUL-DEP-001` y `CUL-DEP-002`; `ADR-0015` como fuente transitoria compartida de `CUL-DEP-008` hasta que `INV` adopte sus identidades
- **Plan:** `planes/PLAN-CUL-0001-administrar-catalogos-perfiles-habilitaciones.md`
- **Bloqueo:** Ninguno. `PLAN-CUL-0001` fue aprobado por el Ingeniero el 2026-11-20 después de verificar Arquitectura §6.2/`ADR-0015`, la emisión de permisos CUL por ACC, la semántica obligatoria de `ResolvedorLotePublico` en TER y la reconciliación funcional de D-09. Lista para ejecución completa en fase 3.

## CUL-TASK-003 — Administrar Implantaciones

- **Épica:** `EPIC-004`
- **Tipo:** Implementación
- **Estado:** En verificación
- **Prioridad:** Alta
- **Alcance:** `CUL-UC-003`, `CUL-UC-004`
- **Depende de:** `CUL-TASK-001`, `CUL-TASK-002`; contrato de `CUL-DEP-002`
- **Plan:** `planes/PLAN-CUL-0002-implantaciones-campanas-ciclos-y-contexto.md`
- **Bloqueo:** Ninguno. Consolidada bajo el plan integral `PLAN-CUL-0002` implementado al 100% y en verificación.

## CUL-TASK-004 — Preparar y activar Campañas

- **Épica:** `EPIC-004`
- **Tipo:** Implementación
- **Estado:** En verificación
- **Prioridad:** Alta
- **Alcance:** `CUL-UC-005`, `CUL-UC-006`, `CUL-UC-007`
- **Depende de:** `CUL-TASK-001`, `CUL-TASK-002`, `CUL-TASK-003`
- **Plan:** `planes/PLAN-CUL-0002-implantaciones-campanas-ciclos-y-contexto.md`
- **Bloqueo:** Ninguno. Consolidada bajo el plan integral `PLAN-CUL-0002` implementado al 100% y en verificación.

## CUL-TASK-005 — Finalizar Ciclos y Campañas

- **Épica:** `EPIC-004`
- **Tipo:** Implementación
- **Estado:** En verificación
- **Prioridad:** Alta
- **Alcance:** `CUL-UC-008`, `CUL-UC-009`
- **Depende de:** `CUL-TASK-004`
- **Plan:** `planes/PLAN-CUL-0002-implantaciones-campanas-ciclos-y-contexto.md`
- **Bloqueo:** Ninguno. Consolidada bajo el plan integral `PLAN-CUL-0002` implementado al 100% y en verificación.

## CUL-TASK-006 — Consultar e integrar el contexto productivo

- **Épica:** `EPIC-004`
- **Tipo:** Implementación
- **Estado:** En verificación
- **Prioridad:** Alta
- **Alcance:** `CUL-UC-010`, `CUL-UC-011`
- **Depende de:** `CUL-TASK-002`, `CUL-TASK-003`, `CUL-TASK-004`; contratos de `CUL-DEP-002`, `CUL-DEP-004` a `CUL-DEP-007`
- **Plan:** `planes/PLAN-CUL-0002-implantaciones-campanas-ciclos-y-contexto.md`
- **Bloqueo:** Ninguno. Consolidada bajo el plan integral `PLAN-CUL-0002` implementado al 100% y en verificación.
