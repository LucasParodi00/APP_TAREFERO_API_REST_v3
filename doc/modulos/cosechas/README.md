---
type: module-readme
module: "COS"
normative: false
---

# Cosechas

> **Documento descriptivo.** Resume la especificación para lectura humana. No es fuente para decisiones: ante cualquier diferencia mandan `requerimientos`, `use-case` y `modelo-datos`.

## De qué se trata

Este corte mínimo de Cosechas registra cantidades productivas atribuidas individualmente a cada Empleado y las proporciona a Personal para el cálculo POR_PRODUCCION. Cada hecho conserva Empresa, origen productivo, Empleado, cantidad, unidad canónica, versión y estado de confirmación.

Las correcciones y anulaciones no sobrescriben la historia y conservan actor, fecha y motivo. COS solo entrega a PER hechos confirmados y no participa en tarifas, importes ni Devengos.

## Qué se puede hacer

| Quién | Qué | Detalle |
|---|---|---|
| Actor por confirmar | Registrar y confirmar una cantidad productiva individual | `COS-UC-001` |
| Actor por confirmar | Corregir o anular con trazabilidad | `COS-UC-002` |
| PER | Obtener hechos productivos confirmados | `COS-UC-003` |

## Reglas principales

- Cada hecho pertenece a una Empresa y a un Empleado de esa Empresa (`COS-BR-001`, `COS-BR-002`).
- COS valida una unidad canónica compatible y no acepta texto libre (`COS-BR-003`).
- Correcciones y anulaciones conservan todas las versiones y su auditoría (`COS-BR-004`).
- Solo los hechos confirmados no anulados se proporcionan como calculables (`COS-BR-005`).

## Relación con otros módulos

- **Empresas:** pertenencia del hecho (`COS-DEP-001`).
- **Personal:** Empleado y consumo de cantidades individuales confirmadas (`COS-DEP-002`).
- **Identidad y acceso:** contexto del actor, pendiente de resolver `COS-Q-001` (`COS-DEP-003`).
- **Inventario:** identidad canónica de la unidad (`COS-DEP-004`).

## Qué no hace

- No especifica la gestión integral de Cosechas, pesajes, entregas, calidad o existencias.
- No configura tarifas ni calcula Devengos.
- No conserva ni distribuye importes monetarios.

## Estado

El proveedor funcional a PER está aprobado. Queda abierta `COS-Q-001`, que bloquea únicamente los actores y permisos de registrar, confirmar, corregir y anular; por ese motivo la tarea de implementación aún no está Lista.

## Archivos

| Archivo | Contenido |
|---|---|
| `cosechas.brief.md` | Intención textual del Ingeniero |
| `cosechas.preguntas.md` | Preguntas y respuestas |
| `cosechas.requerimientos.md` | Reglas, requerimientos y dependencias |
| `cosechas.use-case.md` | Casos de uso y permisos |
| `cosechas.modelo-datos.md` | Entidades y relaciones |
| `cosechas.task.md` | Tareas del módulo |

