---
type: plan
id: PLAN-PER-0004
title: "Consultar información laboral propia"
module: "PER"
task: PER-TASK-006
status: Cancelado
mode: estandar
created: 2026-11-19
approved_by: null
---

# PLAN-PER-0004 — Consultar información laboral propia

> **Nota de cancelación (2026-11-24):** Plan cancelado por consolidación de su alcance (`PER-UC-010` / `PER-TASK-006`) en el plan integral `PLAN-PER-0003`, aprobado por el Ingeniero para ejecución directa en bloque.

## 1. Objetivo y alcance

- **Tarea:** `PER-TASK-006`.
- **Implementa:** `PER-UC-010`.
- **Resultado observable:** una Cuenta de Empresa vinculada consulta exclusivamente su ficha, Asistencias e Indisponibilidades permitidas en modo de solo lectura.
- **No incluye:** consulta de terceros, datos administrativos internos, evidencias privadas, configuración o cálculo de remuneraciones.

## 2. Preparación

- [x] `PER-UC-010`, sus reglas y modelos están `Aprobado`.
- [x] `PER-Q-020`, `PER-Q-025`, `PER-Q-034`, `PER-Q-035` y `PER-Q-038` están respondidas.
- [x] ACC y PER ya definen el vínculo opcional por `empleadoId` mediante `PER-DEP-003`.
- [ ] `PER-TASK-005` está completada y publica consultas de Asistencia tenant-scoped.
- [ ] `PLAN-PER-0003` dejó de estar bloqueado.

**Bloqueos:** dependencia explícita de `PER-TASK-005`; no se puede diseñar la proyección final ni el contrato HTTP de Asistencias propias sobre una entrega bloqueada.

**Recomendación de desbloqueo:** resolver primero `PER-CAMBIO-001`, completar la planificación de Asistencia y luego retomar este plan. La consulta deberá resolver `empleadoId` únicamente desde el contexto de ACC; nunca aceptarlo desde path o query para la vista propia.

## 3. Contexto actual

No se continúa la planificación técnica por el bloqueo de §2.

## 4. Decisiones

Pendientes después de disponer del contrato de consulta de Asistencia. No se prevé ADR nuevo: son proyecciones de solo lectura y minimización ya decidida por `PER-BR-021` y `PER-UC-010`.

## 5. Tareas

No definidas mientras persista el bloqueo de preparación.

## 6. Verificación y riesgos

- **Riesgo principal:** aceptar un `empleadoId` aportado por el cliente y exponer información ajena. La futura API debe derivar identidad de `ContextoSolicitud` y probar dos Empleados y dos Empresas.
- **Idempotencia:** no aplica a consultas GET; no se debe exigir `Idempotency-Key`.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | — | El bloqueo es de dependencia, no de significado funcional. |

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
