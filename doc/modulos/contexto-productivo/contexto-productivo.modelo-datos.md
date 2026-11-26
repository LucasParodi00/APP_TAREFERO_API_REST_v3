---
type: data-model
module: "CUL"
status: Aprobado
owner: "Analista"
---

# Contexto productivo — Modelo de datos

## 1. Diagrama

```mermaid
erDiagram
    CULTIVO ||--o{ VARIEDAD : contiene
    CULTIVO ||--o{ PERFIL_CULTIVO : configura
    PERFIL_CULTIVO ||--o{ VERSION_PERFIL_CULTIVO : versiona
    VERSION_PERFIL_CULTIVO ||--o{ CAMPO_PERFIL : define
    CULTIVO ||--o{ IMPLANTACION : identifica
    VARIEDAD o|--o{ IMPLANTACION : especializa
    CULTIVO ||--o{ HABILITACION_CULTIVO_EMPRESA : habilita
    VARIEDAD ||--o{ HABILITACION_VARIEDAD_EMPRESA : habilita
    CULTIVO ||--o{ ESTADO_FENOLOGICO : organiza
    CAMPANIA ||--o{ ALCANCE_CAMPANIA : incluye
    CAMPANIA ||--o{ CICLO_PRODUCTIVO : agrupa
    IMPLANTACION ||--o{ CICLO_PRODUCTIVO : participa
    VERSION_PERFIL_CULTIVO ||--o{ CICLO_PRODUCTIVO : aplica
```

## 2. Entidades

### CUL-ENT-001 — Cultivo
- **Estado:** Implementado
- **Descripción:** identidad global de aquello que se produce.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `codigo` | Texto | Sí | 1 a 50, mayúsculas, estable y único; `CUL-BR-001` | IA, `CUL-Q-022` |
| `nombre` | Texto | Sí | 1 a 150, elimina espacios exteriores, único normalizado; `CUL-BR-001` | IA, `CUL-Q-022` |
| `descripcion` | Texto | No | Máximo 1000, elimina espacios exteriores | IA, `CUL-Q-022` |
| `estado` | Enumeración | Sí | `ACTIVO`, `INACTIVO`; `CUL-BR-022` | `CUL-Q-015`, `CUL-Q-022` |

**Relaciones:** tiene muchas `CUL-ENT-002`, `CUL-ENT-003` y `CUL-ENT-005`.

### CUL-ENT-002 — Variedad
- **Estado:** Implementado
- **Descripción:** variante identificada de un Cultivo.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `cultivoId` | Referencia `CUL-ENT-001` | Sí | `CUL-BR-002` | `CUL-Q-001` |
| `codigo` | Texto | Sí | 1 a 50, mayúsculas y único por Cultivo | IA, `CUL-Q-022` |
| `nombre` | Texto | Sí | 1 a 150, único normalizado por Cultivo | IA, `CUL-Q-022` |
| `descripcion` | Texto | No | Máximo 1000, elimina espacios exteriores | IA, `CUL-Q-022` |
| `estado` | Enumeración | Sí | `ACTIVA`, `INACTIVA`; `CUL-BR-022` | `CUL-Q-015`, `CUL-Q-022` |

### CUL-ENT-003 — Perfil de cultivo
- **Estado:** Implementado
- **Descripción:** identidad estable de una configuración aplicable a un Cultivo y alcance.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `cultivoId` | Referencia `CUL-ENT-001` | Sí | Cultivo activo o histórico | `B-05`, `CUL-Q-006` |
| `alcance` | Enumeración | Sí | `BASE`, `EMPRESA`, `LOTE` | `CUL-Q-006` |
| `empresaId` | Referencia externa | Cond. | Requerida para EMPRESA o LOTE; `CUL-DEP-001` | `CUL-Q-006` |
| `loteId` | Referencia externa | Cond. | Requerida para LOTE; `CUL-DEP-002` | `CUL-Q-006` |
| `nombre` | Texto | Sí | 1 a 150, elimina espacios exteriores | IA, `CUL-Q-022` |
| `descripcion` | Texto | No | Máximo 1000 | IA, `CUL-Q-022` |

El Perfil conserva su identidad entre versiones. Sus versiones pertenecen a `CUL-ENT-011` y la resolución de precedencia sigue `CUL-BR-004`.

### CUL-ENT-004 — Campo de Perfil
- **Estado:** Implementado
- **Descripción:** definición tipada de un dato solicitado por el Perfil.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `versionPerfilId` | Referencia `CUL-ENT-011` | Sí | Versión dueña | `CUL-Q-019`, `CUL-Q-024` |
| `codigo` | Texto | Sí | 1 a 100, mayúsculas, único en la versión y estable entre versiones de la línea | `CUL-Q-019`; límite IA |
| `nombre` | Texto | Sí | 1 a 150 | `CUL-Q-019`; límite IA |
| `descripcion` | Texto | No | Máximo 1000 | `CUL-Q-019`; límite IA |
| `destino` | Enumeración | Sí | `IMPLANTACION`, `CICLO`, `OBSERVACION`, `COSECHA`; Labor no está admitida en esta versión | `CUL-Q-008`, `CUL-Q-019`, `LAB-Q-031` |
| `tipo` | Enumeración | Sí | `TEXTO`, `ENTERO`, `DECIMAL`, `BOOLEANO`, `FECHA`, `SELECCION` | `CUL-Q-019` |
| `obligatorio` | Booleano | Sí | No desactiva base obligatorio; `CUL-BR-004` | `CUL-Q-006` |
| `unidadId` | Referencia externa | Cond. | Requerida para `DECIMAL`, ausente para otros tipos; identidad estable resuelta transitoriamente por `ADR-0015` y adoptada posteriormente por `INV`; `CUL-DEP-008`, `CUL-BR-025` | `CUL-Q-019`, `CUL-Q-026`, `ADR-0015` |
| `validaciones` | Configuración tipada | No | Longitud, rango o valores; sin código ejecutable | `CUL-Q-019` |

CUL no conserva una entidad ni un catálogo local de Unidades. La referencia apunta a la identidad canónica provista por la fuente vigente de `CUL-DEP-008`, sin fallback. LAB no captura campos dinámicos de Perfil en esta versión.

### CUL-ENT-005 — Implantación
- **Estado:** Implementado
- **Descripción:** establecimiento histórico de un Cultivo en un Lote o sector.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `empresaId` | Referencia externa | Sí | `CUL-DEP-001` | `CUL-Q-016` |
| `loteId` | Referencia externa | Sí | Lote ACTIVO; `CUL-DEP-002`, `CUL-BR-008` | `B-01`, `CUL-Q-016` |
| `cultivoId` | Referencia `CUL-ENT-001` | Sí | `CUL-BR-003`, `CUL-BR-008` | `B-01` |
| `variedadId` | Referencia `CUL-ENT-002` | No | Compatible; `CUL-BR-002` | `CUL-Q-016` |
| `fechaInicio` | Fecha civil | Sí | `CUL-BR-008` | `CUL-Q-016` |
| `fechaFinalizacion` | Fecha civil | No | No anterior al inicio; `CUL-BR-010` | `CUL-Q-016` |
| `superficie` | Decimal (hectáreas) | Sí | Positiva, precisión a definir al planificar; `CUL-BR-009` | `CUL-Q-016` |
| `sector` | Texto | No | Máximo 150, identifica superficie diferenciable | `CUL-Q-016`; límite IA |
| `estado` | Enumeración | Sí | `ACTIVA`, `FINALIZADA` | IA, `CUL-Q-022` |

**Estados**

| Desde | Hacia | Por | Regla |
|---|---|---|---|
| No existe | `ACTIVA` | `CUL-UC-003` | `CUL-BR-008`, `CUL-BR-009` |
| `ACTIVA` | `FINALIZADA` | `CUL-UC-004` | `CUL-BR-010` |

### CUL-ENT-006 — Campaña
- **Estado:** Implementado
- **Descripción:** período de gestión productiva de una Empresa cliente.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `empresaId` | Referencia externa | Sí | `CUL-DEP-001`, `CUL-BR-011` | `CUL-Q-002` |
| `nombre` | Texto | Sí | 1 a 150, no único; `CUL-BR-020` | `CUL-Q-017` |
| `descripcion` | Texto | No | Máximo 1000; `CUL-BR-020` | `CUL-Q-017` |
| `fechaInicio` | Fecha civil | Sí | `CUL-BR-020` | `CUL-Q-017` |
| `fechaFinalizacionTentativa` | Fecha civil | Sí | Posterior o igual al inicio; queda fijada al activar; `CUL-BR-020` | `B-10`, `B-11`, `CUL-Q-021` |
| `fechaFinalizacion` | Fecha civil | No | Fecha real requerida al cerrar; `CUL-BR-017` | `B-10`, `B-11`, `CUL-Q-020`, `CUL-Q-021` |
| `estado` | Enumeración | Sí | `BORRADOR`, `ACTIVA`, `CERRADA` | `CUL-Q-005` |

Las fechas de Campaña describen su período integral desde la preparación del suelo hasta la finalización declarada. Las Cosechas conservan además fechas propias e independientes mediante `CUL-DEP-006`.

**Estados**

| Desde | Hacia | Por | Regla |
|---|---|---|---|
| No existe | `BORRADOR` | `CUL-UC-005` | `CUL-BR-020` |
| `BORRADOR` | `ACTIVA` | `CUL-UC-006` | `CUL-BR-014` |
| `ACTIVA` | `CERRADA` | `CUL-UC-009` | `CUL-BR-017` |
| `CERRADA` | `ACTIVA` | `CUL-UC-009` | `CUL-BR-014`, `CUL-BR-018` |

### CUL-ENT-007 — Alcance de Campaña
- **Estado:** Implementado
- **Descripción:** membresía histórica de Chacras y Lotes en una Campaña.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `campaniaId` | Referencia `CUL-ENT-006` | Sí | `CUL-BR-011` | `CUL-Q-002` |
| `chacraId` | Referencia externa | No | Fuente de inclusión; `CUL-DEP-002` | `CUL-Q-002` |
| `loteId` | Referencia externa | Sí | Lote incluido de forma explícita o por Chacra | `CUL-Q-002`, `CUL-Q-014` |
| `origen` | Enumeración | Sí | `CHACRA`, `LOTE_EXPLICITO`, `AMPLIACION` | `CUL-Q-002`, `CUL-Q-014` |
| `incorporadoEn` | FechaHora | Sí | UTC | `CUL-Q-014` |
| `incorporadoPor` | Referencia de actor | Sí | Auditoría | `CUL-Q-014` |

No se elimina de una Campaña ACTIVA: `CUL-BR-013`.

### CUL-ENT-008 — Ciclo productivo
- **Estado:** Implementado
- **Descripción:** participación productiva de una Implantación dentro de una Campaña.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `campaniaId` | Referencia `CUL-ENT-006` | Sí | `CUL-BR-015` | `CUL-Q-002` |
| `implantacionId` | Referencia `CUL-ENT-005` | Sí | Única por Campaña; `CUL-BR-015` | `CUL-Q-001`, `CUL-Q-011` |
| `versionPerfilId` | Referencia `CUL-ENT-011` | Sí | Versión PUBLICADA exacta y bloqueada; `CUL-BR-007` | `CUL-Q-013`, `CUL-Q-024` |
| `estado` | Enumeración | Sí | `BORRADOR`, `ACTIVO`, `FINALIZADO` | IA, `CUL-Q-022` |

**Estados**

| Desde | Hacia | Por | Regla |
|---|---|---|---|
| No existe | `BORRADOR` | `CUL-UC-005` | `CUL-BR-007` |
| `BORRADOR` | `ACTIVO` | `CUL-UC-006`, `CUL-UC-007` | `CUL-BR-021` |
| `ACTIVO` | `FINALIZADO` | `CUL-UC-008` | `CUL-BR-021` |

### CUL-ENT-009 — Habilitación de Cultivo por Empresa
- **Estado:** Implementado
- **Descripción:** disponibilidad de un Cultivo global para usos nuevos de una Empresa cliente.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `empresaId` | Referencia externa | Sí | `CUL-DEP-001` | `CUL-Q-023` |
| `cultivoId` | Referencia `CUL-ENT-001` | Sí | Única por Empresa y Cultivo; `CUL-BR-003` | `CUL-Q-023` |
| `estado` | Enumeración | Sí | `HABILITADA`, `INHABILITADA`; `CUL-BR-024` | `CUL-Q-023` |

### CUL-ENT-010 — Habilitación de Variedad por Empresa
- **Estado:** Implementado
- **Descripción:** disponibilidad de una Variedad global para Implantaciones nuevas de una Empresa cliente.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `empresaId` | Referencia externa | Sí | `CUL-DEP-001` | `CUL-Q-023` |
| `variedadId` | Referencia `CUL-ENT-002` | Sí | Única por Empresa y Variedad; requiere su Cultivo habilitado; `CUL-BR-023` | `CUL-Q-023` |
| `estado` | Enumeración | Sí | `HABILITADA`, `INHABILITADA`; `CUL-BR-024` | `CUL-Q-023` |

### CUL-ENT-011 — Versión de Perfil de cultivo
- **Estado:** Implementado
- **Descripción:** contenido inmutable o en preparación de un Perfil de cultivo.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `perfilId` | Referencia `CUL-ENT-003` | Sí | Identidad estable dueña | `CUL-Q-024` |
| `numero` | Entero | Sí | Positivo, correlativo y único por Perfil | `CUL-Q-022`, `CUL-Q-024` |
| `versionPadreId` | Referencia `CUL-ENT-011` | Cond. | Requerida para una especialización; versión exacta del Perfil padre; `CUL-BR-004` | `CUL-Q-024` |
| `estado` | Enumeración | Sí | `BORRADOR`, `PUBLICADA`, `INACTIVA`; `CUL-BR-006` | `CUL-Q-022`, `CUL-Q-024` |

Una versión PUBLICADA es inmutable y puede ser referenciada por muchos Ciclos. Publicar su sucesora deja la anterior INACTIVA para usos nuevos y no modifica las referencias existentes.

**Estados**

| Desde | Hacia | Por | Regla |
|---|---|---|---|
| No existe | `BORRADOR` | `CUL-UC-002` | `CUL-BR-006` |
| `BORRADOR` | `PUBLICADA` | `CUL-UC-002` | `CUL-BR-004` a `CUL-BR-006`, `CUL-BR-025` |
| `PUBLICADA` | `INACTIVA` | `CUL-UC-002` | `CUL-BR-006`, `CUL-BR-022` |

### CUL-ENT-012 — Estado fenológico
- **Estado:** Implementado
- **Descripción:** etapa ordenada y configurable por una Empresa cliente para un Cultivo.
- **Identidad:** Identificador según convenciones.md §2.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Convenciones §2 | Convenciones |
| `empresaId` | Referencia externa | Sí | `CUL-DEP-001`, `CUL-BR-027` | `OBS-Q-001`, `CUL-Q-027` |
| `cultivoId` | Referencia `CUL-ENT-001` | Sí | `CUL-BR-003`, `CUL-BR-027` | `OBS-Q-001`, `CUL-Q-027` |
| `codigo` | Texto | Sí | Estable después de la creación; `CUL-BR-028` | `CUL-Q-027` |
| `nombre` | Texto | Sí | Dato administrable | `CUL-Q-027` |
| `descripcion` | Texto | No | Dato administrable | `CUL-Q-027` |
| `orden` | Entero | Sí | Positivo y único por Empresa y Cultivo; `CUL-BR-029` | glosario.md, `CUL-Q-027` |
| `estado` | Enumeración | Sí | `ACTIVO`, `INACTIVO`; `CUL-BR-030`, `CUL-BR-031` | `OBS-Q-019`, `CUL-Q-027` |

**Estados**

| Desde | Hacia | Por | Regla |
|---|---|---|---|
| No existe | `ACTIVO` | `CUL-UC-013` | `CUL-BR-027` a `CUL-BR-030` |
| `ACTIVO` | `INACTIVO` | `CUL-UC-013` | `CUL-BR-030`, `CUL-BR-031` |

No existe transición de eliminación: todo Estado fenológico, utilizado o no, permanece identificado y su única baja posible es el paso a `INACTIVO`, conforme a `CUL-BR-031`.

## 3. Datos de otros módulos

| Dato | Módulo dueño | Cómo se usa | Dependencia |
|---|---|---|---|
| Empresa cliente | EMP | Pertenencia y vigencia | `CUL-DEP-001` |
| Chacra, Lote y superficie | TER | Alcance e Implantaciones | `CUL-DEP-002` |
| Actor y permisos | ACC | Autorización | `CUL-DEP-003` |
| Labores | LAB | Hechos referenciados | `CUL-DEP-004` |
| Observaciones | OBS | Hechos referenciados | `CUL-DEP-005` |
| Cosechas y sus fechas | COS | Producción referenciada | `CUL-DEP-006` |
| Indicadores | REP | Proyecciones por contexto | `CUL-DEP-007` |
| Unidades | INV | Propiedad definitiva; transitoriamente `ADR-0015` provee identidad, código, símbolo, magnitud y estado para campos Decimales | `CUL-DEP-008` |

## 4. Índices y restricciones necesarias

| Necesidad | Motivo | Migración |
|---|---|---|
| Código y nombre normalizados únicos de Cultivo | `CUL-BR-001` | Pendiente de planificación |
| Código y nombre de Variedad únicos por Cultivo | `CUL-BR-002` | Pendiente de planificación |
| Número de versión único y correlativo por Perfil | `CUL-BR-006` | Pendiente de planificación |
| Como máximo una versión PUBLICADA por Perfil | `CUL-BR-006` | Pendiente de planificación |
| Habilitación única por Empresa y Cultivo | `CUL-BR-003` | Pendiente de planificación |
| Habilitación única por Empresa y Variedad | `CUL-BR-023` | Pendiente de planificación |
| Ciclo único por Campaña e Implantación | `CUL-BR-015` | Pendiente de planificación |
| Lote único dentro del alcance de Campaña | `CUL-BR-011` | Pendiente de planificación |
| Consulta de Implantaciones activas por Lote | `CUL-BR-009`, `CUL-REQ-012` | Pendiente de planificación |
| Consulta de Campañas por Empresa, estado y fechas | `CUL-UC-010` | Pendiente de planificación |
| Resolución de Campañas ACTIVAS compatibles por Ciclo, Implantación, Lote y Chacra | `CUL-BR-026`, `CUL-UC-011` | Pendiente de planificación |
| Orden único de Estado fenológico por Empresa y Cultivo | `CUL-BR-029` | Pendiente de planificación |
| Consulta y validación de Estados fenológicos por Empresa, Cultivo y estado | `CUL-UC-011`, `CUL-UC-013` | Pendiente de planificación |

## 5. Aprobación

Los atributos y estados propuestos con origen IA fueron aprobados mediante `CUL-Q-022`; el catálogo de Estados fenológicos fue aprobado mediante `CUL-Q-027`.
