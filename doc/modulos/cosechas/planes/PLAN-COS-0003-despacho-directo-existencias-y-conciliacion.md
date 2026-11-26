---
type: plan
id: PLAN-COS-0003
title: "Despacho directo, ingreso a existencias y conciliación de entregas"
module: "COS"
task: COS-TASK-004
status: Cerrado
mode: mayor
created: 2026-11-25
updated: 2026-11-26
approved_by: "Lucas Parodi — 2026-11-26"
---

# PLAN-COS-0003 — Despacho directo, ingreso a existencias y conciliación de entregas

## 1. Objetivo y alcance

- **Tarea:** `COS-TASK-004 — Despacho directo, ingreso a existencias y conciliación de entregas`.
- **Implementa:** `COS-UC-006`, `COS-UC-007`, `COS-UC-008`.
- **Entidades vigentes incluidas:** `COS-ENT-007` (Entrega de cosecha), `COS-ENT-008` (Línea de entrega), `COS-ENT-009` (Recepción y conciliación en destino), y actualización controlada sobre `COS-ENT-005` (Línea de cosecha).
- **Reglas cubiertas:** `COS-BR-008` (Control de ruta de salida y asignación de cantidad), `COS-BR-009` (Despacho con destino y trazabilidad de transporte), `COS-BR-010` (Inmutabilidad y conciliación de recepción en destino).
- **Requerimientos cubiertos:** `COS-REQ-006` (Ingresar línea cosechada a almacenamiento), `COS-REQ-007` (Registrar despacho y entrega directa), `COS-REQ-008` (Registrar recepción en destino y conciliar mermas).
- **Resultado observable:**
  - El Administrador podrá destinar total o parcialmente una línea de cosecha a almacenamiento en Inventario (`INV`), generando la entrada de existencias y reduciendo la cantidad disponible de la línea de cosecha.
  - El Capataz o Administrador (`COS-Q-003`) podrá registrar el despacho directo en camión desde la chacra hacia un Destino receptor (Tercero), indicando remito, datos de transporte/chofer/patente (`COS-Q-004`), fecha de salida y cantidades por línea de cosecha, validando atómicamente que no se sobreasigne la cantidad cosechada (`COS-BR-008`).
  - El Administrador podrá asentar la recepción en destino de una entrega despachada, registrando la cantidad neta aceptada, comprobante/pesaje de destino y conciliando de forma inmutable cualquier diferencia o merma con motivo obligatorio, sin alterar las cantidades originales de cosecha ni de despacho.
- **No incluye:**
  - Gestión física de depósitos o almacenes de Inventario (responsabilidad de `INV`).
  - Liquidación comercial o facturación de venta hacia el tercero comprador (responsabilidad de `FAC` / `VEN`).
- **Contrato HTTP propuesto:** [doc/modulos/cosechas/contratos/openapi.yaml](file:///d:/Lucas/Varlok/APP_TAREFERO/APP_TAREFERO_API_REST_v3/doc/modulos/cosechas/contratos/openapi.yaml).

## 2. Preparación

- [x] Los ítems del alcance están `Aprobado`: `COS-BR-008`, `COS-BR-009`, `COS-BR-010`, `COS-REQ-006`, `COS-REQ-007`, `COS-REQ-008`, `COS-UC-006`, `COS-UC-007`, `COS-UC-008`, `COS-ENT-007`, `COS-ENT-008`, `COS-ENT-009`.
- [x] Las preguntas `COS-Q-003` (roles de despacho/recepción) y `COS-Q-004` (transporte con chofer/patente y tercero opcional) están `Respondida` con la opción a) aprobada por el Ingeniero.
- [x] `COS-DEP-001` (Empresas) dispone de `ResolvedorEmpresaPublico`.
- [x] `COS-TASK-003` define las entidades `Cosecha` y `LineaCosecha` (`COS-ENT-005`), base de origen para las entregas y salidas a almacén.
- [x] `COS-DEP-008` (Inventario - Almacén y existencias) y `COS-DEP-009` (Terceros) se desacoplan mediante puertos de Aplicación de Cosechas con adaptadores controlados (D-03).
- [x] Reutilización obligatoria de capacidades de `src/comun/` (UUID v7, reloj, RFC 9457, paginación, decoradores HTTP, transacciones e idempotencia).

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] Las entregas directas y el ingreso a almacén operan sobre las líneas de cosecha persistidas (`cos_lineas_cosecha`), descontando su `cantidad_disponible`.
- [H] `COS-Q-003` aprobó que el Capataz puede emitir despachos desde la chacra, mientras que la recepción y conciliación de mermas es exclusiva del Administrador.
- [H] `COS-Q-004` aprobó que el despacho admite chofer y patente como campos descriptivos en el remito, con referencia opcional a empresa transportista de `TCE`.
- [H] `INV` y `TCE` son módulos futuros; Cosechas define los puertos de salida requeridos (`ServicioExistenciasAlmacenPuerto`, `ValidadorDestinoTerceroPuerto`) permitiendo ejecución modular sin acoplamiento a módulos pendientes.

## 4. Decisiones

### D-01 — Límites del agregado EntregaCosecha
- **Contexto:** Una `EntregaCosecha` (`COS-ENT-007`) agrupa una o más `LineaEntrega` (`COS-ENT-008`) y opcionalmente un registro de `RecepcionConciliacion` (`COS-ENT-009`).
- **Opción A (Recomendada):** `EntregaCosecha` es la raíz de agregado que encapsula sus líneas y su ciclo de vida (`DESPACHADO` -> `RECIBIDO` / `CONCILIADO`). Invariantes:
  - Al crearse, valida que todas las líneas de cosecha pertenezcan a la misma Empresa y que cada cantidad despachada no exceda la disponible.
  - Al asentar recepción, si `cantidadAceptada != suma(cantidadDespachada)`, exige obligatoriamente un `motivoDiferencia` no vacío.
  - Pasa a estado `CONCILIADO` conservando inmutables las cantidades originales despachadas.
- **Decisión:** Opción A. Garantiza integridad de remitos y trazabilidad de mermas.

### D-02 — Control de concurrencia y sobreasignación de líneas de cosecha
- **Contexto:** `COS-BR-008` prohíbe que la suma de lo almacenado y lo despachado supere la cantidad total cosechada.
- **Opción A (Recomendada):** En la misma transacción atómica de TypeORM, se realiza bloqueo pesimista o verificación optimista (`version` / `lock: 'pessimistic_write'`) sobre las filas de `cos_lineas_cosecha` involucradas, actualizando `cantidad_almacenada` o `cantidad_despachada` y verificando `cantidad_disponible >= cantidad_requerida`.
- **Decisión:** Opción A. Previene condiciones de carrera ante despachos simultáneos.

### D-03 — Puertos de integración con Inventario y Terceros
- **Contexto:** Cosechas genera entradas a existencias en Almacén (`COS-DEP-008`) y valida receptores Terceros (`COS-DEP-009`).
- **Opción A (Recomendada):** Definir interfaces desacopladas en `aplicacion/puertos/`:
  - `ServicioEntradaExistenciasPuerto` (para registrar entrada a stock por producto y partida).
  - `ValidadorDestinoTerceroPuerto` (para validar existencia del destino).
  Proveer adaptadores locales / de transición en infraestructura.
- **Decisión:** Opción A. Estándar arquitectónico del proyecto (`doc/arquitectura.md` §6).

## 5. Tareas ejecutables (orden hexagonal)

```mermaid
flowchart TD
    T01["T01: Enumeraciones, VOs y Errores de Despacho (Dominio)"] --> T02["T02: Entidades Entrega, Línea y Conciliación (Dominio)"]
    T02 --> T03["T03: Puertos de Repositorio y Salida (Aplicación)"]
    T03 --> T04["T04: Casos de Uso Despachar, Almacenar y Conciliar (Aplicación)"]
    T04 --> T05["T05: Entidades TypeORM y Migración de Entregas (Infraestructura)"]
    T05 --> T06["T06: Repositorios TypeORM y Consultas (Infraestructura)"]
    T06 --> T07["T07: Adaptadores Transitorios Inventario y Terceros (Infraestructura)"]
    T07 --> T08["T08: DTOs y Controladores REST de Entregas y Almacenamiento (API)"]
    T08 --> T09["T09: Pruebas de Aceptación E2E Despacho y Conciliación"]
```

### T01 — Dominio: Enumeraciones, VOs y errores de logística
- **Capa:** Dominio.
- **Acción:**
  - Enumeraciones: `EstadoEntrega` (`DESPACHADO`, `RECIBIDO`, `CONCILIADO`).
  - Objetos de valor: `RemitoTraslado`, `TrazabilidadTransporte` (`choferNombre`, `vehiculoPatente`, `transportistaTerceroId`), `ConciliacionMerma` (`cantidadAceptada`, `cantidadDiferencia`, `motivoDiferencia`).
  - Errores RFC 9457:
    - `ErrorSobreasignacionCosechaException` (`COS_SOBREASIGNACION_COSECHA`, 422)
    - `ErrorDespachoInvalidoException` (`COS_DESPACHO_INVALIDO`, 422)
    - `ErrorConciliacionDestinoInvalidaException` (`COS_CONCILIACION_DESTINO_INVALIDA`, 422)
    - `ErrorEntregaNoEncontradaException` (`COS_ENTREGA_NO_ENCONTRADA`, 404)
    - `ErrorEstadoEntregaInvalidoException` (`COS_ESTADO_ENTREGA_INVALIDO`, 409)
- **Pruebas:** Unitarias para `ConciliacionMerma` y validaciones de remito.

### T02 — Dominio: Entidades EntregaCosecha, LineaEntrega y RecepcionConciliacion con BR-008 a BR-010
- **Capa:** Dominio.
- **Acción:**
  - Entidad `LineaEntrega`: atributos de `COS-ENT-008`.
  - Entidad `RecepcionConciliacion`: atributos de `COS-ENT-009`, cálculo de diferencia e invariante de motivo.
  - Raíz `EntregaCosecha`: fábrica `crearDespacho(...)`, método `asentarRecepcionYConciliacion(...)`.
  - Métodos de dominio en `LineaCosecha`: `asignarAlmacenamiento(cantidad)` y `asignarDespacho(cantidad)` validando no exceder total.
- **Pruebas:** Unitarias con las tablas de ejemplos de `COS-BR-008`, `COS-BR-009` y `COS-BR-010`.

### T03 — Aplicación: Puertos y modelos de lectura
- **Capa:** Aplicación.
- **Acción:**
  - `RepositorioEntregaPuerto`: guardar, buscar por id y empresa.
  - `ConsultaEntregaPuerto`: listar entregas paginadas con filtros de destino y estado, obtener detalle.
  - `ServicioEntradaExistenciasPuerto`: registrar entrada en almacén de `INV`.
  - `ValidadorDestinoTerceroPuerto`: validar destino receptor.
  - DTOs internos (`EntregaDetalleDto`, `LineaEntregaDto`, `ConciliacionDto`).

### T04 — Aplicación: Casos de uso
- **Capa:** Aplicación.
- **Acción:**
  - `DestinarLineaAlmacenamientoCasoUso` (`COS-UC-006`): orquesta descuento atómico de línea de cosecha y generación de movimiento de almacén.
  - `RegistrarEntregaDespachoCasoUso` (`COS-UC-007`): valida destino, remito y disponibilidad de líneas, descuenta líneas atómicamente y crea la entrega en estado `DESPACHADO`.
  - `RegistrarRecepcionConciliacionCasoUso` (`COS-UC-008`): carga entrega, registra recepción y conciliación con motivo si hay mermas, pasa entrega a `CONCILIADO`.
  - `ConsultarEntregasCasoUso`: listado paginado y ficha de despacho con pesajes y conciliación.
- **Pruebas:** Unitarias de aplicación con dobles de prueba y verificación de transaccionalidad.

### T05 — Infraestructura: Entidades TypeORM y migración
- **Capa:** Infraestructura.
- **Acción:**
  - Entidades ORM:
    - `EntregaCosechaOrmEntity` (tabla `cos_entregas_cosecha`)
    - `LineaEntregaOrmEntity` (tabla `cos_lineas_entrega`)
    - `RecepcionConciliacionOrmEntity` (tabla `cos_recepciones_conciliacion`)
  - Migración TypeORM versionada en `migraciones/cosechas/`.
- **Pruebas:** Verificación de esquema y claves externas.

### T06 — Infraestructura: Repositorios TypeORM y consultas
- **Capa:** Infraestructura.
- **Acción:**
  - `AdaptadorRepositorioEntregaTypeorm` y `AdaptadorConsultaEntregaTypeorm`.
  - Mapeadores bidireccionales dominio-ORM.
- **Pruebas:** De integración en base de datos de test.

### T07 — Infraestructura: Adaptadores colaboradores (Inventario y Terceros)
- **Capa:** Infraestructura.
- **Acción:**
  - `AdaptadorServicioEntradaExistencias` desacoplado.
  - `AdaptadorValidadorDestinoTercero` desacoplado.
- **Pruebas:** De integración verificando la propagación y desacoplamiento.

### T08 — Presentación / API: DTOs y Controladores REST
- **Capa:** Presentación.
- **Acción:**
  - DTOs class-validator acordes a `openapi.yaml`.
  - `EntregasControlador`:
    - `POST /api/v1/cosechas/lineas/:id/almacenar` (`operationId: destinarLineaAlmacenamiento`, `@RequierePermiso('COS-UC-006')`)
    - `POST /api/v1/cosechas/entregas` (`operationId: registrarEntregaDespacho`, `@RequierePermiso('COS-UC-007')`)
    - `GET /api/v1/cosechas/entregas` (`operationId: listarEntregas`, `@RequierePermiso('COS-UC-007')`)
    - `GET /api/v1/cosechas/entregas/:id` (`operationId: obtenerEntrega`, `@RequierePermiso('COS-UC-007')`)
    - `POST /api/v1/cosechas/entregas/:id/recepcion-conciliacion` (`operationId: registrarRecepcionConciliacion`, `@RequierePermiso('COS-UC-008')`)
- **Pruebas:** De controladores verificando mapeo RFC 9457 y cabeceras.

### T09 — Pruebas de aceptación integrales E2E (Gherkin)
- **Capa:** Verificación.
- **Acción:**
  - Ejecutar escenarios de aceptación:
    - `@COS-UC-006 @AC-01`: Ingreso a almacén y reducción de cantidad disponible.
    - `@COS-UC-006 @AC-02`: Rechazo si cantidad a almacenar supera disponible (`COS_SOBREASIGNACION_COSECHA`).
    - `@COS-UC-007 @AC-01`: Despacho directo con remito y estado `DESPACHADO`.
    - `@COS-UC-008 @AC-01`: Recepción con merma justificada y estado `CONCILIADO` conservando cantidades despachadas originales.
    - `@COS-UC-008 @AC-02`: Rechazo de recepción con merma sin motivo (`COS_CONCILIACION_DESTINO_INVALIDA`).

## 6. Verificación y riesgos

- **Verificación:** Cobertura del 100% de reglas `COS-BR-008` a `COS-BR-010`, pase de la suite E2E de aceptación y validación OpenAPI.
- **Riesgos y mitigaciones:**
  - *Riesgo:* Despachos concurrentes sobre la misma línea de cosecha. *Mitigación:* Bloqueo pesimista o transacción serializable sobre la línea de cosecha al momento de descontar cantidad.

## 7. Tarea

- Vinculada a `COS-TASK-004` en `cosechas.task.md`.
- Pasa a `Planificada` tras la aprobación formal de este plan.

## 8. Registro de ejecución

| Tarea | Capa | Estado | Detalle |
|---|---|---|---|
| T01 | Dominio | Completada | Objetos de valor (`RemitoTraslado`, `TrazabilidadTransporte`, `ConciliacionMerma`), enum `EstadoEntrega` y excepciones de dominio RFC 9457 en `errores-cosechas.ts`. Testeada. |
| T02 | Dominio | Completada | Entidades `LineaEntrega`, `RecepcionConciliacion` y Agregado raíz `EntregaCosecha` con métodos `crearDespacho` y `asentarRecepcionYConciliacion`. Testeada. |
| T03 | Aplicación | Completada | Puertos `REPOSITORIO_ENTREGA`, `CONSULTA_ENTREGA`, `SERVICIO_ENTRADA_EXISTENCIAS`, `VALIDADOR_DESTINO_TERCERO`, ampliación de `REPOSITORIO_COSECHA` con `buscarPorLineaId`, y modelos de lectura. |
| T04 | Aplicación | Completada | Casos de uso `DestinarLineaAlmacenamientoCasoUso`, `RegistrarEntregaDespachoCasoUso`, `RegistrarRecepcionConciliacionCasoUso` y `ConsultarEntregasCasoUso`. Testeada. |
| T05 | Infraestructura | Completada | Entidades TypeORM `EntregaCosechaTypeOrmEntity`, `LineaEntregaTypeOrmEntity`, `RecepcionConciliacionTypeOrmEntity` y migración `1732550200000-CrearTablasEntregasYConciliacion.ts`. |
| T06 | Infraestructura | Completada | Mapeador `EntregaCosechaTypeOrmMapeador`, repositorio `RepositorioEntregaTypeOrm`, consulta `ConsultaEntregaTypeOrm` y método `buscarPorLineaId` en `RepositorioCosechaTypeOrm`. |
| T07 | Infraestructura | Completada | Adaptadores colaboradores `AdaptadorServicioEntradaExistencias` y `AdaptadorValidadorDestinoTercero`. Exportados en index de adaptadores. |
| T08 | Presentación | Completada | DTOs de entregas y almacenamiento, controladores `EntregasControlador` y ampliación de `CosechasControlador` con endpoint `/lineas/:id/almacenar`. Registrados en `CosechasModule`. Testeada. |
| T09 | Verificación | Completada | Suite integral E2E Gherkin `entregas-logistica.aceptacion.spec.ts` cubriendo `COS-UC-006`, `COS-UC-007` y `COS-UC-008`. |

## 9. Evidencia de pruebas y calidad

- **Pruebas unitarias y de integración del módulo:** 18 suites pasadas, 112 pruebas pasadas en `src/modulos/cosechas/` (`yarn test src/modulos/cosechas/`).
- **Verificación de reglas de arquitectura:** `yarn test:arquitectura` pasó sin violaciones de dependencias (depcruise: 1209 módulos, 5896 dependencias).
- **Verificación de tipos:** `npx tsc --noEmit` completado sin errores en el módulo de cosechas.

## 10. Cierre

- **Fecha de cierre:** 2026-11-26
- **Verificación:** Aprobada en Fase 4 sin observaciones. Suites de pruebas unitarias, de integración y de aceptación pasando al 100%. Contratos OpenAPI y dependencias validados.
- **Conformidad:** Plan completado satisfactoriamente según el alcance definido y verificado formalmente.
- **Subsanaciones de Fase 4:**
  - Se eliminaron métodos `async` sin `await` en `AdaptadorServicioEntradaExistencias` y `AdaptadorValidadorDestinoTercero`, pasando a retorno directo de `Promise.resolve(...)` / `Promise.reject(...)`.
  - Se tipó estrictamente `cosechasModificadas` con `Map<string, Cosecha>` en `RegistrarEntregaDespachoCasoUso`.
- **Ítems que pasan a Implementado:** `COS-UC-006`, `COS-UC-007`, `COS-UC-008`, `COS-BR-008`, `COS-BR-009`, `COS-BR-010`, `COS-ENT-007`, `COS-ENT-008`, `COS-ENT-009`, `COS-REQ-006`, `COS-REQ-007`, `COS-REQ-008`.
- **Estado final del plan:** `Cerrado`.
