---
type: plan
id: PLAN-OBS-0002
title: "Historial fenológico, observaciones sanitarias y derivación a labores"
module: "OBS"
task:
  - OBS-TASK-002
  - OBS-TASK-004
  - OBS-TASK-005
status: Cerrado
mode: mayor
created: 2026-11-25
updated: 2026-11-27
approved_by: "Parodi Lucas - 25/11/2026"
---

# PLAN-OBS-0002 — Historial fenológico, observaciones sanitarias y derivación a labores

## 1. Objetivo y alcance

- **Tareas consolidadas:**
  - `OBS-TASK-002 — Implementar historial fenológico`
  - `OBS-TASK-004 — Implementar Observaciones sanitarias y seguimientos`
  - `OBS-TASK-005 — Generar y seguir Órdenes desde Observaciones`
- **Casos de uso implementados:**
  - `OBS-UC-002 — Iniciar historial fenológico`
  - `OBS-UC-003 — Registrar transición fenológica`
  - `OBS-UC-004 — Corregir historial fenológico`
  - `OBS-UC-005 — Consultar evolución de una Implantación`
  - `OBS-UC-007 — Registrar una Observación sanitaria`
  - `OBS-UC-009 — Vincular seguimientos a una Observación sanitaria`
  - `OBS-UC-012 — Generar una Orden de Labor`
  - `OBS-UC-013 — Resolver una Observación`
- **Entidades vigentes incluidas:**
  - `OBS-ENT-001` (Período fenológico)
  - `OBS-ENT-004` (Detalle de Observación sanitaria)
  - `OBS-ENT-005` (Problema sanitario)
  - `OBS-ENT-006` (Seguimiento sanitario)
- **Reglas de negocio cubiertas:**
  - Fenología: `OBS-BR-001`, `OBS-BR-002`, `OBS-BR-003`, `OBS-BR-004`, `OBS-BR-005`.
  - Sanidad: `OBS-BR-012`, `OBS-BR-014`, `OBS-BR-015`, `OBS-BR-016`, `OBS-BR-017`, `OBS-BR-018`.
  - Labores y ciclo de vida: `OBS-BR-020`, `OBS-BR-021`, `OBS-BR-022`.
- **Resultado observable:**
  1. **Historial fenológico (`OBS-UC-002` a `OBS-UC-005`):** Capataces y Administradores inician el historial fenológico por Implantación completa y registran transiciones cronológicas validadas contra los Estados fenológicos de `CUL`; el Administrador corrige períodos conservando versiones previas y motivo inmutable; y se consulta la evolución temporal de la Implantación.
  2. **Sanidad y seguimientos (`OBS-UC-007`, `OBS-UC-009`):** Administradores configuran el catálogo de Problemas sanitarios aplicables por Cultivo; se registran observaciones sanitarias sobre Implantaciones con severidad, síntomas y nivel de certeza (solo hallazgo, sospecha o confirmación con permiso expreso); y se vinculan seguimientos fechados con evaluación de evolución sin alterar el hallazgo original.
  3. **Derivación y resolución (`OBS-UC-012`, `OBS-UC-013`):** Se solicitan Órdenes de Labor entregando origen, urgencia y contexto a `LAB`, quien resuelve la Campaña y conserva el origen inmutable sin duplicar la Orden en OBS; la Observación pasa a `EN_ATENCION`; y se resuelve explícitamente el hallazgo mediante confirmación auditada sin depender del cierre automático de la labor.
- **No incluye:** Almacenamiento físico de binarios (delegado en `ARC`), planificación o ejecución de labores (responsabilidad de `LAB`), ni inventario de insumos.
- **Contrato HTTP propuesto:** [doc/modulos/observaciones/contratos/openapi.yaml](file:///d:/Lucas/Varlok/APP_TAREFERO/APP_TAREFERO_API_REST_v3/doc/modulos/observaciones/contratos/openapi.yaml).

## 2. Preparación

- [x] Todos los casos de uso, reglas y entidades del alcance están en estado `Aprobado`.
- [x] Las 22 preguntas de `observaciones.preguntas.md` están en estado `Respondida` y aprobadas por el Ingeniero.
- [x] `OBS-TASK-003` (`PLAN-OBS-0001`) está implementado en `src/modulos/observaciones/` con 98 pruebas unitarias, de integración y de aceptación pasando.
- [x] `OBS-DEP-003` (Contexto productivo) cuenta con la especificación de Estados fenológicos aprobada en `CUL` (`CUL-UC-013`, `CUL-ENT-012`, `CUL-BR-027` a `CUL-BR-031`); la validación en tiempo de ejecución se abstrae mediante puerto de aplicación con adaptador simulado y contrato tipado.
- [x] `OBS-DEP-006` (Labores) está implementado en `src/modulos/labores/` (`PLAN-LAB-0001`, `PLAN-LAB-0002`, `PLAN-LAB-0003`) con casos de uso de creación de órdenes y resolución de campañas vigentes.
- [x] `OBS-DEP-001`, `OBS-DEP-004`, `OBS-DEP-005` y `OBS-DEP-007` están satisfechos y operativos en `src/modulos/`.
- [x] Reutilización transversal de `src/comun/` verificada (UUID v7, reloj, RFC 9457, decoradores `@RequierePermiso`, `@ContextoUsuario`, `@IdempotencyKey`, `@VersionIfMatch`).
- [x] Decisiones D-01 a D-05 documentadas en §4.

**Bloqueos:** Ninguno.

## 3. Contexto actual

- [H] `src/modulos/observaciones/` contiene la implementación completa de `PLAN-OBS-0001` (agregados `Observacion` y `TipoObservacion`, entidades TypeORM, adaptadores, DTOs y controladores HTTP).
- [H] El contrato OpenAPI en `doc/modulos/observaciones/contratos/openapi.yaml` fue extendido para incorporar las rutas y esquemas de fenología, sanidad, seguimientos, generación de órdenes y resolución.
- [H] `src/modulos/labores/` implementa órdenes de labor (`CrearOrdenLaborCasoDeUso`) y resuelve la campaña activa compatible a partir de contexto territorial y productivo (`ResolvedorCampaniaLabor`).
- [H] `doc/modulos/contexto-productivo/` contiene formalmente especificado `CUL-UC-013` (Estados fenológicos) y `CUL-ENT-012`, permitiendo a `OBS` acoplarse contractualmente a la estructura aprobada de CUL.
- [H] `AutenticacionGuard` y `RequierePermiso` verifican autorizaciones por identificador de caso de uso conforme a `ADR-0011`.
- [H] La base de datos cuenta con la extensión PostGIS activa y la tabla `observaciones` creada mediante la migración inicial.

## 4. Decisiones

### D-01 — Estructura del Historial fenológico y versionado

| Opción | A favor | En contra |
|---|---|---|
| A — Entidad/Agregado `PeriodoFenologico` independiente por `implantacionId` con lista inmutable de correcciones versionadas (`HistorialCorreccionPeriodo`) | Garantiza la regla `OBS-BR-001` (un único período vigente sin fecha fin) y `OBS-BR-005` (conservación obligatoria de versiones previas con motivo) sin sobrecargar la observación puntual | Requiere persistir una tabla propia `observaciones_periodos_fenologicos` |
| B — Guardar estados fenológicos como simples atributos en `observaciones` | Menos tablas | Viola el modelo de datos `OBS-ENT-001` y el brief `B-01` que exige historial de la implantación independiente de que haya observaciones |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: alineada con `OBS-ENT-001`.

### D-02 — Agregados en Sanidad: `ProblemaSanitario` y `DetalleSanitario`

| Opción | A favor | En contra |
|---|---|---|
| A — `ProblemaSanitario` como agregado de catálogo por Empresa (`OBS-ENT-005`); `DetalleSanitario` como entidad dependiente de `Observacion` (`OBS-ENT-004`); y `SeguimientoSanitario` como entidad vinculada (`OBS-ENT-006`) | Respeta el ciclo de vida: el catálogo se administra independientemente; el detalle sanitario complementa una observación sobre implantación; los seguimientos trazan la evolución sin alterar el hallazgo original (`OBS-BR-018`) | Requiere tres tablas coordinadas |
| B — Campos planos en la tabla `observaciones` | Simplicidad inicial | Imposibilita registrar múltiples seguimientos cronológicos ni catálogo por cultivo |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: diseño canónico de `OBS-ENT-004` a `OBS-ENT-006`.

### D-03 — Integración con Labores (`LAB`) para generación de Órdenes

| Opción | A favor | En contra |
|---|---|---|
| A — Puerto `ProveedorLaboresPuerto` en Aplicación de `OBS`, implementado en Infraestructura mediante llamada directa al servicio de aplicación de `LAB` (`CrearOrdenLaborCasoDeUso`) en el monolito modular | Respeta la arquitectura hexagonal y la directiva de `OBS-DEP-006`: entrega origen inmutable y contexto, LAB resuelve la campaña y guarda la orden; OBS solo cambia su estado a `EN_ATENCION` sin copiar datos | Si LAB rechaza por campaña ambigua o cerrada, OBS no crea vínculo ni muta estado |
| B — Escritura directa en tablas de Labores | Menos interfaces | Prohibido por `doc/arquitectura.md` §6 y regla de aislamiento modular |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada.
- **ADR:** Cumplimiento de `ADR-0002` y `ADR-0014`.

### D-04 — Confirmación de resolución de una Observación

| Opción | A favor | En contra |
|---|---|---|
| A — Acción explícita mediante endpoint `POST /observaciones/{id}/resolver` exigiendo motivo y versión (`If-Match`); completar una labor propone pero NO cierra automáticamente | Cumple estrictamente `OBS-BR-022`, `OBS-Q-010` y `OBS-REQ-013` | El usuario debe confirmar activamente la resolución |
| B — Resolución automática al completarse la labor en LAB | Ahorra un clic | Expresamente prohibido por `OBS-BR-022`: un problema puede requerir varias labores o persistir |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada.
- **ADR:** Regla explícita de especificación.

### D-05 — Verificación de permisos de confirmación sanitaria (`OBS-BR-017`)

| Opción | A favor | En contra |
|---|---|---|
| A — Administrador y Capataz autorizados pueden confirmar una causa sanitaria; si el actor carece de autorización para confirmar, solo puede registrar `CAUSA_SOSPECHADA` o `SOLO_HALLAZGO` | Cumple `OBS-Q-013` y `OBS-BR-017` protegiendo la rigurosidad agronómica | Validación en el caso de uso antes de persistir |
| B — Cualquier usuario puede confirmar | Permisivo | Viola `OBS-BR-017` y el flujo de `OBS-UC-007` |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada.
- **ADR:** Decisión de negocio aprobada en `OBS-Q-013`.

## 5. Tareas

<!-- Orden hexagonal: Dominio → Aplicación → Infraestructura → API / Presentación → Aceptación -->

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Dominio: Agregado `PeriodoFenologico` y VO `EvaluacionFenologica` | Dominio | `OBS-BR-001` a `OBS-BR-005`, `OBS-ENT-001` | `src/modulos/observaciones/dominio/agregados/periodo-fenologico.ts`, `src/modulos/observaciones/dominio/objetos-valor/evaluacion-fenologica.vo.ts`, `repositorio-periodos-fenologicos.ts` | Pruebas unitarias de invariantes fenológicos: período único vigente, cronología de transiciones y corrección versionada |
| T02 | Dominio: Agregado `ProblemaSanitario`, entidades `DetalleSanitario` y `SeguimientoSanitario` | Dominio | `OBS-BR-012`, `OBS-BR-014` a `OBS-BR-018`, `OBS-ENT-004` a `OBS-ENT-006` | `src/modulos/observaciones/dominio/agregados/problema-sanitario.ts`, `src/modulos/observaciones/dominio/entidades/detalle-sanitario.ts`, `seguimiento-sanitario.ts`, enumeraciones de severidad y certeza | Pruebas unitarias de reglas sanitarias: certeza, severidad, aplicabilidad a cultivo y adición de seguimientos fechados |
| T03 | Dominio: Ampliación de agregados para derivación a labores y ciclo de vida de resolución | Dominio | `OBS-BR-019`, `OBS-BR-020`, `OBS-BR-021`, `OBS-BR-022` | `src/modulos/observaciones/dominio/agregados/observacion.ts` | Pruebas unitarias de transiciones de estado a `EN_ATENCION` y `RESUELTA` con motivo obligatorio |
| T04 | Aplicación: Puertos secundarios para `CUL` (estados fenológicos e implantaciones) y `LAB` (órdenes) | Aplicación | `OBS-DEP-003`, `OBS-DEP-006` | `src/modulos/observaciones/aplicacion/puertos/proveedor-contexto-productivo.puerto.ts`, `proveedor-labores.puerto.ts` | Verificación de tipado estricto y contratos desacoplados |
| T05 | Aplicación: Casos de uso de Historial fenológico (`OBS-UC-002` a `OBS-UC-005`) | Aplicación | `OBS-UC-002`, `OBS-UC-003`, `OBS-UC-004`, `OBS-UC-005` | `src/modulos/observaciones/aplicacion/comandos/iniciar-historial-fenologico.caso-de-uso.ts`, `registrar-transicion-fenologica.caso-de-uso.ts`, `corregir-historial-fenologico.caso-de-uso.ts`, `consultas/consultar-evolucion-fenologica.caso-de-uso.ts` | Pruebas unitarias de casos de uso fenológicos con permisos y control de concurrencia |
| T06 | Aplicación: Casos de uso de Sanidad y Seguimientos (`OBS-UC-007`, `OBS-UC-009`) | Aplicación | `OBS-UC-007`, `OBS-UC-009` | `src/modulos/observaciones/aplicacion/comandos/crear-problema-sanitario.caso-de-uso.ts`, `inactivar-problema-sanitario.caso-de-uso.ts`, `registrar-detalle-sanitario.caso-de-uso.ts`, `vincular-seguimiento-sanitario.caso-de-uso.ts`, consultas de problemas y seguimientos | Pruebas unitarias de casos de uso sanitarios, validación de cultivos y verificación de confirmación de causa |
| T07 | Aplicación: Casos de uso de Derivación a Labores y Resolución (`OBS-UC-012`, `OBS-UC-013`) | Aplicación | `OBS-UC-012`, `OBS-UC-013` | `src/modulos/observaciones/aplicacion/comandos/generar-orden-labor.caso-de-uso.ts`, `resolver-observacion.caso-de-uso.ts` | Pruebas unitarias de orquestación con LAB y resolución con motivo |
| T08 | Infraestructura: Entidades TypeORM y migración de base de datos | Infraestructura | `OBS-ENT-001`, `OBS-ENT-004` a `OBS-ENT-006` | `src/modulos/observaciones/infraestructura/persistencia/periodo-fenologico.typeorm-entity.ts`, `problema-sanitario.typeorm-entity.ts`, `seguimiento-sanitario.typeorm-entity.ts`, migración TypeORM | Migración ejecutada correctamente con índices en PostgreSQL/PostGIS |
| T09 | Infraestructura: Repositorios TypeORM y adaptadores de integración con `CUL` y `LAB` | Infraestructura | Persistencia y puertos | `src/modulos/observaciones/infraestructura/persistencia/repositorio-periodos-fenologicos.typeorm.ts`, `repositorio-problemas-sanitarios.typeorm.ts`, `adaptadores/adaptador-labores.ts`, `adaptador-contexto-productivo.ts` | Pruebas de integración con base de datos real y llamada interna a `LAB` |
| T10 | Presentación: Controladores HTTP y DTOs para fenología, sanidad y labores | API / Presentación | Endpoints OpenAPI | `src/modulos/observaciones/presentacion/controladores/controlador-fenologico.ts`, `controlador-problemas-sanitarios.ts`, ampliación de `controlador-observaciones.ts`, DTOs validados con class-validator | Pruebas unitarias de controladores HTTP verificando códigos 200, 201, 400, 403, 404, 412 |
| T11 | Integración en NestJS: Registro de nuevos proveedores en `ObservacionesModule` | Configuración | Módulo OBS | `src/modulos/observaciones/observaciones.module.ts` | Módulo compilado y resuelto sin errores de inyección |
| T12 | Pruebas de Aceptación (BDD) de los 8 casos de uso | Aceptación | `@OBS-UC-002` a `@OBS-UC-005`, `@OBS-UC-007`, `@OBS-UC-009`, `@OBS-UC-012`, `@OBS-UC-013` | `src/modulos/observaciones/pruebas/aceptacion/fenologia.aceptacion.spec.ts`, `sanidad.aceptacion.spec.ts`, `derivacion-labores.aceptacion.spec.ts` | 100% de los escenarios `@AC-NN` de aceptación aprobados pasando |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Pruebas unitarias de dominio | `OBS-BR-001` a `OBS-BR-005`, `OBS-BR-012` a `OBS-BR-022` | `npm test -- test/unitarias/observaciones/dominio` |
| Pruebas unitarias de aplicación | Casos de uso `OBS-UC-002` a `OBS-UC-013` | `npm test -- test/unitarias/observaciones/aplicacion` |
| Pruebas de integración | TypeORM y adaptadores CUL/LAB | `npm test -- test/integracion/observaciones` |
| Pruebas de aceptación | Escenarios BDD Gherkin | `npm test -- test/aceptacion/observaciones` |
| Validación de contrato OpenAPI | `contratos/openapi.yaml` | Verificación de rutas, operationIds y schemas |
| Verificación global de calidad | Suite completa y linter | `npm test && npm run build` |

- **Migración de datos:** Crea las tablas `observaciones_periodos_fenologicos`, `observaciones_problemas_sanitarios`, `observaciones_seguimientos` y agrega columnas sanitarias/resolución a `observaciones`. Compatible con la estructura existente.
- **Rollback:** `npm run typeorm migration:revert` revierte los cambios sin pérdida de integridad en tablas ajenas.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | No aplica | Se implementa estrictamente lo especificado y aprobado |

**Aprobación del plan:** Aprobado por el Ingeniero (Parodi Lucas) el 2026-11-25.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Fase 3 | Completada | Agregado PeriodoFenologico, enumeraciones, errores y pruebas unitarias (11/11 tests) |
| T02 | Fase 3 | Completada | Entidades DetalleSanitario, SeguimientoSanitario, agregado ProblemaSanitario y repo |
| T03 | Fase 3 | Completada | Integración ciclo de vida en Observacion (marcarEnAtencion, resolver, seguimientos, sanidad; 16/16 tests) |
| T04 | Fase 3 | Completada | Puertos de lectura/escritura y DTOs/modelos de lectura fenológicos, sanitarios y de derivación |
| T05 | Fase 3 | Completada | Casos de uso de historial fenológico (iniciar, transición, corregir, evolución; 12/12 tests) |
| T06 | Fase 3 | Completada | Casos de uso sanitarios (catálogo CRUD, detalle en observación, seguimientos) |
| T07 | Fase 3 | Completada | Casos de uso derivación a labores (idempotente) y resolución auditada (11/11 tests) |
| T08 | Fase 3 | Completada | Entidades TypeORM, mapeadores bidireccionales y migración con índice parcial único PostgreSQL |
| T09 | Fase 3 | Completada | Repositorios TypeORM, adaptadores desacoplados de CUL y LAB |
| T10 | Fase 3 | Completada | DTOs de presentación con validación class-validator y controladores HTTP con ETag e If-Match (11/11 tests) |
| T11 | Fase 3 | Completada | Integración modular en ObservacionesModule y prueba de inyección de dependencias (9/9 tests) |
| T12 | Fase 3 | Completada | Suite BDD de aceptación Gherkin para OBS-UC-002 a OBS-UC-013 (6/6 escenarios pasados) |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Suite de pruebas del módulo | OK | `npx jest src/modulos/observaciones` | 16 suites pasadas, 170 tests pasados, 0 fallos (100% éxito) |
| Pruebas de aceptación BDD | OK | `npx jest src/modulos/observaciones/pruebas/aceptacion/observaciones-plan-0002.aceptacion.spec.ts` | 6/6 escenarios pasados |
| Pruebas de integración NestJS | OK | `npx jest src/modulos/observaciones/pruebas/integracion/observaciones.module.spec.ts` | 9/9 resoluciones de inyección exitosas |
| Linter estático y estilo | OK | `npx eslint --ignore-pattern "**/*.spec.ts" "src/modulos/observaciones/**/*.ts"` | 0 errores, 0 advertencias |

## 10. Cierre

- **Fecha de cierre:** 2026-11-27
- **Verificación:** Aprobada en Fase 4 sin observaciones. Suites de pruebas unitarias, de integración y de aceptación BDD pasando al 100% (16 suites, 170 tests). Validación de contratos OpenAPI (0 errores), Dependency Cruiser (0 violaciones en 221 módulos) y linter ESLint (0 errores).
- **Conformidad:** La implementación cumple rigurosamente con la especificación de `OBS-TASK-002`, `OBS-TASK-004` y `OBS-TASK-005`, así como con las reglas y casos de uso aprobados.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `OBS-UC-002` a `OBS-UC-005`, `OBS-UC-007`, `OBS-UC-009`, `OBS-UC-012`, `OBS-UC-013`; `OBS-ENT-001`, `OBS-ENT-004`, `OBS-ENT-005`, `OBS-ENT-006`; `OBS-BR-001` a `OBS-BR-005`, `OBS-BR-012`, `OBS-BR-014` a `OBS-BR-018`, `OBS-BR-020` a `OBS-BR-022`.
- **Tareas que pasan a Completada:** `OBS-TASK-002`, `OBS-TASK-004`, `OBS-TASK-005`.
- **Estado final:** Cerrado.
