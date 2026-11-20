---
type: data-model
module: "COS"
status: Propuesto
owner: "Analista"
---

# Cosechas — Modelo de datos

## 1. Diagrama

```mermaid
erDiagram
    HECHO_PRODUCTIVO ||--|{ VERSION_HECHO_PRODUCTIVO : versiona
    HECHO_PRODUCTIVO ||--o{ EVENTO_HECHO_PRODUCTIVO : audita
```

## 2. Entidades

### COS-ENT-001 — Hecho productivo individual

- **Estado:** Aprobado
- **Descripción:** identidad estable de una cantidad productiva atribuida a un Empleado y a una Cosecha o producción de origen.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `origenCosechaProduccionId` | Identificador de origen COS | Sí | Misma Empresa | `B-01` |
| `empleadoId` | Referencia `COS-DEP-002` | Sí | Un único Empleado de la Empresa | `B-01` |

### COS-ENT-002 — Versión de hecho productivo

- **Estado:** Aprobado
- **Descripción:** valores y estado de confirmación de una versión inmutable del hecho productivo individual.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `hechoProductivoId` | Referencia `COS-ENT-001` | Sí | Misma Empresa | `B-01` |
| `numero` | Entero | Sí | Positivo y secuencial | `B-01` |
| `cantidad` | Decimal exacto | Sí | Cantidad individual | `B-01` |
| `unidadId` | Referencia `COS-DEP-004` | Sí | Unidad canónica compatible | `COS-Q-002` |
| `unidadCodigo` | Código canónico | Sí | No admite texto libre | `COS-Q-002` |
| `unidadSimbolo` | Texto | Sí | Instantánea mínima | `COS-Q-002` |
| `unidadMagnitud` | Texto tipado | Sí | Instantánea mínima compatible | `COS-Q-002` |
| `estadoConfirmacion` | Enumeración | Sí | NO_CONFIRMADO, CONFIRMADO o ANULADO | `B-01` |

### COS-ENT-003 — Evento de hecho productivo

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Descripción:** auditoría de una corrección o anulación de un hecho productivo.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `hechoProductivoId` | Referencia `COS-ENT-001` | Sí | Misma Empresa | `B-01` |
| `versionAfectadaId` | Referencia `COS-ENT-002` | Sí | Versión corregida o anulada | `B-01` |
| `versionSustitutaId` | Referencia `COS-ENT-002` | No | Solo para corrección confirmada | `B-01` |
| `tipo` | Enumeración | Sí | CORRECCION o ANULACION | `B-01` |
| `actorCuentaId` | Referencia `COS-DEP-003` | Sí | Actor autorizado pendiente de `COS-Q-001` | `B-01` |
| `fecha` | FechaHora | Sí | Inmutable | `B-01` |
| `motivo` | Texto | Sí | No vacío | `B-01` |

## 3. Datos de otros módulos

| Dato | Módulo dueño | Cómo se usa | Dependencia |
|---|---|---|---|
| Empresa | EMP | Pertenencia y aislamiento | `COS-DEP-001` |
| Empleado | PER | Atribución individual por identificador | `COS-DEP-002` |
| Cuenta, rol y permiso | ACC | Autorizar y auditar actor | `COS-DEP-003` |
| Unidad canónica | INV | Validar identidad y compatibilidad y conservar instantánea mínima | `COS-DEP-004` |

## 4. Índices y restricciones necesarias

| Necesidad | Motivo | Migración |
|---|---|---|
| Versiones únicas y secuenciales por hecho productivo | `COS-BR-004` | Pendiente de planificación |
| Una sola versión confirmada vigente por hecho | `COS-BR-004`, `COS-BR-005` | Pendiente de planificación |
| Búsqueda por Empresa, Empleado, origen y estado de confirmación | `COS-UC-003` | Pendiente de planificación |

