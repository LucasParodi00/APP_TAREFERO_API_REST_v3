---
type: adr
id: ADR-PER-0002
title: "Agregados de Cuadrillas y Asistencia"
status: Aceptado
scope: ["PER"]
date: 2026-11-19
supersedes: null
---

# ADR-PER-0002 — Agregados de Cuadrillas y Asistencia

## Contexto

`PER-TASK-004` y `PER-TASK-005` incorporan historias de responsabilidad, membresía, liderazgo y correcciones de asistencia. Las fronteras deben proteger `PER-BR-009` a `PER-BR-020`, evitar escrituras parciales y permitir consultas históricas sin convertir todo Personal en un único agregado.

## Alternativas

### A — Cuadrilla y Asistencia como raíces independientes con historias hijas

- `Cuadrilla` gobierna su estado y las transiciones de `PER-ENT-010` a `PER-ENT-012`.
- `Asistencia` gobierna `PER-ENT-014` y `PER-ENT-015` para un Empleado y fecha.
- Las referencias a `Empleado` se validan por identificador, Empresa y estado mediante repositorios o puertos de Aplicación.
- **A favor:** concentra cada invariante temporal en una raíz acotada y permite versionar/concurrir por recurso.
- **En contra:** las consultas históricas necesitan proyecciones separadas y las restricciones concurrentes requieren apoyo de PostgreSQL.

### B — Empleado como raíz de Cuadrillas y Asistencias

- **A favor:** todas las relaciones laborales se alcanzan desde una raíz conceptual.
- **En contra:** el historial crece sin límite, varias Cuadrillas comparten Empleados y una asistencia diaria no pertenece a una sola colección estable.

### C — Cada período como raíz sin coordinador de Cuadrilla o Asistencia

- **A favor:** escrituras pequeñas.
- **En contra:** permite responsabilidades, liderazgos, membresías o versiones concurrentes incompatibles si la coordinación queda solo en casos de uso.

## Recomendación

Elegir **A**. Mantiene raíces pequeñas, expresa las invariantes aprobadas y combina concurrencia optimista con restricciones transaccionales de persistencia.

## Decisión

- **Elegida:** A — Cuadrilla y Asistencia como raíces independientes con historias hijas.
- **Decidió:** Ingeniero, 2026-11-19.

## Consecuencias si se acepta A

- Los repositorios de escritura reciben y devuelven raíces de Dominio, no entidades TypeORM.
- Las proyecciones de composición, historia y asistencia propia se implementan como consultas de Aplicación separadas.
- El código de Cuadrilla, la asistencia diaria, la responsabilidad vigente y la versión secuencial se protegen con restricciones e integración concurrente real.
- Ninguna raíz importa ACC, HTTP, NestJS o TypeORM.
