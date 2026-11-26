---
type: plan
id: PLAN-PER-0006
title: "Proveer contexto de Personal"
module: "PER"
task: PER-TASK-008
status: Cancelado
mode: mayor
created: 2026-11-19
approved_by: null
---

# PLAN-PER-0006 — Proveer contexto de Personal

> **Nota de cancelación (2026-11-24):** Plan cancelado por consolidación de su alcance (`PER-UC-013` / `PER-TASK-008`) en el plan integral `PLAN-PER-0003`, aprobado por el Ingeniero para ejecución directa en bloque.

## 1. Objetivo y alcance

- **Tarea:** `PER-TASK-008`.
- **Implementa:** `PER-UC-013`.
- **Resultado observable:** consumidores autorizados obtienen únicamente identidad laboral, estado, disponibilidad, composición de Cuadrilla o contexto de remuneración necesarios para un propósito conocido.
- **No incluye:** credenciales, binarios, datos de otros tenants, APIs CRUD de otros módulos ni duplicación de reglas consumidoras.

## 2. Preparación

- [x] `PER-UC-013`, `PER-REQ-014` y reglas referenciadas están `Aprobado`.
- [x] PER ya publica un verificador mínimo para ACC desde `PLAN-PER-0001`.
- [ ] `PER-TASK-004` a `PER-TASK-007` están completadas y sus modelos públicos mínimos son estables.
- [ ] LAB, COS y ECO poseen contratos consumidores/proveedores acordados.
- [ ] `PLAN-PER-0003`, `PLAN-PER-0004` y `PLAN-PER-0005` dejaron de estar bloqueados.

**Bloqueos:** el contexto no puede inventar modelos públicos de Cuadrilla, Asistencia o Remuneración antes de que sus módulos dueños internos y consumidores externos acuerden qué dato mínimo necesitan. La dependencia explícita de `PER-TASK-004` a `PER-TASK-007` no está satisfecha.

**Recomendación de desbloqueo:** completar primero los planes funcionales; luego diseñar puertos públicos separados por propósito (`ACC`, `LAB`, `COS`, `ECO`) en lugar de un DTO universal. Cada puerto debe minimizar datos, validar Empresa y fallar cerrado.

## 3. Contexto actual

No se continúa la planificación técnica por el bloqueo de §2.

## 4. Decisiones

Pendientes cuando estén disponibles los contratos consumidores. La recomendación preliminar es no exponer `PER-UC-013` como endpoint HTTP genérico: se implementará mediante puertos públicos de Aplicación y adaptadores en la composición del monolito.

## 5. Tareas

No definidas mientras persista el bloqueo de preparación.

## 6. Verificación y riesgos

- **Riesgo — contrato universal:** acumular datos “por si acaso” violaría minimización y acoplaría consumidores.
- **Riesgo — autorización:** cada propósito debe tener token/operación estable y pruebas de tenant cruzado; no se confía en un identificador aportado sin contexto.
- **Idempotencia:** no aplica a consultas; futuros comandos de integración usarán la capacidad común si el contrato los incorpora explícitamente.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno por ahora | — | Se requieren contratos, no una redefinición funcional conocida. |

**Aprobación del plan:** bloqueada hasta completar la preparación.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| — | | Bloqueada | Preparación incompleta. |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| No ejecutado en fase 2 | NOT RUN | — | Plan bloqueado. |

## 10. Cierre

- **Conformidad:** no evaluada.
- **Desviaciones:** ninguna aprobada.
- **Ítems que pasan a Implementado:** ninguno.
- **Tarea que pasa a Completada:** ninguna.
- **Revisor:** pendiente.
- **Estado final:** Bloqueado.
