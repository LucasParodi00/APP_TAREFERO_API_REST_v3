---
type: plan
id: PLAN-PER-0005
title: "Configurar y calcular remuneraciones"
module: "PER"
task: PER-TASK-007
status: Cancelado
mode: mayor
created: 2026-11-19
approved_by: null
---

# PLAN-PER-0005 — Configurar y calcular remuneraciones

> **Nota de cancelación (2026-11-24):** Plan cancelado por consolidación de su alcance (`PER-UC-011` / `PER-TASK-007` y `PER-UC-012` / `PER-TASK-009`) en el plan integral `PLAN-PER-0003`, aprobado por el Ingeniero para ejecución directa en bloque.

## 1. Objetivo y alcance

- **Tarea:** `PER-TASK-007`.
- **Implementa:** `PER-UC-011`, `PER-UC-012`.
- **Resultado observable:** la Empresa configura modalidades y tarifas vigentes; PER calcula y conserva Devengos brutos individuales a partir de hechos confirmados.
- **No incluye:** obligaciones, pagos, descuentos legales, recibos, ejecución de Labores o Cosechas.

## 2. Preparación

- [x] Los ítems propios de PER están `Aprobado`.
- [x] Dinero, moneda, fechas, transacción e idempotencia están publicados por `src/comun`.
- [ ] El orden con `PER-TASK-005` permite implementar el resolvedor de modalidad antes de Asistencia y calcular después de ella.
- [ ] `PER-Q-040` y la especificación aprobada de LAB coinciden sobre trabajo colectivo.
- [ ] LAB publica un contrato ejecutable de tipos, hechos, cantidades individuales y anulaciones confirmadas.
- [ ] COS publica un contrato ejecutable de cantidades productivas individuales confirmadas.
- [ ] ECO publica un contrato consumidor acordado para Devengos brutos.

**Bloqueos:**

1. `PER-Q-040` aprueba exclusivamente cantidades individuales y prohíbe repartos implícitos; LAB aprobó monto total distribuible, porcentajes y ajustes monetarios que exige conservar en PER. Son fuentes de igual autoridad con significados incompatibles.
2. COS y ECO están registrados arquitectónicamente, pero no poseen documentación ni contratos ejecutables en el repositorio actual.
3. El grafo de tareas hace depender Remuneraciones de Asistencia, mientras `PER-BR-019` hace depender Asistencia del resolvedor de modalidad.

**Recomendación funcional:** mantener la primera versión aprobada de PER (cantidades individuales confirmadas) y ajustar el contrato de integración de LAB para que entregue por Empleado tiempo/cantidad/porcentaje como hecho, sin trasladar a PER monto colectivo ni ajuste manual hasta una ampliación explícita posterior. Si se desea el modelo colectivo de LAB, debe ampliarse primero PER en fase 1.

## 3. Contexto actual

No se continúa la planificación técnica por los bloqueos de §2.

## 4. Decisiones

Pendientes del Ingeniero y de la reconciliación de especificaciones.

## 5. Tareas

No definidas mientras persistan los bloqueos de preparación.

## 6. Verificación y riesgos

- **Riesgo — autoridad contradictoria:** no se elegirá silenciosamente entre PER y LAB.
- **Riesgo — adaptadores ficticios:** producción debe fallar cerrada mientras LAB/COS/ECO no publiquen contratos; los dobles se limitan a pruebas.
- **Riesgo — dinero e historia:** cuando se retome, el cálculo y el Devengo deberán usar `Dinero`, fijar valores y confirmar idempotentemente dentro de una transacción.

## 7. Cambios de especificación

| ID | Cambio requerido | Motivo |
|---|---|---|
| PER-CAMBIO-001 | Dividir o reordenar configuración y cálculo respecto de Asistencia | Resolver el ciclo `PER-TASK-005` ↔ `PER-TASK-007`. |
| PER-CAMBIO-002 | Confirmar si prevalece el cálculo individual de `PER-Q-040` o se amplía PER con distribución/ajuste colectivo de LAB | Dos especificaciones aprobadas no coinciden. |
| PER-CAMBIO-003 | Acordar contratos mínimos LAB/COS/ECO y tratamiento de correcciones/anulaciones | No existen proveedores/consumidores ejecutables completos. |

**Aprobación del plan:** bloqueada hasta resolver `PER-CAMBIO-001` a `PER-CAMBIO-003` en las fases correspondientes.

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
