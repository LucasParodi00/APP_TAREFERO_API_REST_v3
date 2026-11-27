---
type: plan
id: PLAN-LAB-0004
title: "Confirmar y corregir ejecuciones de Labor"
module: "LAB"
task: LAB-TASK-005
status: En verificación
mode: estandar
created: 2026-11-27
approved_by: "Ingeniero"
---

# PLAN-LAB-0004 — Confirmar y corregir ejecuciones de Labor

## 1. Objetivo y alcance

- **Tarea:** `LAB-TASK-005`.
- **Implementa:** 
  - `LAB-UC-009` — Revisar y confirmar una ejecución de Labor.
  - `LAB-UC-010` — Corregir o anular una ejecución confirmada.
- **Entidades:** `LAB-ENT-005` (EjecucionLabor), `LAB-ENT-006` (VersionEjecucion), `LAB-ENT-007` (ParticipacionLabor), `LAB-ENT-008` (IntervaloParticipacion), `LAB-ENT-009` (ConsumoLabor), `LAB-ENT-010` (EventoEjecucion).
- **Reglas:** `LAB-BR-011` a `LAB-BR-017`, `LAB-BR-019` a `LAB-BR-024`, `LAB-BR-025` (Corrección versionada inmutable), `LAB-BR-026` (Anulación trazable), `LAB-BR-029` (Unidad canónica obligatoria).
- **Resultado observable:** El Administrador podrá revisar y confirmar ejecuciones en estado `FINALIZADA` (o `CANCELADA` con hechos parciales), validando participantes reales, unidades canónicas y consumos de Inventario sin calcular importes monetarios. Ante errores posteriores, podrá generar versiones sucesivas inmutables (`EN_PREPARACION` → `CONFIRMADA`, pasando la anterior a `SUSTITUIDA` atómicamente) o anular la ejecución con motivo justificado, garantizando auditoría histórica integral.
- **No incluye:**
  - Comparación de asistencia con Personal (`LAB-TASK-006` / `LAB-UC-012`).
  - Consultas analíticas de historia de Campaña (`LAB-TASK-006` / `LAB-UC-013`).
  - Provisión de hechos a liquidación de haberes (`LAB-TASK-007` / `LAB-UC-014`).
  - Movimientos físicos de stock ni tarifas de pago.

## 2. Preparación

- [x] Todos los ítems del alcance están `Aprobado` (`LAB-UC-009`, `LAB-UC-010`, reglas asociadas).
- [x] Ninguna pregunta bloqueante abierta afecta el alcance.
- [x] `PLAN-LAB-0003` implementó y verificó `EjecucionLabor`, `VersionEjecucion` v1, participantes y consumos declarados (23 suites y 178 tests pasando).
- [x] `LAB-DEP-005` e `INV`: El estado de consumos se integra mediante `ProveedorInventarioPuerto`, respetando `ADR-0015` para unidades canónicas.
- [x] `LAB-DEP-008` (ACC): Permisos `LAB-UC-009` y `LAB-UC-010` restringidos estrictamente al rol Administrador.

**Bloqueos del plan:** Ninguno.

## 3. Contexto actual

- [H] `src/modulos/labores/` cuenta con el agregado `EjecucionLabor` y la entidad `VersionEjecucion`.
- [H] Las ejecuciones se encuentran actualmente limitadas a los estados operativos (`BORRADOR`, `EN_CURSO`, `PAUSADA`, `FINALIZADA`, `CANCELADA`) sin el circuito de confirmación administrativa ni versionado de corrección.
- [H] `VersionEjecucion` ya tiene la propiedad `numeroVersion` y `esVigente`, listas para admitir versiones 2+.

## 4. Decisiones

### D-01 — Transición atómica de versiones en corrección (`LAB-BR-025`)

| Opción | A favor | En contra |
|---|---|---|
| A: Preparar versión en estado `EN_PREPARACION`. Al confirmar, en una misma transacción TypeORM la versión previa pasa a `SUSTITUIDA` y la nueva a `CONFIRMADA` | Garantiza que nunca haya dos versiones vigentes ni estados intermedios inconsistentes; auditable | Requiere control de concurrencia optimista con `If-Match` |
| B: Sobrescribir los datos de la versión existente | Más simple | Viola flagrantemente `LAB-BR-025`, `LAB-Q-023` y el requerimiento de inmutabilidad histórica |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: regla explícita de `LAB-BR-025`.

### D-02 — Confirmación con consumos observados o rechazados (`LAB-BR-022`)

| Opción | A favor | En contra |
|---|---|---|
| A: Permitir al Administrador confirmar la ejecución aun cuando existan líneas de consumo RECHAZADAS por INV, registrando el efecto parcial | Cumple el flujo alternativo `LAB-UC-009/A1` y no traba la liquidación operativa | El consumo rechazado no generará imputación de stock |
| B: Bloquear la confirmación hasta que el 100% de los consumos sean aprobados | Cero rechazos | Paraliza la operación de campo ante discrepancias menores de almacén |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: regla aprobada `LAB-BR-022`.

### D-03 — Mecanismo de anulación con motivo obligatorio (`LAB-BR-026`)

| Opción | A favor | En contra |
|---|---|---|
| A: Cambiar estado de `EjecucionLabor` y `VersionEjecucion` a `ANULADA`, registrando `motivoAnulacion` y un `EventoEjecucion` de auditoría | Preserva trazabilidad inmutable sin eliminación física | Requiere que los consumidores sepan ignorar hechos anulados |
| B: Eliminación física en base de datos | Libera espacio | Rompe la auditoría histórica de Campaña |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: regla aprobada `LAB-BR-026`.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Enumeraciones y Value Objects de versión y corrección | Dominio | `LAB-BR-010`, `LAB-BR-025`, `LAB-BR-026` | `src/modulos/labores/dominio/enumeraciones/estado-version-ejecucion.enum.ts`, `src/modulos/labores/dominio/objetos-valor/motivo-correccion.vo.ts`, `src/modulos/labores/dominio/objetos-valor/motivo-anulacion.vo.ts` | Pruebas unitarias de Value Objects y validaciones de motivos |
| T02 | Métodos de Confirmación, Versiones y Anulación en `EjecucionLabor` | Dominio | `LAB-BR-011`, `LAB-BR-019`, `LAB-BR-022`, `LAB-BR-025`, `LAB-BR-026`, `LAB-BR-029` | `src/modulos/labores/dominio/entidades/ejecucion-labor.entidad.ts`, `src/modulos/labores/dominio/entidades/version-ejecucion.entidad.ts`, `src/modulos/labores/dominio/errores/` | Pruebas unitarias de confirmación, preparación de corrección, sustitución atómica y anulación |
| T03 | Puertos de aplicación y DTOs | Aplicación | `LAB-UC-009`, `LAB-UC-010` | `src/modulos/labores/aplicacion/puertos/proveedor-inventario.puerto.ts`, `src/modulos/labores/aplicacion/dtos/` | Tipado estricto de comandos y respuestas |
| T04 | Casos de uso de revisión, confirmación, corrección y anulación | Aplicación | `LAB-UC-009`, `LAB-UC-010` | `src/modulos/labores/aplicacion/casos-uso/` (`confirmar-ejecucion-labor.caso-uso.ts`, `preparar-correccion-ejecucion.caso-uso.ts`, `modificar-version-en-preparacion.caso-uso.ts`, `confirmar-correccion-ejecucion.caso-uso.ts`, `anular-ejecucion-labor.caso-uso.ts`) | Pruebas unitarias con mocks verificando permisos de Administrador, rechazo al Capataz (`LAB_ACCESO_DENEGADO`) e inmutabilidad |
| T05 | Persistencia transaccional de versiones en TypeORM | Infraestructura | `LAB-ENT-005`, `LAB-ENT-006` | `src/modulos/labores/infraestructura/persistencia/repositorios/ejecucion-labor-typeorm.repositorio.ts`, `migraciones/labores/` | Pruebas de integración asegurando el reemplazo atómico de versiones y el guardado de auditoría |
| T06 | Controlador HTTP, DTOs de presentación y mapeo RFC 9457 | API / Presentación | `LAB-UC-009`, `LAB-UC-010` | `src/modulos/labores/presentacion/controladores/ejecuciones-labor.controller.ts`, `src/modulos/labores/presentacion/dtos/` | Pruebas unitarias de endpoints HTTP y excepciones (`LAB_HECHO_CONFIRMADO_INMUTABLE`, `LAB_CONFIRMACION_INVALIDA`, etc.) |
| T07 | Pruebas de aceptación y verificación de contrato OpenAPI | Aceptación / QA | `LAB-UC-009` (`@AC-01` a `@AC-05`), `LAB-UC-010` (`@AC-01` a `@AC-05`) | `src/modulos/labores/pruebas/aceptacion/confirmacion-y-correccion.aceptacion.spec.ts` | Ejecución de suite de aceptación completa y verificación de esquema OpenAPI |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias Dominio | `LAB-BR-019`, `LAB-BR-022`, `LAB-BR-025`, `LAB-BR-026`, `LAB-BR-029` | `npm run test -- src/modulos/labores/pruebas/dominio` |
| Aplicación | `LAB-UC-009`, `LAB-UC-010` | `npm run test -- src/modulos/labores/pruebas/aplicacion` |
| Aceptación | `@LAB-UC-009`, `@LAB-UC-010` | `npm run test -- src/modulos/labores/pruebas/aceptacion` |
| Suite integral módulo | Todo LAB | `npm run test -- src/modulos/labores/pruebas` |

- **Migración de datos:** Actualización de estados en `lab_versiones_ejecucion` (`BORRADOR`, `EN_PREPARACION`, `CONFIRMADA`, `SUSTITUIDA`, `ANULADA`) y campos de motivo de corrección y anulación.
- **Rollback:** Migración reversible `down`.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | N/A | El alcance se mantiene fiel a la especificación aprobada |

**Aprobación del plan:** Pendiente de aprobación del Ingeniero.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | — | Completada | Implementados enums `EstadoVersionEjecucion`, `EstadoRevisionParcial`, VOs `MotivoCorreccion` y `MotivoAnulacion`, y errores de dominio. Testeado en verde. |
| T02 | — | Completada | Métodos de dominio en `EjecucionLabor` y `VersionEjecucion`: `confirmar`, `prepararCorreccion`, `confirmarCorreccion`, `anular`, protección inmutable contra hechos confirmados. Testeado en verde. |
| T03 | — | Completada | Puertos de aplicación `ProveedorInventarioPuerto`, DTOs de solicitud y respuesta con versión en preparación y lista de versiones históricas. |
| T04 | — | Completada | Casos de uso de confirmación, corrección y anulación con control estricto de rol Administrador (`LAB-DEP-008`), rechazo a Capataces y confirmación parcial ante insumos observados (`LAB-BR-022`). |
| T05 | — | Completada | Mapeador TypeORM actualizado, migración `1732650000000-agregar-motivo-anulacion-ejecucion-labor.ts`, adaptador local `ProveedorInventarioAdaptador` y persistencia atómica multi-versión. |
| T06 | — | Completada | Endpoints en `EjecucionesLaborController`: `POST /confirmar`, `POST /preparar-correccion`, `PATCH /versiones-en-preparacion`, `POST /confirmar-correccion`, `POST /anular`. |
| T07 | — | Completada | 6 escenarios de aceptación Gherkin `@LAB-UC-009` y `@LAB-UC-010`, Spectral OAS linting (0 errores) y Dependency Cruiser (0 violaciones). |

## 9. Evidencia

- **Pruebas unitarias de Dominio:** `npx jest src/modulos/labores/pruebas/dominio/correccion-anulacion-vo.spec.ts src/modulos/labores/pruebas/dominio/confirmacion-y-correccion.spec.ts` (15 tests passing).
- **Pruebas de Casos de Uso:** `npx jest src/modulos/labores/pruebas/aplicacion/confirmacion-correccion-casos-uso.spec.ts` (11 tests passing).
- **Pruebas de Infraestructura y Mapeador:** `npx jest src/modulos/labores/pruebas/infraestructura/ejecucion-labor-typeorm.spec.ts` (5 tests passing).
- **Pruebas de Controlador HTTP:** `npx jest src/modulos/labores/pruebas/presentacion/ejecuciones-labor.controller.spec.ts` (12 tests passing).
- **Pruebas de Aceptación:** `npx jest src/modulos/labores/pruebas/aceptacion/confirmacion-y-correccion.aceptacion.spec.ts` (6 tests passing).
- **Suite integral de Labores:** `npx jest src/modulos/labores` (27 test suites, 217 tests passing al 100%).
- **Spectral OpenAPI Lint:** `npx spectral lint doc/modulos/labores/contratos/openapi.yaml` (0 errores).
- **Dependency Cruiser:** `npx depcruise src/modulos/labores --config .dependency-cruiser.js` (0 violaciones, 218 módulos inspeccionados).

## 10. Conclusiones y seguimiento

*(A completar durante la Fase 4)*
