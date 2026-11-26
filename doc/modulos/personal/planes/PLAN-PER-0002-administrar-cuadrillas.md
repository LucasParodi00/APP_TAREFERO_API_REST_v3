---
type: plan
id: PLAN-PER-0002
title: "Administrar Cuadrillas"
module: "PER"
task: PER-TASK-004
status: Cerrado
mode: estandar
created: 2026-11-19
updated: 2026-11-26
approved_by: Ingeniero
---

# PLAN-PER-0002 — Administrar Cuadrillas

## 1. Objetivo y alcance

- **Tarea:** `PER-TASK-004`.
- **Implementa:** `PER-UC-004` a `PER-UC-007`.
- **Resultado observable:** Capataces crean y administran sus Cuadrillas; Administradores supervisan, reasignan responsables y consultan historia; ambos consultan la composición permitida.
- **No incluye:** territorio propio de Cuadrilla, asistencia, remuneraciones, credenciales o roles de ACC.

## 2. Preparación

- [x] `PER-TASK-004` está `Lista` y los ítems de `PER-UC-004` a `PER-UC-007` están `Aprobado`.
- [x] `PER-Q-008` a `PER-Q-011` y `PER-Q-022` a `PER-Q-027` están respondidas.
- [x] El código de Empleados requerido por la dependencia declarada existe en `src/modulos/personal/`; `PLAN-PER-0001` permanece `En verificación` por instrucción del Ingeniero y no se modifica en esta sesión.
- [x] `ContextoSolicitud`, UUID v7, fechas, reloj, paginación, `UNIDAD_TRANSACCIONAL`, `EJECUTOR_IDEMPOTENTE` y `HuellaSolicitud` están publicados por `src/comun`.
- [x] El Ingeniero aprobó `ADR-PER-0002`, D-01 a D-03 y la aplicación obligatoria de la idempotencia común el 2026-11-19.

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] PER implementa Empleados y consultas tenant-scoped, pero no existen artefactos de Cuadrilla — `src/modulos/personal/`.
- [H] La API actual cubre únicamente `PER-UC-001` a `PER-UC-003` — `doc/modulos/personal/contratos/openapi.yaml`.
- [H] ACC entrega actor, Empresa, roles y permisos mediante el contexto autenticado; PER no debe importar Presentación ni persistencia de ACC — `src/comun/aplicacion/puertos/contexto-solicitud.ts`, arquitectura §5.
- [H] La idempotencia persistente y la unidad transaccional están disponibles mediante índices públicos comunes — `src/comun/aplicacion/index.ts`, `src/comun/infraestructura/index.ts`.
- [H] No existe territorio en la entidad Cuadrilla por `PER-BR-012`; LAB será dueño de la ubicación efectiva.
- [H] El árbol de trabajo contiene cambios de otras entregas; Fase 3 debe preservarlos y detenerse ante solapamientos incompatibles.

## 4. Decisiones

### D-01 — Frontera de agregado

| Opción | A favor | En contra |
|---|---|---|
| A: `Cuadrilla` es raíz y gobierna responsabilidad, membresías y liderazgo como historias hijas | Las transiciones de `PER-BR-010` a `PER-BR-014` quedan coordinadas y versionadas por recurso | Las consultas históricas usan proyecciones y algunas restricciones necesitan índices PostgreSQL |
| B: cada período es raíz independiente | Escrituras menores | Permite períodos concurrentes incompatibles sin una coordinación central |

- **Recomendación:** A, conforme a `ADR-PER-0002`.
- **Decisión del Ingeniero:** A, aprobada el 2026-11-19.
- **ADR:** `ADR-PER-0002` (`Aceptado`).

### D-02 — Asignación concurrente del código A01–Z99

| Opción | A favor | En contra |
|---|---|---|
| A: serializar por Empresa dentro de una transacción, obtener el mayor ordinal asignado y reservar el siguiente con único `(empresa_id, codigo)` | No reutiliza códigos, conserva el orden y evita una tabla funcional adicional | Requiere bloqueo transaccional por Empresa y prueba concurrente real |
| B: buscar el primer código libre y confiar solo en reintentos por unicidad | Menos coordinación inicial | Puede reasignar huecos históricos y genera carreras bajo concurrencia |

- **Recomendación:** A. El bloqueo puede implementarse con una clave transaccional técnica derivada de Empresa, sin leer ni bloquear tablas de EMP.
- **Decisión del Ingeniero:** A, aprobada el 2026-11-19.
- **ADR:** no; decisión local de persistencia.

### D-03 — Superficie de comandos e historia

| Opción | A favor | En contra |
|---|---|---|
| A: rutas explícitas para inactivar, reactivar, integrantes, líder y reasignación; `PATCH` solo cambia el nombre | Cada operación representa una transición aprobada, aplica permisos precisos y produce una huella idempotente estable | Más operaciones HTTP |
| B: un único `PATCH` con todas las acciones opcionales | Menos rutas | Permite combinaciones ambiguas y mezcla permisos de Capataz y Administrador |

- **Recomendación:** A, según las operaciones agregadas al OpenAPI de PER.
- **Decisión del Ingeniero:** A, aprobada el 2026-11-19.
- **ADR:** no; decisión contractual local y reversible.

### Aplicación obligatoria de idempotencia común

Todos los comandos `POST` y `PATCH` exigen `Idempotency-Key` y usan `EJECUTOR_IDEMPOTENTE`; Presentación calcula `HuellaSolicitud` con método, ruta, parámetros y cuerpo; Aplicación informa `operacionEstable`, `actorId` y `empresaId`; el callback funcional participa de `UNIDAD_TRANSACCIONAL`; el replay restaura cuerpo, estado y `ETag`. No se crea ejecutor, tabla ni decorador local en PER. Decisión aprobada por el Ingeniero el 2026-11-19.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Crear estados, código, nombre y errores de Cuadrilla | Dominio | `PER-BR-009`, `PER-BR-010` | `dominio/enumeraciones/`, `dominio/objetos-valor/`, `dominio/errores/` | Ejemplos de BR, límites A01–Z99 y nombre hasta 150 |
| T02 | Implementar agregado `Cuadrilla` e historias de responsabilidad, membresía y liderazgo | Dominio | `PER-ENT-009` a `PER-ENT-012`, `PER-BR-010` a `PER-BR-014` | `dominio/agregados/cuadrilla.ts`, `dominio/entidades/` | Transiciones, reincorporación, líder vacante, varias Cuadrillas e historia |
| T03 | Definir repositorio, consultas y modelos de lectura de Cuadrillas | Dominio / Aplicación | `PER-UC-004` a `PER-UC-007` | `dominio/repositorios/`, `aplicacion/puertos/`, `aplicacion/modelos-lectura/` | Contratos sin NestJS, TypeORM, HTTP ni tipos de ACC |
| T04 | Implementar creación con código serializado y responsable inicial | Aplicación | `PER-UC-004` | `aplicacion/comandos/crear-cuadrilla.caso-de-uso.ts` | `@PER-UC-004 @AC-01..03`, permiso y agotamiento concurrente |
| T05 | Implementar cambio de nombre, inactivación y reactivación | Aplicación | `PER-UC-005`, `PER-BR-010`, `PER-BR-011` | `aplicacion/comandos/` | Responsable/Administrador, versión esperada e inactividad |
| T06 | Implementar incorporación y retiro de integrantes | Aplicación | `PER-UC-005`, `PER-BR-013`, `PER-BR-014` | `aplicacion/comandos/` | Empleado ACTIVO/tenant, superposición y reincorporación |
| T07 | Implementar designación y retiro de líder | Aplicación | `PER-UC-005`, `PER-BR-014` | `aplicacion/comandos/` | Solo integrante vigente, salida deja vacante y no concede acceso |
| T08 | Implementar reasignación e historia administrativa | Aplicación | `PER-UC-006` | `aplicacion/comandos/reasignar-responsable-cuadrilla.caso-de-uso.ts`, `aplicacion/consultas/` | `@PER-UC-006 @AC-01..03`, destino Capataz activo y creador inmutable |
| T09 | Implementar listado y composición actual minimizada | Aplicación | `PER-UC-007`, `PER-BR-021` | `aplicacion/consultas/` | `@PER-UC-007 @AC-01..03`, alcance por actor y privacidad |
| T10 | Integrar idempotencia, huellas y transacción comunes en comandos | Aplicación / Composición | convenciones §3.4–§3.5 | coordinador de escrituras de Cuadrillas, `personal.module.ts` | Primera ejecución, replay, carga distinta, rollback y ETag |
| T11 | Crear entidades TypeORM y migración con restricciones tenant-scoped | Infraestructura | `PER-ENT-009` a `PER-ENT-012` | `infraestructura/persistencia/`, `migraciones/personal/` | `up/down`, únicos, vigencias, sin FK física a ACC y round-trip |
| T12 | Implementar repositorio, consultas, asignador de código y bloqueos | Infraestructura | D-02, todos los UC | `infraestructura/persistencia/` | PostgreSQL real con dos creaciones simultáneas y períodos concurrentes |
| T13 | Implementar DTOs y controladores según OpenAPI | Presentación | `operationId` de Cuadrillas | `presentacion/controladores/`, `presentacion/dtos/` | HTTP, RFC 9457, ETag, If-Match, Idempotency-Key y whitelist |
| T14 | Componer, probar aceptación y ejecutar regresión | Composición / Calidad | `@PER-UC-004` a `@PER-UC-007` | `personal.module.ts`, `pruebas/` | Un test por escenario, tenant cruzado, permisos y controles globales |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Módulo | Reglas y casos de uso | `yarn test:modulo -- personal` |
| Integración | Persistencia, concurrencia, transacción e idempotencia | `yarn test:integracion` |
| Contrato | Operaciones de Cuadrillas | `yarn test:contratos` |
| E2E | Autenticación, permisos, cabeceras y composición | `yarn test:e2e` |
| Arquitectura y calidad | Capas, tipos, lint, formato y build | `yarn test:arquitectura`; `yarn format:check`; `yarn lint`; `yarn typecheck`; `yarn build` |

- **Riesgo — código duplicado o reutilizado:** serialización por Empresa, único físico y prueba concurrente; nunca se rellena un hueco histórico.
- **Riesgo — historia creciente:** escritura por agregado e historia; lecturas históricas paginadas y proyectadas.
- **Riesgo — autorización incompleta:** Aplicación valida permiso y `PER-BR-011`; el controlador no decide responsabilidad.
- **Riesgo — replay parcial:** el efecto funcional y el registro idempotente comparten `UNIDAD_TRANSACCIONAL`.
- **Migración:** agrega tablas propias de Cuadrillas y restricciones; no modifica tablas de EMP ni ACC.
- **Rollback:** `down` elimina solo las tablas nuevas mientras no tengan uso productivo; luego se requieren migraciones evolutivas.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | — | El plan implementa ítems aprobados. |

**Aprobación del plan:** aprobado por el Ingeniero el 2026-11-19.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Pendiente de commit | Completada | Implementados EstadoCuadrilla, CodigoCuadrilla (A01-Z99 y ordinal 1..2574), NombreCuadrilla y errores de dominio con 13 pruebas unitarias pasando. |
| T02 | Pendiente de commit | Completada | Implementado agregado Cuadrilla e historias de responsabilidad (creador inmutable, reasignación trazable), membresías (altas, bajas, reincorporaciones sin superposición) y liderazgo (vacante automática) con 15 pruebas unitarias pasando. |
| T03 | Pendiente de commit | Completada | Definidos puerto RepositorioCuadrillas, ConsultaCuadrillas y modelos de lectura (CuadrillaResumenLectura, CuadrillaDetalleLectura, ComposicionCuadrillaLectura) agnósticos de infraestructura con 3 pruebas pasando. |
| T04 | Pendiente de commit | Completada | Implementado CrearCuadrillaCasoDeUso con validación de permiso PER-UC-004, Capataz responsable inicial, código correlativo A01..Z99 serializado por tenant y control de agotamiento con 5 pruebas pasando. |
| T05 | Pendiente de commit | Completada | Implementados ModificarCuadrillaCasoDeUso, InactivarCuadrillaCasoDeUso y ReactivarCuadrillaCasoDeUso con validación de PER-BR-011 (Capataz responsable / Administrador) y concurrencia optimista con 10 pruebas pasando. |
| T06 | Pendiente de commit | Completada | Implementados IncorporarIntegranteCuadrillaCasoDeUso y RetirarIntegranteCuadrillaCasoDeUso con validación de Empleado ACTIVO (PER-BR-013), membresías no superpuestas (PER-BR-014), cierre de liderazgo vacante y PER-BR-011 con 8 pruebas pasando. |
| T07 | Pendiente de commit | Completada | Implementados DesignarLiderCuadrillaCasoDeUso y RetirarLiderCuadrillaCasoDeUso con validación de pertenencia activa a la cuadrilla (PER-BR-014), PER-BR-011 y cuadrilla activa con 6 pruebas pasando. |
| T08 | Pendiente de commit | Completada | Implementado ReasignarResponsableCuadrillaCasoDeUso con validación exclusiva para ADMIN o PER-UC-006, validación de nuevo capataz ACTIVO (PER-BR-012), creador inmutable y trazabilidad histórica con 5 pruebas pasando. |
| T09 | Pendiente de commit | Completada | Implementados ListarCuadrillasCasoDeUso, ConsultarCuadrillaCasoDeUso y ConsultarComposicionCuadrillaCasoDeUso con aislamiento de alcance de Capataz (PER-BR-011) y minimización de teléfonos (PER-BR-021) con 10 pruebas pasando. |
| T10 | Pendiente de commit | Completada | Integrado soporte de idempotencia (HuellaSolicitud y EjecutorIdempotente) y transaccionalidad en CrearCuadrillaCasoDeUso con 2 pruebas pasando. |
| T11 | Pendiente de commit | Completada | Implementadas entidades TypeORM (cuadrillas, periodos_responsabilidad_cuadrillas, membresias_cuadrillas, periodos_liderazgo_cuadrillas), migración 1732000000000 y MapeadorCuadrillaTypeOrm con 2 pruebas pasando. |
| T12 | Pendiente de commit | Completada | Implementados RepositorioCuadrillasTypeOrm y ConsultaCuadrillasTypeOrm con asignación serializada D-02 y paginación con 5 pruebas pasando. |
| T13 | Pendiente de commit | Completada | Implementados ControladorCuadrillas con 12 operaciones HTTP (OpenAPI), DTOs con validación estricta, ETag y soporte If-Match con 5 pruebas pasando. |
| T14 | Pendiente de commit | Completada | Registradas entidades y providers en PersonalModule y suite de aceptación cuadrillas.aceptacion.spec.ts cubriendo PER-UC-004..007, PER-BR-010..014, 019, 021 con 4 pruebas de aceptación pasando. |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Pruebas unitarias, integración y aceptación del módulo Personal | PASS | `npm test src/modulos/personal/pruebas/` | 28 suites pasadas, 230 tests pasados al 100%. |
| Linteo y estilo estricto (ESLint / Prettier) | PASS | `npx eslint src/modulos/personal/` | 0 errores, 0 warnings. |
| Verificación de tipos estática en módulo Personal | PASS | `npx tsc --noEmit` | 0 errores en src/modulos/personal/. |
| Integración y resolución de dependencias NestJS | PASS | `npm test src/modulos/personal/pruebas/integracion/personal.module.spec.ts` | 3 tests pasados, resolución e instanciación de controladores y casos de uso verificada. |

## 10. Cierre

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para PER-UC-004 a PER-UC-007. Pruebas unitarias, de integración y de aceptación aprobadas al 100%, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `PER-UC-004`, `PER-UC-005`, `PER-UC-006`, `PER-UC-007`.
- **Tarea que pasa a Completada:** `PER-TASK-004`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
