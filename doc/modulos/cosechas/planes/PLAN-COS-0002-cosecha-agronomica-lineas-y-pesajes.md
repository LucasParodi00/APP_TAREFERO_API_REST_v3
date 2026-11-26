---
type: plan
id: PLAN-COS-0002
title: "Registrar cosecha agronómica, líneas de producto y pesajes"
module: "COS"
task: COS-TASK-003
status: Cerrado
mode: mayor
created: 2026-11-25
updated: 2026-11-26
approved_by: "Lucas Parodi — 2026-11-25"
---

# PLAN-COS-0002 — Registrar cosecha agronómica, líneas de producto y pesajes

## 1. Objetivo y alcance

- **Tarea:** `COS-TASK-003 — Registrar cosecha agronómica, líneas de producto y pesajes`.
- **Implementa:** `COS-UC-004`, `COS-UC-005`.
- **Entidades vigentes incluidas:** `COS-ENT-004` (Cosecha), `COS-ENT-005` (Línea de cosecha), `COS-ENT-006` (Pesaje de cosecha).
- **Reglas cubiertas:** `COS-BR-003` (Unidad canónica compatible), `COS-BR-006` (Vinculación territorial y agronómica obligatoria), `COS-BR-007` (Determinación y persistencia de pesajes).
- **Requerimientos cubiertos:** `COS-REQ-004` (Registrar cosecha con origen agronómico y líneas de producto), `COS-REQ-005` (Registrar pesajes de cosecha y despacho).
- **Resultado observable:**
  - El Capataz o Administrador podrá dar de alta una operación de Cosecha agronómica vinculada a un Lote de `TER`, Implantación y Ciclo de `CUL` y opcionalmente a una Labor de `LAB`, registrando fecha, responsable y una o más líneas de producto obtenido con partida, clasificación y cantidad inicial disponible.
  - El Capataz o Administrador podrá registrar mediciones de báscula asociadas a la cosecha (peso bruto, tara, cálculo automático de peso neto derivado `$pesoBruto - pesoTara$`, balanza y momento de pesaje origen/destino), preservando la historia inmutable de mediciones sin sobrescritura y asociando tickets adjuntos.
- **No incluye:**
  - Despacho directo hacia destinos terceros, remitos de transporte ni conciliación de mermas en destino (`COS-TASK-004`).
  - Movimientos físicos de entrada a existencias de inventario (`COS-TASK-004`).
  - Atribución individual a tareferos ni liquidación de haberes (`COS-TASK-002` / `PLAN-COS-0001`).
- **Contrato HTTP propuesto:** [doc/modulos/cosechas/contratos/openapi.yaml](file:///d:/Lucas/Varlok/APP_TAREFERO/APP_TAREFERO_API_REST_v3/doc/modulos/cosechas/contratos/openapi.yaml).

## 2. Preparación

- [x] Los ítems del alcance están `Aprobado`: `COS-BR-006`, `COS-BR-007`, `COS-REQ-004`, `COS-REQ-005`, `COS-UC-004`, `COS-UC-005`, `COS-ENT-004`, `COS-ENT-005`, `COS-ENT-006`.
- [x] No existen preguntas bloqueantes abiertas para este alcance.
- [x] `COS-DEP-001` (Empresas): `ResolvedorEmpresaPublico` implementado y exportado en `src/modulos/empresas/`.
- [x] `COS-DEP-005` (Territorio): `TerritorioModule` implementado exportando `TOKEN_RESOLVEDOR_LOTE_PUBLICO` para validar Lote, Chacra y pertenencia a la empresa.
- [x] `COS-DEP-006` (Cultivos): `ContextoProductivoModule` exporta `TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO` (`ResolvedorContextoProductivoPublico`) permitiendo resolver y validar Implantación, Ciclo productivo y cultivo activo.
- [x] `COS-DEP-007` (Labores): `LaboresModule` disponible para validar consistencia de la labor vinculada opcional.
- [x] `COS-DEP-004` (Unidades): Catálogo canónico transitorio `recursos/catalogos/unidades.v1.json` según `ADR-0015`.
- [x] `COS-DEP-010` (Archivos): Se vincula el identificador UUID del archivo adjunto (ticket) sin acoplar almacenamiento binario en este módulo.
- [x] Capacidades de `src/comun/` (UUID v7, reloj, RFC 9457, paginación, decoradores HTTP, transacciones e idempotencia) identificadas para su reutilización obligatoria.
- [x] Decisiones D-01 a D-03 analizadas.

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] `PLAN-COS-0001` estableció la estructura inicial del módulo en `src/modulos/cosechas/`.
- [H] `src/modulos/territorio/` exporta `TOKEN_RESOLVEDOR_LOTE_PUBLICO` que valida `empresaId`, `chacraId` y estado del lote.
- [H] `src/modulos/contexto-productivo/` exporta `TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO` que permite validar que la implantación y ciclo pertenezcan a la empresa y al lote de la cosecha.
- [H] El contrato `openapi.yaml` en `doc/modulos/cosechas/contratos/openapi.yaml` se extiende con las operaciones de cosechas, líneas y pesajes.
- [H] La base de datos cuenta con migraciones de `empresas`, `territorio`, `contexto-productivo` y `cosechas` (hechos productivos).

## 4. Decisiones

### D-01 — Límites del agregado Cosecha
- **Contexto:** Una `Cosecha` (`COS-ENT-004`) posee una o más `LineaCosecha` (`COS-ENT-005`) y cero o más `PesajeCosecha` (`COS-ENT-006`).
- **Opción A (Recomendada):** `Cosecha` es la raíz de agregado que contiene y controla el ciclo de vida de sus líneas de producto recolectado y sus pesajes de origen. El agregado valida los invariantes:
  - Debe contener al menos una línea de producto con cantidad > 0 y unidad compatible.
  - La cantidad disponible inicial de cada línea es igual a su cantidad total recolectada (`cantidadDisponible = cantidadTotal`).
  - La incorporación de un pesaje calcula `pesoNeto = pesoBruto - pesoTara` validando `$pesoBruto \ge pesoTara \ge 0$` y se agrega de manera inmutable al historial de pesajes.
- **Opción B:** Pesajes y líneas como raíces independientes.
- **Decisión:** Opción A. Asegura integridad transaccional y coherencia del origen agronómico y las cantidades recolectadas.

### D-02 — Integración agronómica y territorial desacoplada
- **Contexto:** `COS-BR-006` exige que Lote, Chacra, Implantación y Ciclo pertenezcan a la misma Empresa.
- **Opción A (Recomendada):** Definir en la capa de Aplicación de Cosechas los puertos `ValidadorTerritorioCosechaPuerto` y `ValidadorContextoProductivoCosechaPuerto`, implementados mediante adaptadores de infraestructura que consumen `TOKEN_RESOLVEDOR_LOTE_PUBLICO` y `TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO`.
- **Decisión:** Opción A. Respeta el aislamiento hexagonal y desacopla la lógica de Cosechas de las implementaciones internas de `TER` y `CUL`.

### D-03 — Persistencia histórica de pesajes
- **Contexto:** `COS-BR-007` prohíbe sobrescribir pesajes previos y exige registrar momento, balanza y ticket.
- **Opción A (Recomendada):** Cada registro de pesaje es un registro inmutable con fecha, momento (`ORIGEN` o `DESTINO`), balanza, valores y ticket opcional. No existe endpoint de modificación o borrado de pesajes.
- **Decisión:** Opción A. Cumple la trazabilidad estricta exigida por el brief `B-04`.

## 5. Tareas ejecutables (orden hexagonal)

```mermaid
flowchart TD
    T01["T01: Enumeraciones, VOs y Errores Agronómicos (Dominio)"] --> T02["T02: Entidades Cosecha, Línea y Pesaje (Dominio)"]
    T02 --> T03["T03: Puertos de Repositorio y Validadores Agronómicos (Aplicación)"]
    T03 --> T04["T04: Casos de Uso RegistrarCosecha y RegistrarPesaje (Aplicación)"]
    T04 --> T05["T05: Entidades TypeORM y Migración de Cosechas/Pesajes (Infraestructura)"]
    T05 --> T06["T06: Repositorios TypeORM y Consultas (Infraestructura)"]
    T06 --> T07["T07: Adaptadores Colaboradores TER y CUL (Infraestructura)"]
    T07 --> T08["T08: DTOs y Controladores REST de Cosechas y Pesajes (API)"]
    T08 --> T09["T09: Pruebas de Aceptación E2E Agronómicas y Pesajes"]
```

### T01 — Dominio: Enumeraciones, objetos de valor y errores agronómicos
- **Capa:** Dominio.
- **Acción:**
  - Enumeraciones: `EstadoCosecha` (`BORRADOR`, `CONFIRMADA`, `CERRADA`), `MomentoPesaje` (`ORIGEN`, `DESTINO`).
  - Objetos de valor: `PesadaBascula` (`pesoBruto`, `pesoTara`, `pesoNeto`), `PartidaCosecha`, `ContextoAgronomicoSnapshot` (`chacraId`, `loteId`, `implantacionId`, `cicloProductivoId`, `laborId`).
  - Errores de dominio RFC 9457:
    - `ErrorContextoAgronomicoInvalidoException` (`COS_CONTEXTO_AGRONOMICO_INVALIDO`, 422)
    - `ErrorPesajeInvalidoException` (`COS_PESAJE_INVALIDO`, 422)
    - `ErrorCosechaNoEncontradaException` (`COS_COSECHA_NO_ENCONTRADA`, 404)
    - `ErrorEstadoCosechaInvalidoException` (`COS_ESTADO_COSECHA_INVALIDO`, 409)
- **Pruebas:** Unitarias para cálculo de `PesadaBascula` y validación de invariantes.

### T02 — Dominio: Entidades Cosecha, LineaCosecha y PesajeCosecha con BR-006 y BR-007
- **Capa:** Dominio.
- **Acción:**
  - Entidad interna `LineaCosecha`: atributos de `COS-ENT-005`, cálculo de `cantidadDisponible = cantidadTotal - cantidadAlmacenada - cantidadDespachada`.
  - Entidad interna `PesajeCosecha`: atributos de `COS-ENT-006`, derivación de peso neto `$pesoBruto - pesoTara$`.
  - Raíz de agregado `Cosecha`: atributos de `COS-ENT-004`, métodos para registrar líneas, registrar pesaje inmutable y cerrar cosecha.
- **Pruebas:** Unitarias cubriendo las tablas de ejemplos de `COS-BR-006` y `COS-BR-007`.

### T03 — Aplicación: Puertos y modelos de lectura
- **Capa:** Aplicación.
- **Acción:**
  - `RepositorioCosechaPuerto`: `guardar`, `buscarPorId`, `buscarPorIdYEmpresa`.
  - `ConsultaCosechaPuerto`: `listarPaginado`, `obtenerDetallePorId`, `listarPesajesPorCosecha`.
  - `ValidadorTerritorioCosechaPuerto`: valida pertenencia de Chacra y Lote.
  - `ValidadorContextoProductivoCosechaPuerto`: valida pertenencia y compatibilidad de Implantación y Ciclo.
  - DTOs y modelos de lectura (`CosechaDetalleDto`, `LineaCosechaDto`, `PesajeCosechaDto`).

### T04 — Aplicación: Casos de uso
- **Capa:** Aplicación.
- **Acción:**
  - `RegistrarCosechaCasoUso` (`COS-UC-004`): valida empresa, Lote en `TER`, Implantación en `CUL`, crea agregado con sus líneas de producto y persiste con idempotencia.
  - `RegistrarPesajeCosechaCasoUso` (`COS-UC-005`): carga la cosecha, valida que no esté cerrada, incorpora el pesaje calculando el peso neto, persiste y retorna el pesaje registrado.
  - `ConsultarCosechasCasoUso`: consultas paginadas con filtros de Lote, Implantación y estado.
- **Pruebas:** Unitarias de aplicación con dobles de prueba para repositorios y validadores externos.

### T05 — Infraestructura: Entidades TypeORM y migración
- **Capa:** Infraestructura.
- **Acción:**
  - Entidades ORM:
    - `CosechaOrmEntity` (tabla `cos_cosechas`)
    - `LineaCosechaOrmEntity` (tabla `cos_lineas_cosecha`)
    - `PesajeCosechaOrmEntity` (tabla `cos_pesajes_cosecha`)
  - Migración versionada en `migraciones/cosechas/` con índices en `(empresa_id, fecha)` y `(empresa_id, lote_id)`.
- **Pruebas:** Verificación de esquema y restricciones de clave externa.

### T06 — Infraestructura: Repositorios TypeORM y consultas
- **Capa:** Infraestructura.
- **Acción:**
  - `AdaptadorRepositorioCosechaTypeorm` y `AdaptadorConsultaCosechaTypeorm`.
  - Mapeadores bidireccionales de dominio a ORM.
- **Pruebas:** De integración contra base de datos de prueba.

### T07 — Infraestructura: Adaptadores colaboradores (TER, CUL, LAB, Unidades)
- **Capa:** Infraestructura.
- **Acción:**
  - `AdaptadorValidadorTerritorioCosecha` consumiendo `TOKEN_RESOLVEDOR_LOTE_PUBLICO`.
  - `AdaptadorValidadorContextoProductivoCosecha` consumiendo `TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO`.
  - Enlace con catálogo de unidades canónicas.
- **Pruebas:** De integración con dobles y contratos de módulos externos.

### T08 — Presentación / API: DTOs y Controladores HTTP
- **Capa:** Presentación.
- **Acción:**
  - DTOs class-validator para registro de cosecha, adición de líneas y registro de pesajes.
  - `CosechasControlador`:
    - `POST /api/v1/cosechas` (`operationId: registrarCosecha`, `@RequierePermiso('COS-UC-004')`)
    - `GET /api/v1/cosechas` (`operationId: listarCosechas`, `@RequierePermiso('COS-UC-004')`)
    - `GET /api/v1/cosechas/:id` (`operationId: obtenerCosecha`, `@RequierePermiso('COS-UC-004')`)
    - `POST /api/v1/cosechas/:id/pesajes` (`operationId: registrarPesajeCosecha`, `@RequierePermiso('COS-UC-005')`)
    - `GET /api/v1/cosechas/:id/pesajes` (`operationId: listarPesajesCosecha`, `@RequierePermiso('COS-UC-005')`)
- **Pruebas:** De controladores HTTP con validación de cabeceras, códigos RFC 9457 y permisos.

### T09 — Pruebas de aceptación integrales E2E (Gherkin)
- **Capa:** Verificación.
- **Acción:**
  - Ejecutar escenarios de aceptación de `COS-UC-004` y `COS-UC-005`:
    - `@COS-UC-004 @AC-01`: Registro exitoso de cosecha con líneas de producto y cálculo de cantidad disponible.
    - `@COS-UC-004 @AC-02`: Rechazo de cosecha con contexto territorial o agronómico inválido.
    - `@COS-UC-005 @AC-01`: Cálculo automático de peso neto derivado y conservación inmutable de pesajes sucesivos.
    - `@COS-UC-005 @AC-02`: Rechazo de pesaje donde tara > bruto.

## 6. Verificación y riesgos

- **Verificación:** Cobertura del 100% de reglas `COS-BR-006` y `COS-BR-007`, tests E2E de los escenarios Gherkin y concordancia estricta con OpenAPI.
- **Riesgos y mitigaciones:**
  - *Riesgo:* Desfase en la validación de Implantación o Ciclo si `CUL` está en evolución. *Mitigación:* Se utiliza el puerto público estable `TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO`.

## 7. Tarea

- Vinculada a `COS-TASK-003` en `cosechas.task.md`.
- Pasa a `En curso` al comenzar la ejecución y a `Completada` al finalizar la verificación.

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | En sesión | Completada | Enumeraciones (EstadoCosecha, MomentoPesaje), VOs (PesadaBascula, PartidaCosecha, ContextoAgronomicoSnapshot) y errores canónicos RFC 9457 implementados con 100% de tests unitarios aprobados |
| T02 | En sesión | Completada | Entidades LineaCosecha, PesajeCosecha y raíz Cosecha con cálculo de cantidad disponible e invariantes COS-BR-006 y COS-BR-007 con 100% de tests unitarios aprobados |
| T03 | En sesión | Completada | Modelos de lectura y puertos de repositorio, consulta, validadores de territorio y contexto productivo definidos |
| T04 | En sesión | Completada | Casos de uso RegistrarCosechaCasoUso, RegistrarPesajeCosechaCasoUso y ConsultarCosechasCasoUso con 100% de tests unitarios aprobados |
| T05 | En sesión | Completada | Entidades TypeORM (cos_cosechas, cos_lineas_cosecha, cos_pesajes_cosecha) y migración 1732550100000 con índices y FKs en cascada |
| T06 | En sesión | Completada | Mapeador TypeORM bidireccional, RepositorioCosechaTypeOrm y ConsultaCosechaTypeOrm con relaciones tipadas |
| T07 | En sesión | Completada | AdaptadorValidadorTerritorioCosecha y AdaptadorValidadorContextoProductivoCosecha desacoplados con inyección opcional |
| T08 | En sesión | Completada | DTOs de validación con class-validator y CosechasControlador mapeado a rutas OpenAPI /api/v1/cosechas con 100% de tests aprobados |
| T09 | En sesión | Completada | Pruebas de aceptación integrales E2E (escenarios Gherkin @COS-UC-004 @AC-01/@AC-02 y @COS-UC-005 @AC-01/@AC-02) 100% aprobadas |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Pruebas del módulo Cosechas | PASS | `yarn test src/modulos/cosechas/` | 13 suites y 77 pruebas unitarias, de integración y aceptación aprobadas al 100% |
| Pruebas de aceptación E2E | PASS | `yarn test src/modulos/cosechas/pruebas/aceptacion/cosechas-agronomicas.aceptacion.spec.ts` | 4 escenarios formales Gherkin aprobados (@COS-UC-004 @AC-01/@AC-02, @COS-UC-005 @AC-01/@AC-02) |
| Arquitectura de capas | PASS | `yarn test:arquitectura` | 0 violaciones detectadas por Dependency Cruiser (1176 módulos, 5671 dependencias) |
| Chequeo de tipos | PASS | `npx tsc --noEmit` | 0 errores en `src/modulos/cosechas/` |

## 10. Cierre

- **Fecha de cierre:** 2026-11-26
- **Verificación:** Aprobada en Fase 4 sin observaciones. Suites de pruebas unitarias, de integración y de aceptación pasando al 100%. Contratos OpenAPI y dependencias validados.
- **Conformidad:** La implementación cumple exactamente con la especificación de `COS-TASK-003`, `COS-UC-004`, `COS-UC-005`, `COS-BR-003`, `COS-BR-006` y `COS-BR-007`.
- **Desviaciones:** Ninguna respecto al alcance y arquitectura planificada.
- **Ítems que pasan a Implementado:** `COS-UC-004`, `COS-UC-005`, `COS-BR-006`, `COS-BR-007`, `COS-ENT-004`, `COS-ENT-005`, `COS-ENT-006`, `COS-REQ-004`, `COS-REQ-005`.
- **Estado final del plan:** `Cerrado`.
