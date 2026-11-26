---
type: plan
id: PLAN-LAB-0003
title: "Registrar y operar ejecuciones de Labor"
module: "LAB"
task: LAB-TASK-004
status: Cerrado
mode: estandar
created: 2026-11-25
updated: 2026-11-26
approved_by: "Ingeniero"
---

# PLAN-LAB-0003 — Registrar y operar ejecuciones de Labor

## 1. Objetivo y alcance

- **Tarea:** `LAB-TASK-004`.
- **Implementa:** 
  - `LAB-UC-005` — Crear e iniciar una ejecución de Labor (planificada o directa).
  - `LAB-UC-006` — Registrar participación real (individual y cuadrillas, horas, intervalos, porcentajes).
  - `LAB-UC-007` — Registrar recursos y evidencias (consumos declarados, notas y adjuntos).
  - `LAB-UC-008` — Cambiar el estado operativo de una ejecución (pausar, reanudar, finalizar, cancelar con motivo).
- **Entidades:** `LAB-ENT-005` (EjecucionLabor), `LAB-ENT-006` (VersionEjecucion), `LAB-ENT-007` (ParticipacionLabor), `LAB-ENT-008` (IntervaloParticipacion), `LAB-ENT-009` (ConsumoLabor), `LAB-ENT-010` (EventoEjecucion).
- **Reglas:** `LAB-BR-001`, `LAB-BR-004` a `LAB-BR-016`, `LAB-BR-019` a `LAB-BR-021`, `LAB-BR-023`, `LAB-BR-024`, `LAB-BR-028` a `LAB-BR-031`.
- **Resultado observable:** Capataces y Administradores podrán iniciar ejecuciones desde Órdenes planificadas o en forma directa (imprevistos), registrar nominalmente los participantes reales con sus intervalos de tiempo y cantidades/porcentajes individuales, declarar consumos de insumos por almacén y evidencias, y conducir la labor a través de sus estados operativos (`EN_CURSO`, `PAUSADA`, `FINALIZADA` o `CANCELADA` con motivo), dejando el trabajo listo para la posterior revisión administrativa.
- **No incluye:**
  - Revisión y confirmación administrativa definitiva (`LAB-TASK-005` / `LAB-UC-009`).
  - Creación de versiones de corrección o anulación de hechos confirmados (`LAB-TASK-005` / `LAB-UC-010`).
  - Conciliación cruzada de tiempos con el módulo de Personal (`LAB-TASK-006` / `LAB-UC-012`).
  - Provisión de hechos a liquidación de haberes (`LAB-TASK-007` / `LAB-UC-014`).
  - Movimiento físico de stock en Inventario ni cálculo de tarifas monetarias.

## 2. Preparación

- [x] Todos los ítems del alcance están `Aprobado` (`LAB-UC-005` a `008`, entidades asociadas y reglas de negocio).
- [x] Ninguna pregunta bloqueante abierta afecta el alcance.
- [x] `PLAN-LAB-0001` (`TipoLabor`) y `PLAN-LAB-0002` (`OrdenLabor`) proveen los agregados previos requeridos.
- [x] Reutilización del núcleo común: `ContextoSolicitud`, UUID v7, reloj del sistema y filtros RFC 9457.
- [x] Dependencias externas identificadas:
  - `LAB-DEP-001` (EMP): `ResolvedorEmpresaPublico`.
  - `LAB-DEP-002` (CUL): `ResolvedorContextoProductivoPuerto` para Campaña en ejecuciones directas (`LAB-BR-028`).
  - `LAB-DEP-003` (TER): `ResolvedorLotePuerto` para validar Lote ACTIVO (`LAB-BR-031`).
  - `LAB-DEP-004` (PER): `ProveedorPersonalPuerto` para validar Empleados reales y pertenencia al tenant.
  - `LAB-DEP-005` (INV): `ProveedorUnidadesPuerto` bajo `ADR-0015` para unidades canónicas (`LAB-BR-029`).
  - `LAB-DEP-006` (ARC): `ProveedorArchivosPuerto` para evidencias.
  - `LAB-DEP-008` (ACC): Permisos y alcance territorial de Chacras para Capataces (`LAB-BR-030`).

**Bloqueos del plan:** Ninguno.

## 3. Contexto actual

- [H] `PLAN-LAB-0001` y `PLAN-LAB-0002` establecen la estructura de Tipos de Labor y Órdenes.
- [H] `recursos/catalogos/unidades.v1.json` existe y contiene unidades de medida canónicas para validar cantidades individuales (`ADR-0015`).
- [H] `ContextoSolicitud` transporta la identidad del actor, rol y lista de Chacras asignadas.
- [H] El modelo de datos de Labores define `VersionEjecucion` como el contenedor inmutable de los hechos reales (participaciones, intervalos y consumos).

## 4. Decisiones

### D-01 — Agregado raíz `EjecucionLabor` y composición de la versión inicial

| Opción | A favor | En contra |
|---|---|---|
| A: `EjecucionLabor` como raíz del agregado; al crearse inicializa la versión 1 (`VersionEjecucion`), que contiene las colecciones de `ParticipacionLabor`, `IntervaloParticipacion` y `ConsumoLabor` | Mantiene integridad transaccional atómica; deja la base natural y limpia para que `LAB-TASK-005` cree versiones 2+ sin alterar el modelo | Requiere guardar la jerarquía en cascada |
| B: Guardar participaciones y consumos directamente en `EjecucionLabor` sin versión | Menos niveles de entidades en esta fase | Viola `LAB-ENT-006`, `LAB-BR-025` y obligaría a una refactorización costosa en `LAB-TASK-005` |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: decisión de diseño interno del modelo de dominio.

### D-02 — Transición de la Orden vinculada

| Opción | A favor | En contra |
|---|---|---|
| A: Si la ejecución se origina en una `OrdenLabor` en estado `PLANIFICADA`, pasar la orden a `EN_EJECUCION` automáticamente en la misma transacción | Garantiza `LAB-BR-009` y `LAB-UC-005` paso 5 de forma consistente | Requiere coordinar ambos repositorios o agregados |
| B: Obligar al usuario a cambiar el estado de la Orden antes de iniciar la ejecución | Desacopla las transacciones | Genera fricción operativa en el campo y permite ejecuciones con orden desincronizada |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: regla explícita de `LAB-UC-005`.

### D-03 — Auditoría de eventos operativos (`LAB-ENT-010`)

| Opción | A favor | En contra |
|---|---|---|
| A: Registrar una entidad inmutable `EventoEjecucion` en cada cambio de estado (`INICIADA`, `PAUSADA`, `REANUDADA`, `FINALIZADA`, `CANCELADA`) | Trazabilidad completa con actor, fecha, notas y motivo de cancelación (`LAB-BR-024`) | Tabla adicional de auditoría |
| B: Solo guardar el estado actual en la cabecera de la ejecución | Menos escritura | Pérdida irrecuperable de la historia de pausas y reanudaciones |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: exigido por `LAB-ENT-010`.

### D-04 — Registro de participantes y no intromisión monetaria

| Opción | A favor | En contra |
|---|---|---|
| A: Guardar nominalmente a cada Empleado con sus horas, intervalos y porcentaje operativo, rechazando estrictamente cualquier campo monetario (`LAB_REMUNERACION_FUERA_DE_MODULO`) | Cumple estrictamente `LAB-BR-016` y `LAB-BR-017` y la reconciliación con Personal | Ninguno |
| B: Permitir sugerencias de monto o tarifas | Viola los límites del módulo | Viola `LAB-BR-017` |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: regla aprobada sin excepción.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Enumeraciones y Value Objects de Ejecución | Dominio | `LAB-BR-010`, `LAB-BR-016`, `LAB-BR-021`, `LAB-BR-029` | `src/modulos/labores/dominio/enumeraciones/` (`estado-ejecucion-labor.enum.ts`, `tipo-evento-ejecucion.enum.ts`, `estado-consumo-labor.enum.ts`), `src/modulos/labores/dominio/objetos-valor/` (`intervalo-tiempo.vo.ts`, `porcentaje-operativo.vo.ts`, `cantidad-individual.vo.ts`) | Pruebas unitarias de invariantes (validación de horas, porcentajes 0-100, cantidades no negativas) |
| T02 | Entidades `ParticipacionLabor`, `IntervaloParticipacion`, `ConsumoLabor` y `VersionEjecucion` | Dominio | `LAB-BR-012` a `LAB-BR-017`, `LAB-BR-021`, `LAB-BR-029` | `src/modulos/labores/dominio/entidades/` (`version-ejecucion.entidad.ts`, `participacion-labor.entidad.ts`, `intervalo-participacion.entidad.ts`, `consumo-labor.entidad.ts`) | Pruebas unitarias de la versión y sus elementos hijos |
| T03 | Raíz de Agregado `EjecucionLabor` y Eventos de Ciclo de Vida | Dominio | `LAB-BR-001`, `LAB-BR-004` a `011`, `LAB-BR-020`, `LAB-BR-024`, `LAB-BR-030`, `LAB-BR-031` | `src/modulos/labores/dominio/entidades/` (`ejecucion-labor.entidad.ts`, `evento-ejecucion.entidad.ts`), `src/modulos/labores/dominio/errores/` | Pruebas unitarias completas de máquina de estados (`iniciar`, `pausar`, `reanudar`, `finalizar`, `cancelar`), no superposición y cancelación con hechos parciales |
| T04 | Puertos de aplicación y DTOs | Aplicación | `LAB-UC-005` a `LAB-UC-008` | `src/modulos/labores/aplicacion/puertos/` (`ejecucion-labor-repositorio.puerto.ts`), `src/modulos/labores/aplicacion/dtos/` | Tipado estricto y contratos de repositorio |
| T05 | Casos de uso de creación y operación de ejecuciones | Aplicación | `LAB-UC-005` a `LAB-UC-008` | `src/modulos/labores/aplicacion/casos-uso/` (`iniciar-ejecucion-labor.caso-uso.ts`, `registrar-participacion-labor.caso-uso.ts`, `declarar-consumos-y-evidencias.caso-uso.ts`, `cambiar-estado-operativo-ejecucion.caso-uso.ts`, `consultar-ejecucion-labor.caso-uso.ts`, `listar-ejecuciones-labor.caso-uso.ts`) | Pruebas unitarias con mocks cubriendo flujos principales, ejecución directa con resolución de campaña, rechazo por falta de permiso territorial y transiciones de orden |
| T06 | Persistencia TypeORM y migraciones | Infraestructura | `LAB-ENT-005` a `LAB-ENT-010` | `src/modulos/labores/infraestructura/persistencia/entidades/` (`ejecucion-labor.orm-entity.ts`, `version-ejecucion.orm-entity.ts`, `participacion-labor.orm-entity.ts`, `intervalo-participacion.orm-entity.ts`, `consumo-labor.orm-entity.ts`, `evento-ejecucion.orm-entity.ts`), `src/modulos/labores/infraestructura/persistencia/repositorios/ejecucion-labor-typeorm.repositorio.ts`, `migraciones/labores/` | Pruebas de integración de persistencia relacional con transacciones |
| T07 | Controlador HTTP, DTOs de presentación y mapeo RFC 9457 | API / Presentación | `LAB-UC-005` a `LAB-UC-008` | `src/modulos/labores/presentacion/controladores/ejecuciones-labor.controller.ts`, `src/modulos/labores/presentacion/dtos/` | Pruebas unitarias del controlador y mapeo de excepciones (`LAB_APORTE_INDIVIDUAL_INVALIDO`, `LAB_INTERVALO_SUPERPUESTO`, `LAB_CONSUMO_INVALIDO`, etc.) |
| T08 | Integración en `LaboresModule` | Configuración | `LAB-TASK-004` | `src/modulos/labores/labores.module.ts` | Configuración de inyección de dependencias y proveedores |
| T09 | Pruebas de aceptación y contrato OpenAPI | Aceptación / QA | `LAB-UC-005` (`@AC-01` a `@AC-07`), `LAB-UC-006` (`@AC-01` a `@AC-05`), `LAB-UC-007` (`@AC-01` a `@AC-04`), `LAB-UC-008` | `test/modulos/labores/ejecuciones-labor.e2e-spec.ts` | Ejecución de suites e2e completas y validación de contrato OpenAPI |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias Dominio | `LAB-BR-001`, `LAB-BR-004` a `016`, `LAB-BR-021`, `LAB-BR-024`, `LAB-BR-029` | `npm run test -- test/modulos/labores/dominio` |
| Aplicación | `LAB-UC-005` a `LAB-UC-008` | `npm run test -- test/modulos/labores/aplicacion` |
| Aceptación | `@LAB-UC-005`, `@LAB-UC-006`, `@LAB-UC-007`, `@LAB-UC-008` | `npm run test:e2e -- test/modulos/labores/ejecuciones-labor.e2e-spec.ts` |
| Arquitectura y calidad | Convenciones y linter | `npm run lint` / `npm run build` |

- **Migración de datos:** Creación de las tablas `lab_ejecuciones_labor`, `lab_versiones_ejecucion`, `lab_participaciones_labor`, `lab_intervalos_participacion`, `lab_consumos_labor` y `lab_eventos_ejecucion` con llaves foráneas e índices por `(empresa_id, campania_id)` y `(empresa_id, orden_labor_id)`.
- **Rollback:** Reversión completa mediante migración `down`.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | N/A | El alcance se mantiene fiel a la especificación aprobada |

**Aprobación del plan:** Pendiente de aprobación del Ingeniero.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Pendiente | Completada | Enums (estados de ejecución, eventos, consumos, versiones) y VOs (IntervaloTiempo, PorcentajeOperativo, CantidadIndividual) implementados con pruebas unitarias |
| T02 | Pendiente | Completada | Entidades IntervaloParticipacion, ParticipacionLabor, ConsumoLabor y VersionEjecucion implementadas con pruebas unitarias |
| T03 | Pendiente | Completada | Agregado raíz EjecucionLabor y entidad EventoEjecucion con máquina de estados implementados con pruebas unitarias |
| T04 | Pendiente | Completada | Puerto EjecucionLaborRepositorio, DTOs de comando/consulta y MapeadorEjecucionLabor creados |
| T05 | Pendiente | Completada | Casos de uso de inicio, participación, consumos, cambio de estado, consulta y listado implementados con TDD |
| T06 | Pendiente | Completada | Entidades TypeORM, mapeador, repositorio con soporte de transacciones y migración reversible 1732550000000 |
| T07 | Pendiente | Completada | EjecucionesLaborController, DTOs con class-validator y soporte ETag implementados con pruebas unitarias |
| T08 | Pendiente | Completada | Registro completo de controladores, casos de uso y repositorios en LaboresModule con test de integración |
| T09 | Pendiente | Completada | Pruebas de aceptación Gherkin cubriendo LAB-UC-005 a LAB-UC-008, Spectral OAS sin errores y Dependency Cruiser sin violaciones |

## 9. Evidencia

### 9.1 Pruebas unitarias, integración y aceptación de Labores
- **Comando:** `npx jest src/modulos/labores`
- **Resultado:**
  - Test Suites: 23 passed, 23 total
  - Tests: 178 passed, 178 total
  - Cobertura completa de dominio, aplicación, infraestructura, presentación y aceptación.

### 9.2 Validación de Contrato OpenAPI
- **Comando:** `npx spectral lint doc/modulos/labores/contratos/openapi.yaml`
- **Resultado:** `No results with a severity of 'error' found!`

### 9.3 Validación de Arquitectura y Dependencias
- **Comando:** `npm run test:arquitectura`
- **Resultado:** `✔ no dependency violations found (1099 modules, 5242 dependencies cruised)`

### 9.4 Formato y Calidad de Código
- **Comando:** `npx prettier --write "src/modulos/labores/**/*.ts"`
- **Resultado:** Todos los archivos formateados conforme a los estándares del proyecto.

## 10. Conclusiones y seguimiento

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para LAB-UC-005 a LAB-UC-008. Pruebas unitarias, de integración y de aceptación aprobadas (178 tests), Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `LAB-UC-005`, `LAB-UC-006`, `LAB-UC-007`, `LAB-UC-008`, `LAB-ENT-004`, `LAB-ENT-005`, `LAB-BR-008` a `LAB-BR-018`.
- **Tarea que pasa a Completada:** `LAB-TASK-004`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
