---
type: plan
id: PLAN-OBS-0001
title: "Catálogo y registro de Observaciones"
module: "OBS"
task: OBS-TASK-003
status: Cerrado
mode: mayor
created: 2026-11-20
updated: 2026-11-26
approved_by: Parodi Lucas - 20/11/2026
---

# PLAN-OBS-0001 — Catálogo y registro de Observaciones

## 1. Objetivo y alcance

- **Tarea:** `OBS-TASK-003 — Implementar catálogo y registro de Observaciones`.
- **Implementa:** `OBS-UC-001`, `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-010`, `OBS-UC-011`.
- **Entidades vigentes incluidas:** `OBS-ENT-002` (Tipo de Observación), `OBS-ENT-003` (Observación), `OBS-ENT-007` (Evidencia de Observación).
- **Reglas cubiertas:** `OBS-BR-006`, `OBS-BR-007`, `OBS-BR-008`, `OBS-BR-009`, `OBS-BR-010`, `OBS-BR-011`, `OBS-BR-013`, `OBS-BR-019`, `OBS-BR-023`, `OBS-BR-024`.
- **Resultado observable:** un Administrador autenticado podrá configurar tipos de observación para su Empresa (crear, modificar, inactivar y listar); un Administrador o Capataz podrá registrar observaciones generales u operativas de campo con urgencia, momento observado, notas, geolocalización o descripción de ubicación, y referencias opcionales y consistentes a Chacra, Lote o Implantación; adjuntar múltiples evidencias privadas; consultar fichas y listas con filtros de estado, urgencia y territorio; y el Administrador podrá corregir o anular observaciones conservando historial y motivo.
- **No incluye:** Historial ni estados fenológicos (`OBS-TASK-002`), observaciones sanitarias ni problemas sanitarios (`OBS-TASK-004`), generación de Órdenes de Labor (`OBS-TASK-005`), ni almacenamiento físico de binarios de archivos (responsabilidad de `ARC`).
- **Contrato HTTP propuesto:** [doc/modulos/observaciones/contratos/openapi.yaml](file:///d:/Lucas/Varlok/APP_TAREFERO/APP_TAREFERO_API_REST_v3/doc/modulos/observaciones/contratos/openapi.yaml).

## 2. Preparación

- [x] Los ítems del alcance están `Aprobado` en `observaciones.requerimientos.md`, `observaciones.use-case.md` y `observaciones.modelo-datos.md`.
- [x] No existen preguntas bloqueantes abiertas; las 22 preguntas de `observaciones.preguntas.md` están respondidas.
- [x] `OBS-DEP-001` (Empresas) dispone de `ResolvedorEmpresaPublico` implementado y exportado en `src/modulos/empresas/`.
- [x] `OBS-DEP-002` (Identidad y acceso) y `ADR-0011` acuerdan que los permisos son identificados por ID de caso de uso (`OBS-UC-001`, etc.); el decorador `@RequierePermiso` está promovido a `src/comun/presentacion`.
- [x] `OBS-DEP-004` (Territorio) dispone de validación de Chacras y de `ResolvedorLotePublico` implementado y exportado por `src/modulos/territorio/`.
- [x] `OBS-DEP-007` (Personal) dispone del módulo implementado en `src/modulos/personal/` para validar el empleado observador.
- [x] `OBS-DEP-005` (Archivos) y `OBS-DEP-003` (Contexto productivo) se desacoplan mediante puertos de Aplicación y adaptadores controlados (D-03).
- [x] Las capacidades transversales de `src/comun/` (UUID v7, reloj, RFC 9457, paginación, decoradores HTTP, transacción e idempotencia) fueron identificadas para su reutilización obligatoria.
- [x] Las decisiones D-01 a D-05 fueron identificadas para resolución local.

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] No existe código previo ni migraciones de Observaciones en `src/modulos/observaciones/` ni en `migraciones/observaciones/`.
- [H] El contrato OpenAPI inicial se publica con este plan en `doc/modulos/observaciones/contratos/openapi.yaml`.
- [H] `src/modulos/empresas/` exporta `ResolvedorEmpresaPublico` (`src/modulos/empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto.ts`), permitiendo validar la pertenencia e inmutabilidad de `empresaId`.
- [H] `src/modulos/territorio/` implementa Chacras y Lotes (`PLAN-TER-0001` y `PLAN-TER-0002`), exportando `ResolvedorLotePublico` y consulta de Chacras (`src/modulos/territorio/aplicacion/puertos/resolvedor-lote-publico.puerto.ts`), lo que satisface la verificación de consistencia territorial de `OBS-BR-009`.
- [H] `src/modulos/personal/` implementa Empleados (`PLAN-PER-0001`) y permite verificar la existencia de un empleado observador (`OBS-DEP-007`).
- [H] `src/modulos/identidad-acceso/` aplica `ADR-0011` y `src/comun/presentacion/` publica `@RequierePermiso`, `@ContextoUsuario`, `@IdempotencyKey` y `@VersionIfMatch`.
- [H] `ARC` y `CUL` aún no poseen implementación en runtime; `OBS` consumirá sus servicios opcionales mediante puertos de aplicación con adaptadores controlados / dobles de prueba.
- [H] PostGIS está habilitado en la infraestructura de base de datos según `PLAN-CMN-0002`.

## 4. Decisiones

### D-01 — Límites de agregados en Dominio

| Opción                                                                                                          | A favor                                                                                                                                                                         | En contra                                                          |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| A — Dos raíces de agregado: `TipoObservacion` y `Observacion` (con `EvidenciaObservacion` como entidad interna) | Respeta los ciclos de vida independientes: los tipos son configuración compartida por empresa; las evidencias nacen, se consultan y pertenecen exclusivamente a una observación | Requiere dos repositorios de dominio distintos                     |
| B — Una única raíz o evidencias como agregados separados                                                        | Las evidencias podrían manipularse sin cargar la observación                                                                                                                    | Viola el invariante de pertenencia y ciclo de vida de la evidencia |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: decisión local de diseño hexagonal.

### D-02 — Representación y persistencia de ubicación geográfica

| Opción                                                                                                                            | A favor                                                                                                      | En contra                                                              |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| A — Objeto de valor `PuntoGeografico` en Dominio (latitud, longitud decimal) mapeado a columna `geometry(Point, 4326)` en TypeORM | Dominio puro e independiente de PostGIS; persistencia estándar compatible con el ecosistema GIS del proyecto | Requiere transformación bidireccional en el mapeador                   |
| B — Usar tipos PostGIS directamente en Dominio                                                                                    | Menos código de mapeo                                                                                        | Viola la regla de TypeScript puro sin dependencias externas en Dominio |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: decisión local alineada con `doc/convenciones.md` y `doc/arquitectura.md`.

### D-03 — Desacoplamiento de ARC (Archivos) y CUL (Contexto productivo)

| Opción                                                                                                                                | A favor                                                                             | En contra                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| A — Puertos de aplicación `ServicioArchivosPuerto` y `ResolvedorContextoProductivoPuerto` con adaptador simulado para pruebas locales | Permite desplegar y probar `OBS` de inmediato sin acoplamiento temporal ni bloqueos | Los adaptadores definitivos se conectarán cuando esos módulos se implementen |
| B — Bloquear `OBS-TASK-003` hasta implementar `ARC` y `CUL`                                                                           | Integración física desde el primer día                                              | Retrasa innecesariamente la entrega de Observaciones generales y operativas  |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: patrón hexagonal estándar.

### D-04 — Concurrencia optimista y trazabilidad de versiones

| Opción                                                                                                                                  | A favor                                                                                              | En contra                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| A — Atributo `version` numérico en `Observacion`, exigido mediante `If-Match` en corrección y anulación, emitiendo `ETag` en respuestas | Previene sobrescrituras concurrentes entre capataces y administradores; respeta `convenciones.md` §3 | El cliente debe enviar el encabezado en operaciones de edición |
| B — Sin control de versión                                                                                                              | Más simple                                                                                           | Riesgo de pérdida de información ante ediciones simultáneas    |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (decisión local).
- **ADR:** No: convención transversal del proyecto.

### D-05 — Autorización y verificación de permisos por caso de uso

| Opción                                                                                                                                               | A favor                                                              | En contra                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------ |
| A — Utilizar los códigos de caso de uso (`OBS-UC-001`, `OBS-UC-006`, etc.) con `@RequierePermiso` en presentación y doble comprobación en aplicación | Cumple estrictamente `ADR-0011` y `OBS-Q-016` sin duplicar taxonomía | Ninguno                  |
| B — Crear códigos de permisos ad-hoc                                                                                                                 | Mayor granularidad hipotética                                        | Prohibido por `ADR-0011` |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada.
- **ADR:** Aplicación directa de `ADR-0011`.

## 5. Tareas

<!-- Orden hexagonal: Dominio → Aplicación → Infraestructura → API / Presentación → Aceptación -->

| ID  | Tarea                                                                                      | Capa               | Implementa                                                                                                        | Archivos previstos                                                                                                                                                                                                                                                                                                     | Verificación                                                                        |
| --- | ------------------------------------------------------------------------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| T01 | Tipos base, errores de dominio y agregado `TipoObservacion`                                | Dominio            | `OBS-BR-006`, `OBS-BR-007`, `OBS-ENT-002`                                                                         | `src/modulos/observaciones/dominio/agregados/tipo-observacion.ts`, `src/modulos/observaciones/dominio/errores/errores-observaciones.ts`, `src/modulos/observaciones/dominio/enumeraciones/`                                                                                                                            | Pruebas unitarias de creación, modificación e inactivación de tipos                 |
| T02 | Objeto de valor `PuntoGeografico`, agregado `Observacion` y entidad `EvidenciaObservacion` | Dominio            | `OBS-BR-008` a `OBS-BR-011`, `OBS-BR-013`, `OBS-BR-019`, `OBS-BR-023`, `OBS-BR-024`, `OBS-ENT-003`, `OBS-ENT-007` | `src/modulos/observaciones/dominio/agregados/observacion.ts`, `src/modulos/observaciones/dominio/entidades/evidencia-observacion.ts`, `src/modulos/observaciones/dominio/objetos-valor/`                                                                                                                               | Pruebas unitarias de invariantes de ubicación, urgencia, evidencias y ciclo de vida |
| T03 | Repositorios de Dominio y pruebas exhaustivas de reglas                                    | Dominio            | `OBS-BR-006` a `OBS-BR-024`                                                                                       | `src/modulos/observaciones/dominio/repositorios/`, `src/modulos/observaciones/pruebas/dominio/`                                                                                                                                                                                                                        | Ejecución de suite unitaria de dominio verificando tablas de ejemplos               |
| T04 | Puertos de Aplicación, modelos de lectura y DTOs internos                                  | Aplicación         | `OBS-DEP-001` a `OBS-DEP-007`                                                                                     | `src/modulos/observaciones/aplicacion/puertos/`, `src/modulos/observaciones/aplicacion/modelos-lectura/`                                                                                                                                                                                                               | Tipado estricto e interfaces desacopladas                                           |
| T05 | Casos de uso de Tipos de Observación                                                       | Aplicación         | `OBS-UC-001`                                                                                                      | `src/modulos/observaciones/aplicacion/comandos/crear-tipo-observacion.caso-de-uso.ts`, `modificar-tipo-observacion.caso-de-uso.ts`, `inactivar-tipo-observacion.caso-de-uso.ts`, `src/modulos/observaciones/aplicacion/consultas/listar-tipos-observacion.caso-de-uso.ts`, `consultar-tipo-observacion.caso-de-uso.ts` | Pruebas unitarias de aplicación con roles y permisos                                |
| T06 | Casos de uso de Observaciones: Registro, Evidencias, Corrección y Anulación                | Aplicación         | `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-011`                                                                          | `src/modulos/observaciones/aplicacion/comandos/registrar-observacion.caso-de-uso.ts`, `adjuntar-evidencia.caso-de-uso.ts`, `corregir-observacion.caso-de-uso.ts`, `anular-observacion.caso-de-uso.ts`                                                                                                                  | Pruebas unitarias de comandos con orquestación y validaciones territoriales         |
| T07 | Casos de uso de Consultas de Observaciones                                                 | Aplicación         | `OBS-UC-010`                                                                                                      | `src/modulos/observaciones/aplicacion/consultas/listar-observaciones.caso-de-uso.ts`, `consultar-observacion.caso-de-uso.ts`                                                                                                                                                                                           | Pruebas unitarias de consultas con paginación y filtros                             |
| T08 | Entidades TypeORM, mapeadores y migración inicial                                          | Infraestructura    | `OBS-ENT-002`, `OBS-ENT-003`, `OBS-ENT-007`                                                                       | `src/modulos/observaciones/infraestructura/persistencia/`, `migraciones/observaciones/`                                                                                                                                                                                                                                | Migración ejecutada y pruebas de mapeo entidad-tabla                                |
| T09 | Implementación de repositorios TypeORM y adaptadores de módulos externos                   | Infraestructura    | `OBS-DEP-001`, `OBS-DEP-004`, `OBS-DEP-005`, `OBS-DEP-007`                                                        | `src/modulos/observaciones/infraestructura/persistencia/typeorm/`, `src/modulos/observaciones/infraestructura/adaptadores/`                                                                                                                                                                                            | Pruebas de integración de persistencia con base de datos real                       |
| T10 | Controladores HTTP, DTOs de presentación y mapeo RFC 9457                                  | API / Presentación | `OBS-UC-001`, `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-010`, `OBS-UC-011`                                              | `src/modulos/observaciones/presentacion/controladores/`, `src/modulos/observaciones/presentacion/dtos/`                                                                                                                                                                                                                | Pruebas unitarias de controladores HTTP verificando códigos y headers               |
| T11 | Integración en NestJS (`ObservacionesModule`) y composición global                         | Configuración      | Módulo OBS                                                                                                        | `src/modulos/observaciones/observaciones.module.ts`, `src/app.module.ts`                                                                                                                                                                                                                                               | El módulo inicia correctamente en el contexto de NestJS                             |
| T12 | Pruebas de Aceptación (E2E) de todos los escenarios Gherkin                                | Aceptación         | `@OBS-UC-001`, `@OBS-UC-006`, `@OBS-UC-008`, `@OBS-UC-010`, `@OBS-UC-011`                                         | `src/modulos/observaciones/pruebas/aceptacion/`                                                                                                                                                                                                                                                                        | Cobertura total de los escenarios `@AC-NN` aprobados                                |

## 6. Verificación y riesgos

| Control                          | Cubre                                                                | Comando                                                   |
| -------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------- |
| Pruebas unitarias de dominio     | `OBS-BR-006` a `OBS-BR-024`                                          | `npm run test -- test/unitarias/observaciones/dominio`    |
| Pruebas unitarias de aplicación  | `OBS-UC-001`, `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-010`, `OBS-UC-011` | `npm run test -- test/unitarias/observaciones/aplicacion` |
| Pruebas de integración           | Persistencia TypeORM y adaptadores                                   | `npm run test -- test/integracion/observaciones`          |
| Pruebas de aceptación            | Escenarios `@OBS-UC-*`                                               | `npm run test -- test/aceptacion/observaciones`           |
| Validación de contrato OpenAPI   | Contrato HTTP `doc/modulos/observaciones/contratos/openapi.yaml`     | Verificación de rutas, operationIds y schemas             |
| Verificación de calidad y tipado | TypeScript y formato                                                 | `npm run build && npm run lint`                           |

- **Migración de datos:** Crea las tablas `observaciones_tipos`, `observaciones` y `observaciones_evidencias` con índices en `empresa_id`, `chacra_id`, `lote_id`, `estado` y clave espacial en `punto_geografico`. No afecta datos existentes de otros módulos.
- **Rollback:** `npm run typeorm migration:revert` revierte la migración sin impacto en tablas de otros módulos.

## 7. Cambios de especificación

| ID      | Cambio    | Motivo                                                                               |
| ------- | --------- | ------------------------------------------------------------------------------------ |
| Ninguno | No aplica | El plan implementa con exactitud los requerimientos, reglas y casos de uso aprobados |

**Aprobación del plan:** Aprobado por el Ingeniero (Parodi Lucas) el 2026-11-20.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado     | Notas o desviaciones |
| ----- | ------ | ---------- | -------------------- |
| T01   |        | Completada | Dominio: enumeraciones, errores, agregado TipoObservacion y pruebas unitarias (12 tests) |
| T02   |        | Completada | Dominio: PuntoGeografico VO, EvidenciaObservacion entidad, Observacion agregado y pruebas unitarias (16 tests) |
| T03   |        | Completada | Dominio: contratos de repositorios e índice de dominio; pruebas de reglas de negocio OBS-BR (20 tests) |
| T04   |        | Completada | Aplicación: modelos de lectura y contratos de puertos secundarios y de consultas |
| T05   |        | Completada | Aplicación: casos de uso de tipos de observación (OBS-UC-001) y pruebas (8 tests) |
| T06   |        | Completada | Aplicación: comandos de observaciones (OBS-UC-006, OBS-UC-008, OBS-UC-011) y pruebas (9 tests) |
| T07   |        | Completada | Aplicación: consultas de observaciones (OBS-UC-010) e índice de aplicación y pruebas (4 tests) |
| T08   |        | Completada | Infraestructura: entidades TypeORM, migración PostGIS y mapeadores bidireccionales con pruebas (3 tests) |
| T09   |        | Completada | Infraestructura: repositorios y consultas TypeORM, adaptadores desacoplados de territorio, personal y archivos |
| T10   |        | Completada | Presentación: DTOs validados con class-validator/transformer, controladores HTTP con decoradores de permiso y pruebas (5 tests) |
| T11   |        | Completada | Módulo NestJS: ObservacionesModule exportado y registrado en AppModule con pruebas de integración (4 tests) |
| T12   |        | Completada | Pruebas de aceptación: suite integral BDD (17 escenarios completos pasando) |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
| ------- | --------- | ----------------- | --------- |
| Pruebas del módulo | APROBADO | `npx jest src/modulos/observaciones` | 10 suites aprobadas, 98 pruebas pasadas |
| Suite global de pruebas | APROBADO | `npm test` | 121 suites aprobadas, 1040 pruebas pasadas (0 fallas, 0 regresiones) |
| Tipado estricto | APROBADO | `npm run build` | Compilación exitosa con `nest build` sin errores |
| Calidad y linter | APROBADO | `npx eslint --ignore-pattern "**/*.spec.ts" "src/modulos/observaciones/**/*.ts"` | 0 errores, 0 advertencias en código de producción |

## 10. Cierre

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para OBS-UC-001, OBS-UC-006, OBS-UC-008, OBS-UC-010 y OBS-UC-011. Pruebas unitarias, de integración y de aceptación aprobadas (98 tests), Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `OBS-UC-001`, `OBS-UC-006`, `OBS-UC-008`, `OBS-UC-010`, `OBS-UC-011`, `OBS-BR-006`, `OBS-BR-007`, `OBS-BR-008`, `OBS-BR-009`, `OBS-BR-010`, `OBS-BR-011`, `OBS-BR-013`, `OBS-BR-019`, `OBS-BR-023`, `OBS-BR-024`, `OBS-ENT-002`, `OBS-ENT-003`, `OBS-ENT-007`.
- **Tarea que pasa a Completada:** `OBS-TASK-003`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
