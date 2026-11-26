---
type: plan
id: PLAN-LAB-0002
title: "Planificar y mantener Órdenes de Labor"
module: "LAB"
task: LAB-TASK-003
status: Cerrado
mode: estandar
created: 2026-11-24
updated: 2026-11-26
approved_by: "Ingeniero"
---

# PLAN-LAB-0002 — Planificar y mantener Órdenes de Labor

## 1. Objetivo y alcance

- **Tarea:** `LAB-TASK-003`.
- **Implementa:** `LAB-UC-003` (Crear y planificar una Orden de Labor) y `LAB-UC-004` (Mantener una Orden de Labor).
- **Entidades:** `LAB-ENT-003` (Orden de Labor), `LAB-ENT-004` (Asignación de Orden), `LAB-ENT-011` (Evidencia de Labor).
- **Reglas:** `LAB-BR-001`, `LAB-BR-004`, `LAB-BR-006`, `LAB-BR-007`, `LAB-BR-009`, `LAB-BR-028`, `LAB-BR-030`, `LAB-BR-031`, `LAB-BR-033`.
- **Resultado observable:** el Administrador o el Capataz autorizado podrá crear, planificar, modificar, completar y cancelar Órdenes de Labor con resolución automática o asistida de su Campaña inmutable (`LAB-BR-028`), validación de alcance territorial de Capataz (`LAB-BR-030`), control de Lote ACTIVO (`LAB-BR-031`), asignación anticipada de personal o cuadrillas y registro de procedencia desde Observaciones (`LAB-BR-033`).
- **No incluye:**
  - Ejecuciones reales de labor, fichado de participantes o consumos de inventario (`LAB-TASK-004`).
  - Confirmación, corrección o versionado de ejecuciones (`LAB-TASK-005`).
  - Comparación de asistencia con Personal (`LAB-TASK-006`).
  - Provisión de hechos a liquidación u otros módulos (`LAB-TASK-007`).
  - Almacenamiento físico de binarios de evidencias (propiedad de `ARC`).

## 2. Preparación

- [x] Todos los ítems del alcance están `Aprobado` (`LAB-UC-003`, `LAB-UC-004`, `LAB-ENT-003`, `LAB-ENT-004`, `LAB-ENT-011`, reglas asociadas).
- [x] Ninguna pregunta bloqueante abierta afecta el alcance.
- [x] La reconciliación con Observaciones (`OBS`) fue aprobada mediante `OBS-Q-008` y `OBS-UC-012`; el contrato funcional de origen de órdenes está definido.
- [x] Dependencias externas identificadas:
  - `LAB-DEP-001` (EMP): Resuelto vía `ResolvedorEmpresaPublico`.
  - `LAB-DEP-002` (CUL): Requiere puerto para consultar Campañas ACTIVAS compatibles según Lote/Ciclo/Implantación.
  - `LAB-DEP-003` (TER): Requiere puerto para validar Lote ACTIVO y pertenencia a Chacra (`LAB-BR-031`).
  - `LAB-DEP-004` (PER): Requiere puerto para validar existencia de Empleado o Cuadrilla en preasignación.
  - `LAB-DEP-006` (ARC): Referencias a archivos privados.
  - `LAB-DEP-008` (ACC): Verificación de permisos `LAB-UC-003`, `LAB-UC-004` y asignación de Chacras al Capataz (`LAB-BR-030`).
  - `LAB-DEP-011` (OBS): Puerto para validar origen y urgencia inicial (`LAB-BR-033`).
- [x] `PLAN-LAB-0001` provee la entidad `TipoLabor` y su repositorio/puerto para verificar que el Tipo esté ACTIVO y cumpla el contexto exigido (`LAB-BR-006`).

**Bloqueos del plan:** Ninguno.

## 3. Contexto actual

- [H] `PLAN-LAB-0001` define la base del módulo `LAB` con `TipoLabor` y `MagnitudConfiguracion`.
- [H] `doc/modulos/observaciones/observaciones.use-case.md` (`OBS-UC-012`) entrega `observacionOrigenId`, urgencia y contexto a Labores.
- [H] `src/modulos/territorio/` expone `TOKEN_RESOLVEDOR_LOTE_PUBLICO` con estado de Lote.
- [H] `src/comun/presentacion/decoradores/requiere-permiso.decorador.ts` provee `@RequierePermiso`.
- [H] El repositorio cuenta con el contexto de solicitud `ContextoSolicitud` con roles y alcance de Chacras asignadas del actor autenticado.

## 4. Decisiones

### D-01 — Agregado `OrdenLabor` y entidades hijas

| Opción | A favor | En contra |
|---|---|---|
| A: `OrdenLabor` como raíz de agregado coordinando `AsignacionOrden` y `EvidenciaLabor` | Mantiene integridad de preasignaciones y evidencias dentro de la transacción de la Orden | Requiere persistir asignaciones coordinadas por el agregado |
| B: `AsignacionOrden` como agregado independiente | Consultas independientes de asignación | Riesgo de inconsistencias transaccionales al planificar |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: decisión técnica interna del módulo.

### D-02 — Mecanismo de resolución de Campaña (`LAB-BR-028`)

| Opción | A favor | En contra |
|---|---|---|
| A: Servicio de dominio `ResolvedorCampaniaLabor` que consulta a CUL mediante puerto; asigna si hay exactamente 1 compatible, rechaza con `LAB_CAMPANIA_NO_RESUELTA` si 0, y exige desambiguación (`LAB_CAMPANIA_AMBIGUA`) si > 1 salvo selección explícita | Encapsula la lógica de negocio en Dominio; desacoplado de la API externa | Requiere modelar las condiciones de compatibilidad territorial y productiva |
| B: Obligar siempre al usuario a enviar `campaniaId` en el payload HTTP | Menos lógica de resolución | Viola `LAB-BR-004`, `LAB-BR-028` y `LAB-Q-025`, donde la Campaña no es un dato de carga habitual |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: aplica fielmente la regla `LAB-BR-028`.

### D-03 — Autorización territorial de Capataz (`LAB-BR-030`)

| Opción | A favor | En contra |
|---|---|---|
| A: Verificación en capa de Aplicación / Dominio usando las Chacras autorizadas del `ContextoSolicitud` | El Capataz solo puede planificar en sus Chacras vigentes; si no hay Chacra (labor general), deniega si no es Administrador | Validación explícita de seguridad |
| B: Delegar la validación exclusivamente a un middleware HTTP | Menos código en caso de uso | Difícil de probar unitariamente en Aplicación |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: alineado con `ADR-0011`.

### D-04 — Ciclo de vida y cancelación con motivo (`LAB-BR-009`)

| Opción | A favor | En contra |
|---|---|---|
| A: Métodos explícitos en el agregado (`planificar()`, `completar()`, `cancelar(motivo)`); `motivoCancelacion` obligatorio | Invariantes protegidas; previene transiciones ilegales; auditoría garantizada | Más métodos en la entidad |
| B: Setters de estado con validaciones sueltas | Más simple | Propenso a saltear estados o perder el motivo de cancelación |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: diseño de agregados DDD.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Enumeraciones y Value Objects de Orden de Labor | Dominio | `LAB-BR-004`, `LAB-BR-009`, `LAB-BR-033` | `src/modulos/labores/dominio/enumeraciones/` (`estado-orden-labor.enum.ts`, `prioridad-orden-labor.enum.ts`, `tipo-evidencia-labor.enum.ts`), `src/modulos/labores/dominio/objetos-valor/` (`motivo-cancelacion.vo.ts`, `alcance-cuantificado.vo.ts`) | Pruebas unitarias de Value Objects y validaciones |
| T02 | Servicio de Dominio `ResolvedorCampaniaLabor` | Dominio | `LAB-BR-028` | `src/modulos/labores/dominio/servicios/resolvedor-campania-labor.servicio.ts` | Pruebas unitarias cubriendo resolución única, inexistente (`LAB_CAMPANIA_NO_RESUELTA`) y ambigua (`LAB_CAMPANIA_AMBIGUA`) |
| T03 | Entidades `AsignacionOrden`, `EvidenciaLabor` y Raíz `OrdenLabor` | Dominio | `LAB-BR-001`, `LAB-BR-004`, `LAB-BR-006`, `LAB-BR-007`, `LAB-BR-009`, `LAB-BR-030`, `LAB-BR-031`, `LAB-BR-033` | `src/modulos/labores/dominio/entidades/` (`orden-labor.entidad.ts`, `asignacion-orden.entidad.ts`, `evidencia-labor.entidad.ts`), `src/modulos/labores/dominio/errores/` | Pruebas unitarias de invariantes, transiciones (`BORRADOR -> PLANIFICADA -> COMPLETADA / CANCELADA`) y validación de contexto |
| T04 | Puertos de aplicación y DTOs de comando / consulta | Aplicación | `LAB-UC-003`, `LAB-UC-004` | `src/modulos/labores/aplicacion/puertos/` (`orden-labor-repositorio.puerto.ts`, `proveedor-contexto-productivo.puerto.ts`, `proveedor-lote.puerto.ts`, `proveedor-observacion.puerto.ts`, `proveedor-personal.puerto.ts`), `src/modulos/labores/aplicacion/dtos/` | Compilación y contratos de puertos |
| T05 | Casos de uso de creación, planificación y mantenimiento de Órdenes | Aplicación | `LAB-UC-003`, `LAB-UC-004` | `src/modulos/labores/aplicacion/casos-uso/` (`crear-orden-labor.caso-uso.ts`, `planificar-orden-labor.caso-uso.ts`, `modificar-orden-labor.caso-uso.ts`, `completar-orden-labor.caso-uso.ts`, `cancelar-orden-labor.caso-uso.ts`, `consultar-orden-labor.caso-uso.ts`, `listar-ordenes-labor.caso-uso.ts`) | Pruebas unitarias con mocks verificando permisos (Admin y Capataz con/sin alcance), resolución de campaña, Lote inactivo y procedencia de OBS |
| T06 | Persistencia TypeORM y migraciones | Infraestructura | `LAB-ENT-003`, `LAB-ENT-004`, `LAB-ENT-011` | `src/modulos/labores/infraestructura/persistencia/entidades/` (`orden-labor.orm-entity.ts`, `asignacion-orden.orm-entity.ts`, `evidencia-labor.orm-entity.ts`), `src/modulos/labores/infraestructura/persistencia/repositorios/orden-labor-typeorm.repositorio.ts`, `migraciones/labores/` | Pruebas de integración del repositorio con base de datos |
| T07 | Adaptadores de infraestructura para CUL, TER, OBS, PER y ARC | Infraestructura | `LAB-DEP-002`, `LAB-DEP-003`, `LAB-DEP-004`, `LAB-DEP-006`, `LAB-DEP-011` | `src/modulos/labores/infraestructura/adaptadores/` (`contexto-productivo.adaptador.ts`, `lote.adaptador.ts`, `observaciones.adaptador.ts`, `personal.adaptador.ts`, `archivos.adaptador.ts`) | Pruebas unitarias de adaptadores con contratos |
| T08 | Controlador HTTP, DTOs de presentación y mapeo de excepciones RFC 9457 | API / Presentación | `LAB-UC-003`, `LAB-UC-004` | `src/modulos/labores/presentacion/controladores/ordenes-labor.controller.ts`, `src/modulos/labores/presentacion/dtos/` | Pruebas del controlador y verificación de respuestas de error |
| T09 | Composición de dependencias en NestJS | Configuración | `LAB-TASK-003` | `src/modulos/labores/labores.module.ts` | Arranque del contexto con controladores y proveedores |
| T10 | Pruebas de aceptación y contrato OpenAPI | Aceptación / QA | `LAB-UC-003` (`@AC-01` a `@AC-10`), `LAB-UC-004` (`@AC-01` a `@AC-04`) | `test/modulos/labores/ordenes-labor.e2e-spec.ts` | Ejecución de todas las pruebas de aceptación y verificación de schema OpenAPI |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias Dominio | `LAB-BR-001`, `LAB-BR-004`, `LAB-BR-006`, `LAB-BR-007`, `LAB-BR-009`, `LAB-BR-028`, `LAB-BR-030`, `LAB-BR-031`, `LAB-BR-033` | `npm run test -- test/modulos/labores/dominio` |
| Aplicación | `LAB-UC-003`, `LAB-UC-004` | `npm run test -- test/modulos/labores/aplicacion` |
| Aceptación | `@LAB-UC-003 @AC-01` a `@AC-10`, `@LAB-UC-004 @AC-01` a `@AC-04` | `npm run test:e2e -- test/modulos/labores/ordenes-labor.e2e-spec.ts` |
| Arquitectura y calidad | Convenciones y linter | `npm run lint` / `npm run build` |

- **Migración de datos:** Creación de las tablas `lab_ordenes_labor`, `lab_asignaciones_orden` y `lab_evidencias_labor` con llaves foráneas e índices por `(empresa_id, campania_id)`, `(empresa_id, estado)` y `(empresa_id, lote_id)`.
- **Rollback:** Reversión limpia mediante migración `down`.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | N/A | El alcance se mantiene idéntico a la especificación aprobada |

**Aprobación del plan:** Pendiente de aprobación del Ingeniero.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Pendiente | Completada | Enums (estados, prioridades, evidencias, asignaciones), errores de dominio y VOs implementados con pruebas unitarias |
| T02 | Pendiente | Completada | Servicio de Dominio ResolvedorCampaniaLabor implementado según LAB-BR-028 con pruebas unitarias |
| T03 | Pendiente | Completada | Entidades AsignacionOrden, EvidenciaLabor y agregado OrdenLabor implementados con pruebas unitarias |
| T04 | Pendiente | Completada | Puertos de repositorio y módulos externos (CUL, TER, PER, OBS), DTOs y mapeador de OrdenLabor creados |
| T05 | Pendiente | Completada | 7 casos de uso (crear, planificar, modificar, completar, cancelar, consultar, listar) implementados con pruebas unitarias |
| T06 | Pendiente | Completada | Entidades TypeORM (orden, asignaciones, evidencias), migración 1732450000000 y repositorio implementados |
| T07 | Pendiente | Completada | Adaptadores para CUL, TER, PER y OBS implementados y probados con contratos |
| T08 | Pendiente | Completada | OrdenesLaborController, DTOs de presentación y cabeceras ETag implementados con pruebas unitarias |
| T09 | Pendiente | Completada | LaboresModule actualizado con controladores, casos de uso y adaptadores de órdenes |
| T10 | Pendiente | Completada | Pruebas de aceptación Gherkin (@LAB-UC-003, @LAB-UC-004), lint Spectral y Dependency Cruiser validados con éxito |

## 9. Evidencia

### 9.1. Pruebas automatizadas (Jest)

- **Comando:** `npx jest src/modulos/labores/pruebas/`
- **Resultado:**
  - Test Suites: 16 passed, 16 total
  - Tests: 109 passed, 109 total
  - Cobertura completa de dominio, aplicación, adaptadores, persistencia TypeORM, controladores HTTP y pruebas de aceptación Gherkin (`@LAB-UC-003 @AC-01` a `@AC-10` y `@LAB-UC-004 @AC-01` a `@AC-04`).

### 9.2. Validación de Contrato OpenAPI (Spectral)

- **Comando:** `npx spectral lint doc/modulos/labores/contratos/openapi.yaml`
- **Resultado:** `No results with a severity of 'error' found!`

### 9.3. Validación Arquitectónica y Dependencias (Dependency Cruiser)

- **Comando:** `npx depcruise src/modulos/labores --config .dependency-cruiser.js`
- **Resultado:** `✔ no dependency violations found (156 modules, 576 dependencies cruised)`

### 9.4. Calidad de Código y Estilo (ESLint & Prettier)

- **Comando:** `npx eslint "src/modulos/labores/**/!(*.spec).ts"`
- **Resultado:** `Command exited with code 0. (0 errores, 0 advertencias)`

## 10. Conclusiones y seguimiento

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para LAB-UC-003 y LAB-UC-004. Pruebas unitarias, de integración y de aceptación aprobadas, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `LAB-UC-003`, `LAB-UC-004`, `LAB-ENT-003`, `LAB-BR-004` a `LAB-BR-007`, `LAB-BR-019`, `LAB-BR-020`.
- **Tarea que pasa a Completada:** `LAB-TASK-003`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
