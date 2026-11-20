---
type: module-readme
module: "CUL"
normative: false
---

# Contexto productivo

> Documento descriptivo. Las decisiones pertenecen al brief, las respuestas del Ingeniero y los archivos normativos del módulo.

## De qué se trata

Contexto productivo identifica qué se cultiva en cada Lote mediante Implantaciones históricas y organiza el trabajo por Campañas y Ciclos productivos. Una Campaña pertenece a una Empresa cliente, puede abarcar Chacras completas y Lotes específicos y puede reunir varios Cultivos sin mezclar sus Ciclos.

Los Perfiles de cultivo conservan una identidad estable y versiones inmutables con campos tipados y precedencia Lote, Empresa cliente y base global. Cada Empresa habilita por separado los Cultivos y Variedades globales que admite para usos nuevos. Los módulos de Labores, Observaciones y Cosechas conservan sus propios hechos; Reportes los proyecta por el contexto resuelto por CUL. En esta versión, LAB no captura campos dinámicos de Perfil de cultivo.

CUL también conserva el catálogo ordenado de Estados fenológicos por Empresa cliente y Cultivo. OBS conserva los períodos y el Historial fenológico, y consulta o valida en CUL el contexto que necesita.

## Qué se puede hacer

| Actor | Capacidad aprobada | Referencia |
|---|---|---|
| SuperAdministrador | Administrar catálogo global y Perfiles base | `CUL-UC-001`, `CUL-UC-002` |
| Administrador | Configurar Perfiles, Implantaciones, Campañas y Ciclos | `CUL-UC-002` a `CUL-UC-009` |
| Administrador | Habilitar o inhabilitar Cultivos y Variedades para su Empresa | `CUL-UC-012` |
| Administrador | Administrar Estados fenológicos por Cultivo de su Empresa | `CUL-UC-013` |
| Administrador y Capataz | Consultar contexto autorizado | `CUL-UC-010` |
| Módulos operativos | Resolver referencias y restricciones productivas; OBS consulta Implantaciones y valida Estados fenológicos y Cultivos habilitados | `CUL-UC-011` |

## Reglas principales

- La historia se conserva por Implantación, Campaña y versión de Perfil.
- Una sola versión de cada Perfil queda publicada para usos nuevos; las especializaciones y los Ciclos conservan la versión exacta que fijaron.
- Inhabilitar un Cultivo o una Variedad impide usos nuevos sin interrumpir Ciclos activos ni alterar la historia.
- Una Campaña nueva comienza sin hechos propios y no borra resultados anteriores.
- Las Campañas pueden ser multicultivo y simultáneas con Ciclos diferentes.
- La resolución de contexto no supone una única Campaña ACTIVA por Empresa: puede entregar cero, una o varias candidatas según Ciclo, Implantación, Lote, Chacra y demás contexto disponible.
- El orden de los Estados fenológicos organiza el catálogo sin imponer transiciones automáticas. Ningún Estado se elimina, haya sido utilizado o no: toda baja se realiza exclusivamente mediante inactivación y los Estados inactivos permanecen válidos para la historia de OBS (`CUL-BR-031`).
- El alcance activo solo se amplía de forma explícita y auditada.
- La Campaña conserva fechas de inicio, finalización tentativa y finalización real para comparar lo estimado con lo ocurrido durante el período integral.
- Las Cosechas conservan además sus propias fechas independientes en `COS`.

## Relación con otros módulos

- Empresas aporta identidad y vigencia.
- Territorio aporta Chacras, Lotes, estado y superficie.
- Labores, Observaciones y Cosechas guardan los hechos. CUL entrega a LAB las Campañas ACTIVAS compatibles y LAB resuelve cero, una o varias candidatas conforme a `LAB-BR-028`.
- CUL provee a OBS el catálogo de Estados fenológicos y las validaciones de contexto; OBS conserva los períodos y el Historial fenológico.
- Reportes reconstruye indicadores.
- Inventario conserva la propiedad definitiva del catálogo canónico de Unidades. Hasta que exista, CUL consume exclusivamente el catálogo transitorio compartido, cerrado, inmutable y versionado de `ADR-0015`, sin CRUD, tablas, catálogo propio ni fallback; INV deberá adoptar sus identificadores, códigos, símbolos y magnitudes.

## Estado

Las veintisiete preguntas fueron respondidas. La especificación original fue aprobada por el Ingeniero el 03/11/2026; las correcciones sobre habilitaciones, versionado de Perfiles y `CUL-UC-002` fueron aprobadas el 18/11/2026; `CUL-Q-026` y `CUL-Q-027` fueron reconciliadas con las decisiones de ADR, LAB y OBS correspondientes el 19/11/2026; y la aclaración `D-09` sobre inactivación exclusiva de Estados fenológicos fue incorporada el 20/11/2026. `CUL-CAMBIO-001` y el proveedor real de `INV` ya no bloquean `CUL-TASK-002`; continúan los bloqueos registrados en la tarea y el plan. `PLAN-CUL-0001` no se modifica en esta FASE 1. No se declara implementada ni se dan por ejecutadas pruebas de código.

## Archivos

| Archivo | Contenido |
|---|---|
| `contexto-productivo.brief.md` | Texto original del Ingeniero |
| `contexto-productivo.preguntas.md` | Preguntas, respuestas y propuestas |
| `contexto-productivo.requerimientos.md` | Reglas, capacidades y dependencias |
| `contexto-productivo.use-case.md` | Permisos, flujos y escenarios |
| `contexto-productivo.modelo-datos.md` | Entidades, relaciones y estados |
| `contexto-productivo.task.md` | Trabajo propuesto y bloqueos |
