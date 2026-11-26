---
type: plan
id: PLAN-COS-0001
title: "Registrar y proveer hechos productivos individuales"
module: "COS"
task: COS-TASK-002
status: Cerrado
mode: mayor
created: 2026-11-25
updated: 2026-11-26
approved_by: "Lucas Parodi — 2026-11-25"
---

# PLAN-COS-0001 — Registrar y proveer hechos productivos individuales

## 1. Objetivo y alcance

- **Tarea:** `COS-TASK-002 — Registrar y proveer hechos productivos individuales`.
- **Implementa:** `COS-UC-001`, `COS-UC-002`, `COS-UC-003`.
- **Entidades vigentes incluidas:** `COS-ENT-001` (Hecho productivo individual), `COS-ENT-002` (Versión de hecho productivo), `COS-ENT-003` (Evento de hecho productivo).
- **Reglas cubiertas:** `COS-BR-001` (Pertenencia empresarial del hecho), `COS-BR-002` (Atribución productiva individual), `COS-BR-003` (Unidad canónica compatible), `COS-BR-004` (Historia de correcciones y anulaciones), `COS-BR-005` (Provisión exclusiva de hechos confirmados).
- **Requerimientos cubiertos:** `COS-REQ-001` (Registrar y confirmar cantidades individuales), `COS-REQ-002` (Corregir o anular hechos productivos), `COS-REQ-003` (Proveer cantidades productivas a Personal).
- **Resultado observable:**
  - Un Capataz o Administrador autenticado podrá registrar en campo cantidades productivas individuales asociadas a una Cosecha o producción de origen y atribuidas estrictamente a un único Empleado activo de la Empresa, quedando inicialmente en estado `NO_CONFIRMADO`.
  - Un Administrador podrá revisar y confirmar hechos (`CONFIRMADO`), habilitándolos para liquidación.
  - Un Administrador podrá rectificar cantidades confirmadas creando una nueva versión inmutable sin sobrescribir la anterior, o anular hechos sin eliminarlos, preservando obligatoriamente actor, fecha y motivo justificado.
  - El módulo `Personal` (`PER`) dispondrá de un puerto de consulta interno seguro y desacoplado (`ProveedorHechosProductivosPublico`) y endpoints de consulta para recuperar exclusivamente versiones confirmadas vigentes y trazabilidad de eventos sin importes monetarios para el cálculo `POR_PRODUCCION`.
- **No incluye:**
  - Registro de cosecha agronómica, Lotes/Chacras de `TER`, Implantaciones de `CUL`, Labores vinculadas de `LAB`, líneas de producto recolectado ni pesajes de báscula (`COS-TASK-003`).
  - Despacho directo a destino, remitos de transporte, salidas hacia terceros receptores, ingreso físico a existencias de `INV`, ni conciliación de mermas en destino (`COS-TASK-004`).
- **Contrato HTTP propuesto:** [doc/modulos/cosechas/contratos/openapi.yaml](file:///d:/Lucas/Varlok/APP_TAREFERO/APP_TAREFERO_API_REST_v3/doc/modulos/cosechas/contratos/openapi.yaml).

## 2. Preparación

- [x] Los ítems del alcance están `Aprobado`: `COS-BR-001` a `COS-BR-005`, `COS-REQ-001` a `COS-REQ-003`, `COS-UC-001` a `COS-UC-003`, `COS-ENT-001` a `COS-ENT-003`.
- [x] No existen preguntas bloqueantes abiertas para este alcance: `COS-Q-001` y `COS-Q-002` están respondidas (`COS-Q-003` y `COS-Q-004` afectan a `COS-TASK-004`).
- [x] `COS-DEP-001` (Empresas) dispone de `ResolvedorEmpresaPublico` implementado y exportado en `src/modulos/empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto.ts`.
- [x] `COS-DEP-002` (Personal) dispone de `VERIFICADOR_EMPLEADO_PUBLICO` y `VerificadorEmpleadoPublico` exportados en `src/modulos/personal/aplicacion/puertos/verificador-empleado-publico.puerto.ts` para verificar empleado activo y pertenencia de empresa.
- [x] `COS-DEP-003` (Identidad y acceso) y `ADR-0011` acuerdan que los permisos se identifican por ID de caso de uso (`COS-UC-001`, `COS-UC-002`); los decoradores `@RequierePermiso` y `@ContextoUsuario` están promovidos a `src/comun/presentacion/`.
- [x] `COS-DEP-004` (Unidades canónicas): En concordancia con `ADR-0015` y `doc/arquitectura.md` §6.2, se utiliza el catálogo transitorio compartido `recursos/catalogos/unidades.v1.json` para verificar la existencia canónica, código, símbolo y magnitud física de la unidad de medida.
- [x] Las capacidades transversales de `src/comun/` (UUID v7, reloj canónico, RFC 9457, paginación, decoradores HTTP, transacción e idempotencia) fueron identificadas para su reutilización obligatoria desde sus índices públicos.
- [x] Las decisiones D-01 a D-04 fueron analizadas y formuladas.

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] No existen `src/modulos/cosechas/` ni `migraciones/cosechas/`; el módulo de Cosechas se inicia en runtime desde esta tarea.
- [H] El contrato OpenAPI inicial se publica junto a este plan en `doc/modulos/cosechas/contratos/openapi.yaml`.
- [H] `src/modulos/personal/` exporta `VERIFICADOR_EMPLEADO_PUBLICO` y `PersonalModule` provee la implementación `AdaptadorVerificadorEmpleadoPublico`, permitiendo verificar que el `empleadoId` pertenece a la misma `empresaId` y está en estado `ACTIVO`.
- [H] `src/modulos/empresas/` exporta `ResolvedorEmpresaPublico` para verificar existencia y vigencia de la empresa multitenant.
- [H] `src/comun/dominio/index.ts` expone utilidades para UUID v7, reloj y fechas; `src/comun/aplicacion/index.ts` expone `ContextoSolicitud`, paginación, transacción e idempotencia; `src/comun/presentacion/index.ts` expone filtros de error RFC 9457, `@RequierePermiso`, `@IdempotencyKey` y `@ContextoUsuario`.
- [H] `doc/modulos/personal/personal.requerimientos.md` y `personal.task.md` definen que `PER-TASK-006` consume las cantidades individuales confirmadas de `COS` para liquidar `POR_PRODUCCION`, requiriendo un puerto público desacoplado.

## 4. Decisiones

### D-01 — Límites del agregado e inmutabilidad de versiones
- **Contexto:** `COS-ENT-001` identifica de forma estable el hecho productivo atribuido al empleado y origen; `COS-ENT-002` guarda las versiones numéricas (cantidad, unidad, estado) y `COS-ENT-003` audita las correcciones y anulaciones.
- **Opción A (Recomendada):** Una única raíz de agregado `HechoProductivo` que contiene su lista interna de `VersionHechoProductivo` y eventos de auditoría `EventoHechoProductivo`. La raíz encapsula los invariantes:
  - Crear hecho genera versión 1 en `NO_CONFIRMADO`.
  - Confirmar pasa la versión a `CONFIRMADO`.
  - Corregir crea una nueva versión secuencial `N+1` en `CONFIRMADO` y registra un `EventoHechoProductivo` de tipo `CORRECCION` con motivo obligatorio.
  - Anular marca la versión vigente como `ANULADO` y registra un `EventoHechoProductivo` de tipo `ANULACION` con motivo obligatorio, sin crear versión sustituta.
- **Opción B:** Manejar versiones y eventos como agregados independientes con repositorios separados.
- **Decisión:** Opción A. Garantiza consistencia transaccional y previene modificaciones concurrentes o violaciones al historial inmutable.

### D-02 — Mecanismo de provisión a Personal (`PER`)
- **Contexto:** `COS-UC-003` exige proporcionar a `PER` cantidades individuales confirmadas no anuladas e informar correcciones y anulaciones sin entregar importes monetarios. En el código actual, `PersonalModule` define el puerto consumidor `src/modulos/personal/aplicacion/puertos/servicio-hechos-cosechas.puerto.ts` (`SERVICIO_HECHOS_COSECHAS`, `ServicioHechosCosechasPuerto`).
- **Opción A (Recomendada):** Exportar en Cosechas el puerto canónico `PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO` (`ProveedorHechosProductivosPublico`) y proveer un adaptador compatible con `ServicioHechosCosechasPuerto` de `PersonalModule` que sustituya `adaptador-servicio-hechos-cosechas.simulado.ts`, más el endpoint HTTP REST en `openapi.yaml` para consultas generales.
- **Opción B:** Solo endpoint HTTP REST sin puerto público in-process.
- **Decisión:** Opción A. Sigue la arquitectura modular del monolito NestJS, asegura compatibilidad directa con `PersonalModule` sin romper la simulación previa y permite la liquidación real `POR_PRODUCCION`.

### D-03 — Validación de unidades canónicas
- **Contexto:** `COS-BR-003` prohíbe texto libre y exige validar identidad canónica, código, símbolo y magnitud física.
- **Opción A (Recomendada):** Consumir el catálogo transitorio `recursos/catalogos/unidades.v1.json` mediante un puerto de aplicación `ValidadorUnidadCanonica` con adaptador que lee el catálogo validado (conforme a `ADR-0015` de `CUL`).
- **Opción B:** Permitir cualquier string o hardcodear solo `KG`.
- **Decisión:** Opción A. Asegura compatibilidad con el diseño global del sistema sin introducir acoplamiento prematuro a un módulo `INV` aún no implementado.

### D-04 — Concurrencia optimista e idempotencia
- **Contexto:** Evitar confirmaciones o correcciones duplicadas por dobles clics o peticiones de red repetidas.
- **Opción A (Recomendada):** Usar el decorador `@IdempotencyKey` y el servicio transaccional de `src/comun/aplicacion`, combinado con verificación de versión de agregado para prevenir condiciones de carrera.
- **Decisión:** Opción A. Aplica el estándar de la plataforma Tarefero.

## 5. Tareas ejecutables (orden hexagonal)

```mermaid
flowchart TD
    T01["T01: Enumeraciones, VOs y Errores (Dominio)"] --> T02["T02: Entidades y Reglas de Negocio (Dominio)"]
    T02 --> T03["T03: Puertos y Modelos de Lectura (Aplicación)"]
    T03 --> T04["T04: Casos de Uso y Servicios (Aplicación)"]
    T04 --> T05["T05: Entidades TypeORM y Migración (Infraestructura)"]
    T05 --> T06["T06: Repositorios y Consultas TypeORM (Infraestructura)"]
    T06 --> T07["T07: Adaptadores Consumidores PER y Unidades (Infraestructura)"]
    T07 --> T08["T08: DTOs y Controladores HTTP REST (API)"]
    T08 --> T09["T09: Módulo NestJS CosechasModule y Composición"]
    T09 --> T10["T10: Pruebas de Aceptación Integrales E2E"]
```

### T01 — Dominio: Enumeraciones, objetos de valor y errores canónicos
- **Capa:** Dominio.
- **Acción:**
  - Crear directorio `src/modulos/cosechas/dominio/`.
  - Crear enumeraciones: `EstadoConfirmacionHecho` (`NO_CONFIRMADO`, `CONFIRMADO`, `ANULADO`) y `TipoEventoHecho` (`CORRECCION`, `ANULACION`).
  - Crear objetos de valor: `CantidadProductiva` (positivo > 0, decimal exacto), `UnidadMedidaSnapshot` (`unidadId`, `codigo`, `simbolo`, `magnitud`), `MotivoModificacion` (string no vacío, 3 a 500 caracteres).
  - Crear clases de error de dominio RFC 9457:
    - `ErrorTenantInvalidoException` (`COS_TENANT_INVALIDO`, 422)
    - `ErrorAtribucionIndividualInvalidaException` (`COS_ATRIBUCION_INDIVIDUAL_INVALIDA`, 422)
    - `ErrorUnidadHechoInvalidaException` (`COS_UNIDAD_HECHO_INVALIDA`, 422)
    - `ErrorHechoHistoricoInmutableException` (`COS_HECHO_HISTORICO_INMUTABLE`, 422 / 409)
    - `ErrorHechoNoConfirmadoException` (`COS_HECHO_NO_CONFIRMADO`, 422)
    - `ErrorHechoNoEncontradoException` (`COS_HECHO_NO_ENCONTRADO`, 404)
    - `ErrorEstadoHechoInvalidoException` (`COS_ESTADO_HECHO_INVALIDO`, 409)
- **Pruebas:** Unitarias para la validación de objetos de valor y excepciones canónicas.

### T02 — Dominio: Entidades de hecho productivo, versiones, eventos y reglas BR-001 a BR-005
- **Capa:** Dominio.
- **Acción:**
  - Implementar entidad interna `VersionHechoProductivo` (atributos de `COS-ENT-002`, número secuencial, inmutabilidad).
  - Implementar entidad interna `EventoHechoProductivo` (atributos de `COS-ENT-003`, tipo, actor, fecha, motivo).
  - Implementar raíz de agregado `HechoProductivo` (`COS-ENT-001`):
    - Fábrica estática `HechoProductivo.registrar(...)`: valida `COS-BR-001`, `COS-BR-002`, `COS-BR-003`, crea versión 1 en `NO_CONFIRMADO`.
    - Método `confirmar(actorCuentaId, reloj)`: valida que esté `NO_CONFIRMADO`, pasa a `CONFIRMADO` (`COS-BR-005`).
    - Método `corregir(nuevaCantidad, nuevaUnidad, actorCuentaId, motivo, reloj)`: valida `COS-BR-004`, crea versión `N+1` en `CONFIRMADO` y registra evento `CORRECCION`.
    - Método `anular(actorCuentaId, motivo, reloj)`: valida `COS-BR-004`, pasa versión vigente a `ANULADO` y registra evento `ANULACION`.
- **Pruebas:** Unitarias exhaustivas cubriendo cada tabla de ejemplos de `COS-BR-001`, `COS-BR-002`, `COS-BR-003`, `COS-BR-004` y `COS-BR-005`.

### T03 — Aplicación: Puertos y modelos de lectura
- **Capa:** Aplicación.
- **Acción:**
  - Crear puerto de repositorio: `RepositorioHechoProductivoPuerto` (`guardar`, `buscarPorId`, `buscarPorIdYEmpresa`).
  - Crear puerto de consulta / lectura: `ConsultaHechoProductivoPuerto` (`listarPaginado`, `obtenerDetallePorId`).
  - Crear puerto validador externo de empleado: `ValidadorEmpleadoCosechaPuerto` (para verificar empleado activo en la empresa).
  - Crear puerto validador externo de unidades: `ValidadorUnidadCanonicaPuerto` (para verificar unidad compatible).
  - Crear puerto público de provisión a liquidación: `ProveedorHechosProductivosPublico` (`obtenerHechosConfirmadosParaLiquidacion`) y su token de inyección.
  - Crear DTOs y modelos de lectura internos (`HechoProductivoDetalleDto`, `HechoConfirmadoLiquidacionDto`, etc.).

### T04 — Aplicación: Casos de uso y orquestación
- **Capa:** Aplicación.
- **Acción:**
  - Implementar `RegistrarHechoProductivoCasoUso` (`COS-UC-001`): orquesta validación de empresa, verificación de empleado activo, validación de unidad canónica, creación de agregado, guardado transaccional y clave de idempotencia.
  - Implementar `ConfirmarHechoProductivoCasoUso` (`COS-UC-001`): carga hecho por id y empresa, ejecuta confirmación y persiste.
  - Implementar `CorregirHechoProductivoCasoUso` (`COS-UC-002`): carga hecho, valida unidad, ejecuta corrección con motivo, persiste y audita.
  - Implementar `AnularHechoProductivoCasoUso` (`COS-UC-002`): carga hecho, ejecuta anulación con motivo, persiste y audita.
  - Implementar `ConsultarHechosProductivosCasoUso`: recupera listado paginado y detalle.
  - Implementar `ProveerHechosConfirmadosLiquidacionServicio` (`COS-UC-003`): implementa `ProveedorHechosProductivosPublico` filtrando exclusivamente hechos confirmados vigentes.
- **Pruebas:** Unitarias de aplicación con dobles de prueba (mocks/stubs) de repositorios y puertos colaboradores.

### T05 — Infraestructura: Entidades TypeORM y migración de base de datos
- **Capa:** Infraestructura.
- **Acción:**
  - Crear entidades TypeORM en `src/modulos/cosechas/infraestructura/persistencia/typeorm/entidades/`:
    - `HechoProductivoOrmEntity` (tabla `cos_hechos_productivos`): `id`, `empresa_id`, `origen_cosecha_produccion_id`, `empleado_id`, `creado_en`, `actualizado_en`.
    - `VersionHechoProductivoOrmEntity` (tabla `cos_versiones_hecho_productivo`): `id`, `empresa_id`, `hecho_productivo_id`, `numero`, `cantidad`, `unidad_id`, `unidad_codigo`, `unidad_simbolo`, `unidad_magnitud`, `estado_confirmacion`, `creado_en`.
    - `EventoHechoProductivoOrmEntity` (tabla `cos_eventos_hecho_productivo`): `id`, `empresa_id`, `hecho_productivo_id`, `version_afectada_id`, `version_sustituta_id`, `tipo`, `actor_cuenta_id`, `fecha`, `motivo`.
  - Crear migración TypeORM versionada en `migraciones/cosechas/` con índices compuestos (`empresa_id`, `empleado_id`, `estado_confirmacion`).
- **Pruebas:** Verificación de esquema y claves foráneas en base de datos PostgreSQL de test.

### T06 — Infraestructura: Repositorio TypeORM y consultas
- **Capa:** Infraestructura.
- **Acción:**
  - Implementar `AdaptadorRepositorioHechoProductivoTypeorm` cumpliendo `RepositorioHechoProductivoPuerto`.
  - Implementar `AdaptadorConsultaHechoProductivoTypeorm` cumpliendo `ConsultaHechoProductivoPuerto` con paginación canónica.
  - Mapeadores bidireccionales entre entidades de dominio y entidades ORM preservando inmutabilidad.
- **Pruebas:** De integración con repositorio TypeORM en memoria / test runner.

### T07 — Infraestructura: Adaptadores colaboradores (Personal y Unidades)
- **Capa:** Infraestructura.
- **Acción:**
  - Implementar `AdaptadorValidadorEmpleadoCosecha` inyectando `VERIFICADOR_EMPLEADO_PUBLICO` de `PersonalModule`.
  - Implementar `AdaptadorValidadorUnidadCanonica` leyendo y validando contra `recursos/catalogos/unidades.v1.json` (`ADR-0015`).
  - Implementar o enlazar el adaptador real para `SERVICIO_HECHOS_COSECHAS` de `PersonalModule` conectándolo con la consulta de hechos confirmados de Cosechas.
- **Pruebas:** De integración validando interacción con ambos colaboradores externos y gestión de casos donde el empleado no existe o está inactivo.

### T08 — Presentación / API: DTOs, validaciones y Controladores HTTP
- **Capa:** Presentación.
- **Acción:**
  - Crear DTOs de entrada y salida con validaciones de `class-validator` y `class-transformer` acordes al contrato `openapi.yaml`.
  - Implementar `HechosProductivosControlador` en `src/modulos/cosechas/presentacion/controladores/`:
    - `POST /api/v1/cosechas/hechos-productivos` (`operationId: registrarHechoProductivo`, `@RequierePermiso('COS-UC-001')`)
    - `POST /api/v1/cosechas/hechos-productivos/:id/confirmar` (`operationId: confirmarHechoProductivo`, `@RequierePermiso('COS-UC-001')`)
    - `POST /api/v1/cosechas/hechos-productivos/:id/corregir` (`operationId: corregirHechoProductivo`, `@RequierePermiso('COS-UC-002')`)
    - `POST /api/v1/cosechas/hechos-productivos/:id/anular` (`operationId: anularHechoProductivo`, `@RequierePermiso('COS-UC-002')`)
    - `GET /api/v1/cosechas/hechos-productivos` (`operationId: listarHechosProductivos`, `@RequierePermiso('COS-UC-001')`)
    - `GET /api/v1/cosechas/hechos-productivos/:id` (`operationId: obtenerHechoProductivo`, `@RequierePermiso('COS-UC-001')`)
    - `GET /api/v1/cosechas/hechos-productivos/confirmados-liquidacion` (`operationId: consultarHechosConfirmadosLiquidacion`, `@RequierePermiso('COS-UC-003')`)
- **Pruebas:** De controladores verificando mapeo de códigos de error RFC 9457 y cabeceras de respuesta.

### T09 — Módulo NestJS: CosechasModule y composición en AppModule
- **Capa:** Configuración y ensamble.
- **Acción:**
  - Crear `CosechasModule` en `src/modulos/cosechas/cosechas.module.ts` declarando controladores, proveedores, entidades TypeORM e importando `PersonalModule` y `EmpresasModule`.
  - Exportar `PROVEEDOR_HECHOS_PRODUCTIVOS_PUBLICO` para habilitar el consumo futuro por `PersonalModule` en `PER-TASK-006`.
  - Registrar `CosechasModule` en `src/app.module.ts`.
- **Pruebas:** Inicialización correcta del contenedor de inyección de dependencias de NestJS.

### T10 — Pruebas de aceptación integrales E2E (Gherkin)
- **Capa:** Verificación integral.
- **Acción:**
  - Implementar tests de aceptación E2E en `test/cosechas/`:
    - `@COS-UC-001 @AC-01`: Registro por Capataz y confirmación por Administrador.
    - `@COS-UC-001 @AC-02`: Rechazo de cantidad colectiva sin empleado (`COS_ATRIBUCION_INDIVIDUAL_INVALIDA`).
    - `@COS-UC-001 @AC-03`: Rechazo de unidad no canónica (`COS_UNIDAD_HECHO_INVALIDA`).
    - `@COS-UC-002 @AC-01`: Corrección mediante nueva versión inmutable con motivo.
    - `@COS-UC-002 @AC-02`: Anulación de hecho con motivo y verificación de auditoría.
    - `@COS-UC-003`: Provisión exclusiva de versiones confirmadas y no anuladas a Personal para liquidación.
- **Pruebas:** Ejecución y pase del 100% de la suite de aceptación.

## 6. Verificación y riesgos

- **Verificación:**
  - Pruebas unitarias de Dominio: Cobertura del 100% de las reglas `COS-BR-001` a `COS-BR-005`.
  - Pruebas de integración: Repositorios TypeORM y adaptadores de `Personal` y catálogo de unidades.
  - Pruebas E2E: Ejecución contra base de datos de test de los 6 escenarios Gherkin formales.
  - Coherencia OpenAPI: Validación de concordancia estricta de rutas, códigos HTTP y esquemas RFC 9457 entre `openapi.yaml` y los controladores implementados.
- **Riesgos y mitigaciones:**
  - *Riesgo:* Inconsistencia en la auditoría de versiones si falla la transacción. *Mitigación:* Toda creación de versión o evento se realiza dentro del mismo aggregate root y la misma transacción atómica de TypeORM.
  - *Riesgo:* Falta de sincronía con catálogo de unidades. *Mitigación:* Se utiliza el mismo archivo estático canónico `recursos/catalogos/unidades.v1.json` validado en `CUL`.

## 7. Tarea

- La tarea `COS-TASK-002` se vincula con este plan.
- Al ser aprobado este plan por el Ingeniero, la tarea pasa a estado `En curso`.

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | En sesión | Completada | Enumeraciones, VOs y errores canónicos RFC 9457 de Dominio con 100% de tests unitarios aprobados |
| T02 | En sesión | Completada | Raíz HechoProductivo, versiones, eventos y reglas BR-001 a BR-005 con 100% de tests unitarios aprobados |
| T03 | En sesión | Completada | Puertos de repositorio, consulta, validadores y proveedor público PER implementados |
| T04 | En sesión | Completada | Casos de uso de registro, confirmación, corrección, anulación y servicio PER con 100% de tests unitarios aprobados |
| T05 | En sesión | Completada | Entidades TypeORM y migración versionada de tablas cos_* creadas con índices y FKs |
| T06 | En sesión | Completada | Repositorios, consultas paginadas y mapeadores TypeORM con tests de mapeo aprobados |
| T07 | En sesión | Completada | Adaptadores para Personal (VERIFICADOR_EMPLEADO_PUBLICO) y unidades canónicas con 100% de tests aprobados |
| T08 | En sesión | Completada | DTOs y controladores HTTP REST según contrato OpenAPI con 100% de tests unitarios aprobados |
| T09 | En sesión | Completada | Ensamble CosechasModule y registro en AppModule con tests de inyección aprobados |
| T10 | En sesión | Completada | Pruebas de aceptación integrales E2E (Gherkin AC-01 a AC-03 y provisión PER) 100% aprobadas |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Pruebas del módulo Cosechas | PASS | `yarn test src/modulos/cosechas/` | 8 suites y 46 pruebas unitarias, de integración y aceptación aprobadas al 100% |
| Pruebas de aceptación E2E | PASS | `yarn test src/modulos/cosechas/pruebas/aceptacion/cosechas.aceptacion.spec.ts` | 6 escenarios formales Gherkin aprobados (@COS-UC-001 @AC-01 a @AC-03, @COS-UC-002 @AC-01 a @AC-02, @COS-UC-003) |
| Arquitectura de capas | PASS | `yarn test:arquitectura` | 0 violaciones detectadas por Dependency Cruiser (1061 módulos, 4949 dependencias) |
| Suite de regresión global | PASS | `yarn test` | 200 suites pasadas, 1544 pruebas totales pasadas en el monorepo |

## 10. Cierre

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para COS-UC-001, COS-UC-002 y COS-UC-003. Pruebas unitarias, de integración y de aceptación aprobadas, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `COS-UC-001`, `COS-UC-002`, `COS-UC-003`, `COS-BR-001`, `COS-BR-002`, `COS-BR-003`, `COS-BR-004`, `COS-BR-005`, `COS-ENT-001`, `COS-ENT-002`, `COS-ENT-003`, `COS-REQ-001`, `COS-REQ-002`, `COS-REQ-003`.
- **Tarea que pasa a Completada:** `COS-TASK-002`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.


