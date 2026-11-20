---
type: plan
id: PLAN-PER-0003
title: "Registrar y corregir asistencia"
module: "PER"
task: PER-TASK-005
status: Bloqueado
mode: estandar
created: 2026-11-19
approved_by: null
---

# PLAN-PER-0003 — Registrar y corregir asistencia

## 1. Objetivo y alcance

- **Tarea:** `PER-TASK-005`.
- **Implementa:** `PER-UC-008`, `PER-UC-009`.
- **Resultado observable:** un Capataz registra y confirma una Asistencia diaria única; un Administrador corrige una confirmada conservando versiones.
- **No incluye:** configurar remuneraciones, calcular Devengos, registrar horas por Labor ni información propia del Empleado.

## 2. Preparación

- [x] Los casos de uso, reglas y entidades del alcance están `Aprobado`.
- [x] `PER-Q-012` a `PER-Q-015`, `PER-Q-024`, `PER-Q-028` a `PER-Q-034` están respondidas.
- [x] Empleados, restricciones e indisponibilidades existen en el código actual; `PLAN-PER-0001` no se modifica.
- [x] `UNIDAD_TRANSACCIONAL`, `EJECUTOR_IDEMPOTENTE` y `HuellaSolicitud` están publicados por `src/comun` y deben reutilizarse.
- [ ] Existe un proveedor ejecutable de la modalidad aplicable para evaluar `PER-BR-019`.
- [ ] La dependencia entre `PER-TASK-005` y `PER-TASK-007` permite implementar primero la configuración de remuneración sin violar el orden de tareas.

**Bloqueos:** `PER-BR-019` exige conocer si el Empleado usa POR_HORA, pero esa configuración pertenece a `PER-TASK-007`, que actualmente depende de `PER-TASK-005`. La dependencia forma un ciclo técnico y funcional.

**Recomendación de desbloqueo:** en fase 1 dividir el alcance actual de `PER-TASK-007` en (a) configurar y resolver modalidad/tarifa, anterior a `PER-TASK-005`, y (b) calcular Devengos, posterior a `PER-TASK-005`; conservar `PER-UC-011` en la primera y `PER-UC-012` en la segunda. No implementar un adaptador permisivo ni asumir una modalidad por defecto.

## 3. Contexto actual

No se continúa la planificación técnica por el bloqueo de §2, conforme a `doc/proceso/02-planificar.md`.

## 4. Decisiones

Pendientes después de resolver el orden de tareas. La frontera recomendada es `Asistencia` como raíz con Versiones e Intervalos hijos, sujeta a `ADR-PER-0002`.

## 5. Tareas

No definidas mientras persista el bloqueo de preparación.

## 6. Verificación y riesgos

- **Riesgo principal:** confirmar una Asistencia POR_HORA sin intervalos porque no se pudo resolver la modalidad; queda prohibido degradar `PER-BR-019`.
- **Idempotencia futura:** cada iniciar, modificar, confirmar y corregir debe usar el ejecutor común dentro de la unidad transaccional y conservar replay de cuerpo/ETag.

## 7. Cambios de especificación

| ID | Cambio requerido | Motivo |
|---|---|---|
| PER-CAMBIO-001 | Reordenar o dividir las tareas de remuneración para publicar el resolvedor de modalidad antes de ejecutar asistencia | El grafo actual `PER-TASK-005` ↔ `PER-TASK-007` no permite satisfacer `PER-BR-019` sin implementar alcance ajeno. |

**Aprobación del plan:** bloqueada hasta resolver `PER-CAMBIO-001` en fase 1.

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
