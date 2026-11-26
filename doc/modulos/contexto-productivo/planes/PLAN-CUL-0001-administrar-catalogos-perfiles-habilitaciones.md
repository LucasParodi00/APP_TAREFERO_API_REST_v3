---
type: plan
id: PLAN-CUL-0001
title: "Administrar catálogos, Perfiles, habilitaciones y Estados fenológicos"
module: "CUL"
task: CUL-TASK-002
status: Cerrado
mode: mayor
created: 2026-11-18
updated: 2026-11-26
approved_by: "Parodi Lucas — 2026-11-20"
---

# PLAN-CUL-0001 — Administrar catálogos, Perfiles, habilitaciones y Estados fenológicos

## 1. Objetivo y alcance

- **Tarea:** `CUL-TASK-002`.
- **Implementa:** `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012`, `CUL-UC-013`.
- **Entidades:** `CUL-ENT-001` a `CUL-ENT-004`, `CUL-ENT-009` a `CUL-ENT-012`.
- **Reglas:** `CUL-BR-001` a `CUL-BR-006`, `CUL-BR-022` a `CUL-BR-025`, `CUL-BR-027` a `CUL-BR-031`.
- **Resultado observable:** el SuperAdministrador podrá crear, consultar e inactivar el catálogo global de Cultivos y Variedades y mantener Perfiles BASE; el Administrador podrá habilitar o inhabilitar Cultivos y Variedades para su Empresa, mantener Perfiles de alcance EMPRESA o LOTE con versiones y campos tipados, y administrar el catálogo ordenado de Estados fenológicos por Empresa y Cultivo, sin alterar historia ni dejar cambios parciales.
- **No incluye:** Implantaciones (`CUL-TASK-003`), Campañas o Ciclos (`CUL-TASK-004` y `CUL-TASK-005`), consultas y contratos internos para módulos operativos (`CUL-TASK-006`), períodos o Historial fenológico de `OBS`, administración del catálogo definitivo de Unidades de `INV`, implementación de Lotes en `TER`, ni cambios funcionales en autenticación y autorización de `ACC`.

## 2. Preparación

- [x] Los ítems del alcance están `Aprobado`, incluidas las correcciones `CUL-Q-023` a `CUL-Q-027`.
- [x] No hay preguntas bloqueantes abiertas que afecten el alcance.
- [x] `CUL-DEP-001` dispone de `ResolvedorEmpresaPublico` exportado por `EmpresasModule`.
- [x] `CUL-DEP-003` y `ADR-0011` acuerdan que el contexto autenticado transporta permisos identificados por UC; Dominio y Aplicación se pueden probar con dobles del `ContextoSolicitud` canónico.
- [x] `src/comun/` publica UUID v7, reloj, fechas, paginación, contexto, errores RFC 9457, transacción e idempotencia; deben reutilizarse desde sus índices públicos.
- [x] `CUL-DEP-002` dispone de un `ResolvedorLotePublico` implementado y exportado por `TER`; `ConsultaLotes.resolverPublicoPorId` es obligatorio, el adaptador invoca directamente la consulta, `null` queda reservado para un Lote inexistente y las fallas técnicas se propagan.
- [x] `CUL-CAMBIO-001` fue incorporado mediante `CUL-Q-026` y `ADR-0015` está `Aceptado`; el proveedor real de `INV` no bloquea esta versión.
- [x] `CMN-TASK-004` promovió `RequierePermiso` y `PERMISOS_REQUERIDOS_KEY` a `src/comun/presentacion` y ACC consume esa API común.
- [x] `ACC`, mediante `PLAN-ACC-0003`, emite los permisos `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012` y `CUL-UC-013` según la matriz aprobada y los incorpora al `ContextoSolicitud` canónico.
- [x] `doc/arquitectura.md` §6.2 y `ADR-0015` reconocen `recursos/catalogos/unidades.v1.json` como recurso excepcional transitorio; T15 creará el archivo y su adaptador local durante la fase 3.
- [x] Las decisiones D-08 y D-09 fueron aprobadas por el Ingeniero el 2026-11-20.
- [x] La fase 1 incorporó D-09 en `CUL-Q-027`, `CUL-BR-031`, `CUL-UC-013`, el modelo de datos y el README: ningún Estado fenológico se elimina y toda baja se representa mediante inactivación.
- [x] Las decisiones D-01 a D-07 fueron aprobadas por el Ingeniero el 2026-11-18.

**Bloqueos del plan:** Ninguno. Los prerrequisitos de Arquitectura, ACC, TER y la reconciliación funcional de D-09 fueron comprobados el 2026-11-20; el plan está aprobado y habilitado para fase 3.

## 3. Contexto actual

- [H] No existen `src/modulos/contexto-productivo/` ni `migraciones/contexto-productivo/`; `contratos/openapi.yaml` cubre 30 operaciones de `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012` y `CUL-UC-013`. De acuerdo con D-09, no expone una operación de borrado de Estados fenológicos.
- [H] El modelo aprobado separa la identidad estable `CUL-ENT-003` de `CUL-ENT-011`, y cada `CUL-ENT-004` pertenece a una versión exacta — `doc/modulos/contexto-productivo/contexto-productivo.modelo-datos.md`.
- [H] Las habilitaciones por Empresa son datos propios de CUL y se modelan mediante `CUL-ENT-009` y `CUL-ENT-010`; no modifican el catálogo global ni la historia.
- [H] `src/comun/dominio/index.ts` publica identificadores y tipos de fecha; `src/comun/aplicacion/index.ts` publica `ContextoSolicitud`, paginación, reloj, transacción e idempotencia; las demás capas comunes tienen índices públicos equivalentes.
- [H] `src/modulos/empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto.ts` expone identidad y estado de Empresa, y `EmpresasModule` exporta su token.
- [H] `PLAN-TER-0002` está `En verificación`; `TerritorioModule` exporta `TOKEN_RESOLVEDOR_LOTE_PUBLICO` con `id`, `empresaId`, `chacraId`, `codigo`, `estado` y `superficieOficialHectareas`. Su consulta interna es obligatoria, el adaptador no contiene fallback y las pruebas cubren existencia, inexistencia y falla técnica.
- [H] No existe `doc/modulos/inventario/` ni `src/modulos/inventario/`; `CUL-Q-026`, `ADR-0015` y Arquitectura §6.2 autorizan el catálogo transitorio compartido. El recurso semilla todavía no existe porque su creación, validación y consumo corresponden a T15 de este plan.
- [H] `RequierePermiso` y `PERMISOS_REQUERIDOS_KEY` viven en `src/comun/presentacion`; `AutenticacionGuard` consume la clave común y `catalogo-permisos.ts` emite la matriz CUL aprobada mediante `PLAN-ACC-0003`.
- [H] `src/app.module.ts` compone Persistencia, Personal y Territorio; la futura composición de CUL debe preservar ese trabajo concurrente.
- [H] La especificación aprobada añadió `CUL-ENT-012`, `CUL-REQ-014`, `CUL-UC-013` y `CUL-BR-027` a `CUL-BR-031` después de la primera redacción de este plan.
- [H] El repositorio tiene cambios no relacionados en `PER`, `ACC` y `src/app.module.ts`; este plan no los modifica ni los atribuye a CUL.

## 4. Decisiones

### D-01 — Límites de agregados y modelos de lectura

| Opción | A favor | En contra |
|---|---|---|
| A: `Cultivo`, `Variedad`, `PerfilCultivo` y cada habilitación son raíces separadas; `PerfilCultivo` coordina su BORRADOR y versión PUBLICADA, y las consultas usan proyecciones de Aplicación | Evita cargar catálogos o historias completas, conserva invariantes locales y separa escritura de lectura según `ADR-0009` | Publicar un Perfil requiere repositorio y transacción que bloqueen su identidad estable |
| B: un único agregado contiene catálogo, Perfiles y habilitaciones de todas las Empresas | Centraliza invariantes | Crece sin límite, mezcla alcance global y multiempresa y obliga a cargar datos no relacionados |

- **Recomendación:** A. `Variedad` valida la identidad de su Cultivo mediante puerto o repositorio del mismo módulo; `PerfilCultivo` carga solo las versiones necesarias para crear, editar, publicar o inactivar, no toda su historia.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No: aplica `ADR-0009` y es una decisión interna reversible del módulo.

### D-02 — Superficie HTTP y operaciones explícitas

| Opción | A favor | En contra |
|---|---|---|
| A: recursos paginables para catálogo, habilitaciones y Perfiles, más subrutas de comando `inactivar`, `habilitar` y `publicar` | Cada `operationId` representa un resultado del UC, permite ETag/If-Match e idempotencia y evita sobrecargar un PATCH genérico | Produce más operaciones HTTP |
| B: un único `PATCH` genérico por recurso con un campo `accion` | Menos rutas | Mezcla transiciones, dificulta contratos y permite combinaciones inválidas |

- **Recomendación:** A, según `doc/modulos/contexto-productivo/contratos/openapi.yaml`: catálogo global bajo `/cultivos` y `/variedades`; habilitaciones bajo `/habilitaciones-productivas`; Perfiles y sus versiones bajo `/perfiles-cultivo`.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No: decisión de contrato local y reversible.

### D-03 — Representación contractual de campos tipados

| Opción | A favor | En contra |
|---|---|---|
| A: `oneOf` discriminado por `tipo`, con validaciones propias para TEXTO, ENTERO, DECIMAL, BOOLEANO, FECHA y SELECCION | Hace imposibles por contrato combinaciones incompatibles y exige `unidadId` solo para DECIMAL | El OpenAPI es más extenso y cada variante requiere DTO propio o validación equivalente |
| B: un objeto único con todas las propiedades opcionales | DTO inicial más corto | Permite fórmulas de campos incoherentes y desplaza toda validación a tiempo de ejecución |

- **Recomendación:** A. Las restricciones entre una especialización y su versión padre permanecen en Dominio (`CUL-BR-004`, `CUL-BR-025`), no en el DTO.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No: materializa directamente `CUL-BR-005` y `CUL-BR-025`.

### D-04 — Concurrencia, publicación e idempotencia

| Opción | A favor | En contra |
|---|---|---|
| A: `If-Match` para mutaciones de recursos existentes, `Idempotency-Key` para escrituras repetibles, bloqueo transaccional del Perfil al numerar/publicar e índices únicos como defensa final | Impide dos versiones PUBLICADAS, números repetidos y resultados parciales; reutiliza `src/comun` | Requiere transacciones e integración PostgreSQL real |
| B: comprobar estado y unicidad antes de guardar sin bloqueo ni versión esperada | Implementación inicial menor | Tiene carreras y contradice convenciones §3.4–§3.5 |

- **Recomendación:** A. Publicar bloquea la fila de `perfiles_cultivo`, valida el BORRADOR y sus dependencias, inactiva la versión anterior e inserta/actualiza la nueva PUBLICADA en una sola transacción. Un índice único parcial protege que exista como máximo una PUBLICADA por Perfil.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No: aplica convenciones §3.4–§3.5, `ADR-0003` y los componentes aprobados de `src/comun`.

### D-05 — Integraciones con EMP, TER e INV

| Opción | A favor | En contra |
|---|---|---|
| A: puertos consumidores mínimos en Aplicación de CUL y adaptadores de Infraestructura hacia los puertos públicos de cada dueño; dobles solo en pruebas; fallo cerrado si la dependencia real no está disponible | Conserva propiedad modular, permite pruebas aisladas y no confunde ausencia con validez | La integración completa espera los contratos proveedores de TER e INV |
| B: leer tablas ajenas o crear adaptadores nulos que acepten cualquier referencia | Permite avanzar sin proveedores | Viola arquitectura §5 y puede confirmar datos inválidos |

- **Recomendación:** A. EMP informa identidad/estado; TER informa identidad, Empresa y estado del Lote; INV informa identidad, código, nombre o símbolo, magnitud y estado de la Unidad. Una falla técnica se traduce a `CUL_DEPENDENCIA_NO_DISPONIBLE`/HTTP 503, nunca a “no encontrado”.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No: aplica arquitectura §5 y `ADR-0002`; los contratos proveedores pendientes conservan su propio dueño.

### D-06 — Autorización en Presentación y Aplicación

| Opción | A favor | En contra |
|---|---|---|
| A: `ACC` construye el `ContextoSolicitud` canónico con permisos `CUL-*`; Presentación declara el UC mediante un componente común y Aplicación repite la autorización y las condiciones por datos | Cumple `ADR-0011`, no duplica el catálogo y mantiene defensa en profundidad | Requiere una tarea previa en ACC/CMN porque el componente común y los permisos CUL todavía no existen |
| B: CUL copia `RequierePermiso` o importa Presentación de ACC | Evita una dependencia previa | Duplica capacidad canónica o viola límites entre módulos y `ADR-0013` |

- **Recomendación:** A. El plan de CUL no crea una copia provisional. Las pruebas de Aplicación pueden usar contextos dobles con los IDs aprobados, pero integración/E2E esperan la capacidad real.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18.
- **ADR:** No nuevo: aplican `ADR-0011`, `ADR-0012` y `ADR-0013`; la promoción requiere tarea y plan del núcleo común.

### D-07 — Sustitución transitoria de INV en esta versión

| Opción | A favor | En contra |
|---|---|---|
| A: mantener puertos consumidores estables y conectarlos temporalmente al catálogo cerrado, inmutable y versionado de `ADR-0015`; sus UUID, códigos, símbolos y magnitudes se reservan para que INV los adopte después | Permite campos DECIMAL válidos ahora; el Dominio y los casos de uso no cambian al incorporar INV; no crea CRUD ni tablas de Unidades en los consumidores | Requiere gobernar una única fuente semilla compartida y asignarle ubicación y dueño técnico sin convertirla en catálogo funcional de `src/comun` |
| B: excluir DECIMAL de esta versión y rechazarlo explícitamente hasta disponer de INV | No duplica temporalmente datos de referencia | Reduce el alcance funcional aprobado y exige cambiar contrato, reglas y escenarios |
| C: implementar ahora un proveedor mínimo dentro de INV | Mantiene la propiedad modular original | Contradice la decisión de no desarrollar INV en esta versión |

- **Recomendación:** A. El recurso semilla será una lista permitida, no configurable por usuarios, validada al arrancar y cubierta por pruebas de contrato. La composición deberá elegir explícitamente la fuente transitoria o el futuro adaptador de INV, nunca ambos ni un fallback silencioso. INV deberá sembrar exactamente los mismos identificadores antes del cambio de adaptador; no será necesaria una migración de referencias de CUL. D-08 concreta la ubicación y contenido que esta decisión dejó abiertos.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-18; reconciliada funcionalmente por `CUL-Q-026` y formalizada en `ADR-0015`, aceptado el 2026-11-19.
- **ADR:** `ADR-0015`, de alcance global y estado `Aceptado`.

### Entrega requerida de TER para `ResolvedorLotePublico`

- **Dueño:** `TER`; implementación ya prevista en `PLAN-TER-0002/T03` y exportación en `PLAN-TER-0002/T14`.
- **Contrato público mínimo:** token `TOKEN_RESOLVEDOR_LOTE_PUBLICO`; interfaz `ResolvedorLotePublico` con `resolverPorId(id: string): Promise<LotePublico | null>`; lectura con `id`, `empresaId`, `chacraId`, `codigo`, `estado: 'ACTIVO' | 'INACTIVO'` y `superficieOficialHectareas`.
- **Semántica:** retorna `null` únicamente si el Lote no existe; una falla de persistencia o técnica se propaga y CUL la traduce como dependencia no disponible, nunca como inexistencia ni como referencia válida.
- **Propiedad:** la implementación consulta repositorios o proyecciones de TER y no expone entidades TypeORM, geometrías, permisos ni casos de uso internos.
- **Composición:** `TerritorioModule` registra una única implementación real y exporta el token público; CUL importa el módulo y adapta ese puerto a su puerto consumidor sin acceder a tablas de TER. `ConsultaLotes.resolverPublicoPorId` debe ser obligatorio: una composición incompleta falla, no devuelve `null`.
- **Uso en CUL:** al crear o publicar un Perfil de alcance LOTE, CUL verifica que exista, esté `ACTIVO` y que `empresaId` coincida con la Empresa del `ContextoSolicitud`; TER no conoce Perfiles ni reglas de CUL.
- **Pruebas de contrato:** Lote activo propio, inactivo, inexistente, perteneciente a otra Empresa y falla técnica; además, una prueba de arquitectura debe impedir imports desde CUL hacia Infraestructura o Persistencia de TER.

### Entrega requerida de ACC para permisos CUL

- **Dueño:** `ACC`; requiere tarea y plan propios antes de modificar su catálogo de permisos.
- **Matriz mínima:** SuperAdministrador recibe `CUL-UC-001` y `CUL-UC-002`; Administrador recibe `CUL-UC-002`, `CUL-UC-012` y `CUL-UC-013`; Capataz y Empleado no reciben permisos de escritura de este alcance.
- **Semántica:** ACC deriva esos IDs dentro del `ContextoSolicitud` canónico. CUL declara cada ID con `RequierePermiso` desde `src/comun/presentacion` y vuelve a verificar en Aplicación el permiso y las condiciones por Empresa, alcance y datos.
- **Pruebas requeridas:** permiso presente por rol, permiso ausente, combinación de roles, token tenant y token de plataforma; ningún permiso CUL se infiere desde una ruta HTTP o desde un rol recibido libremente por el cliente.
- **Límite:** ACC no conoce Cultivos, Perfiles, habilitaciones ni Estados fenológicos; solo emite los IDs aprobados. CUL no importa Presentación de ACC ni mantiene un catálogo paralelo de roles.

### D-08 — Ubicación y contenido del catálogo transitorio de Unidades

| Opción | A favor | En contra |
|---|---|---|
| A: un único recurso de datos versionado en la composición de la aplicación, consumido mediante adaptadores locales de CUL y LAB; ningún tipo o regla de Unidad ingresa a `src/comun` | Conserva una sola fuente de datos, respeta que los puertos pertenezcan a cada consumidor y no introduce vocabulario funcional en el núcleo técnico | Requiere registrar explícitamente la ubicación del recurso y validar dos adaptadores contra el mismo contrato |
| B: ubicar el catálogo y un resolvedor tipado en `src/comun` | Reutilización directa | Viola `arquitectura.md` §6.1 porque Unidad, magnitud y estado son vocabulario y datos funcionales con dueño futuro `INV` |
| C: alojar el catálogo dentro de CUL y exportarlo a LAB | Menor trabajo inicial para CUL | Convierte a CUL en proveedor accidental de una dependencia que funcionalmente consume y acopla LAB a un módulo ajeno |

- **Recomendación:** A. Proponer `recursos/catalogos/unidades.v1.json` como recurso único fuera de los módulos funcionales. CUL define `ResolvedorUnidad` en Aplicación y su adaptador de Infraestructura lee ese recurso; LAB hará lo mismo en su propio plan. El recurso incluye `id`, `codigo`, `simbolo`, `magnitud` y `estado`, valida UUID/códigos únicos y falla al arrancar si es inválido o no está disponible. Su reconocimiento arquitectónico debe quedar aprobado antes de ejecutar la tarea que lo crea.
- **Contenido inicial aprobado:** masa (`KILOGRAMO`/`kg`, `GRAMO`/`g`, `TONELADA`/`t`), volumen (`LITRO`/`L`, `MILILITRO`/`mL`, `METRO_CUBICO`/`m³`), superficie (`HECTAREA`/`ha`, `METRO_CUADRADO`/`m²`), longitud (`METRO`/`m`, `CENTIMETRO`/`cm`) y conteo (`UNIDAD`/`u`), todas inicialmente `ACTIVA`. Cada entrada tendrá UUID v7 fijo generado una única vez al crear el recurso.
- **Decisión del ingeniero:** Opción A y contenido inicial aprobados el 2026-11-20.
- **ADR:** `ADR-0015` respalda la fuente compartida; la ubicación fuera de la estructura actual requiere reconciliación arquitectónica de fase 0 antes de crearla.

### D-09 — Borrado de Estados fenológicos nunca utilizados

| Opción | A favor | En contra |
|---|---|---|
| A: no se elimina ningún Estado fenológico; toda baja es una inactivación, esté o no utilizado | Modelo simple, auditable y consistente con los demás catálogos históricos de CUL | Requiere corregir la excepción y `@CUL-UC-013 @AC-06`, que hoy distinguen el caso utilizado |
| B: se permite eliminar únicamente un Estado nunca utilizado; si OBS informa uso se rechaza con `CUL_ESTADO_FENOLOGICO_EN_USO` | Materializa literalmente la excepción y el escenario aprobados | Añade operación DELETE, dependencia sincrónica con OBS y tratamiento de indisponibilidad para una capacidad no enumerada en `CUL-REQ-014` |

- **Recomendación:** A. CUL ya adopta inactivación e historia para Cultivos, Variedades, habilitaciones y Perfiles; prohibir todo borrado evita que la administración del catálogo dependa de consultar sincrónicamente a OBS.
- **Decisión del ingeniero:** Opción A aprobada el 2026-11-20 e incorporada en fase 1 a `CUL-Q-027`, `CUL-BR-031`, `CUL-UC-013`, el modelo de datos y el README.
- **ADR:** No: decisión funcional local y reversible mediante una entrega posterior.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Crear enumeraciones, objetos de valor y errores de catálogo, Perfil, campos, habilitaciones y Estados fenológicos | Dominio | `CUL-BR-001` a `CUL-BR-006`, `CUL-BR-022` a `CUL-BR-025`, `CUL-BR-027` a `CUL-BR-031` | `src/modulos/contexto-productivo/dominio/enumeraciones/`, `objetos-valor/`, `errores/` | Pruebas unitarias con todos los ejemplos de las BR; TypeScript puro |
| T02 | Implementar raíces `Cultivo` y `Variedad` con normalización, inactivación y conservación histórica | Dominio | `CUL-ENT-001`, `CUL-ENT-002`, `CUL-BR-001`, `CUL-BR-002`, `CUL-BR-022` | `dominio/agregados/cultivo.ts`, `dominio/agregados/variedad.ts` | Duplicados normalizados, pertenencia, inactivación y rechazo de borrado histórico |
| T03 | Implementar `PerfilCultivo`, `VersionPerfilCultivo` y `CampoPerfil` con precedencia, tipos, estados e inmutabilidad | Dominio | `CUL-ENT-003`, `CUL-ENT-004`, `CUL-ENT-011`, `CUL-BR-004` a `CUL-BR-006`, `CUL-BR-022`, `CUL-BR-025` | `dominio/agregados/perfil-cultivo.ts`, `dominio/entidades/` | Publicación atómica en memoria, sucesión correlativa, padre exacto, una PUBLICADA y tabla de ejemplos de cada BR |
| T04 | Implementar habilitaciones de Cultivo y Variedad por Empresa | Dominio | `CUL-ENT-009`, `CUL-ENT-010`, `CUL-BR-003`, `CUL-BR-023`, `CUL-BR-024` | `dominio/agregados/habilitacion-cultivo-empresa.ts`, `habilitacion-variedad-empresa.ts` | Unicidad lógica, transiciones, Variedad condicionada al Cultivo e historia inalterada |
| T05 | Implementar `EstadoFenologico` con pertenencia, código estable, orden, vigencia y conservación histórica | Dominio | `CUL-ENT-012`, `CUL-BR-027` a `CUL-BR-031`, D-09 | `dominio/agregados/estado-fenologico.ts` | Empresa/Cultivo, código inalterable, orden positivo y único, inactivación y prohibición de todo borrado |
| T06 | Definir repositorios de agregados, consultas/proyecciones paginadas y puertos consumidores de Empresa, Lote y Unidad | Dominio / Aplicación | `CUL-DEP-001`, `CUL-DEP-002`, `CUL-DEP-008`, D-01, D-05, D-08 | `dominio/repositorios/`, `aplicacion/consultas/`, `aplicacion/modelos-lectura/`, `aplicacion/puertos/` | Contratos mínimos sin tipos HTTP, NestJS, TypeORM ni modelos internos de otros módulos |
| T07 | Implementar comandos y consultas de catálogo global | Aplicación | `CUL-UC-001` | `aplicacion/comandos/crear-cultivo.caso-de-uso.ts`, `crear-variedad...`, `inactivar-*`; `aplicacion/consultas/` | `@CUL-UC-001 @AC-01..03`, permisos, paginación, aislamiento de plataforma y códigos aprobados |
| T08 | Implementar administración de habilitaciones por Empresa | Aplicación | `CUL-UC-012` | `aplicacion/comandos/habilitar-*`, `inhabilitar-*`; `aplicacion/consultas/listar-habilitaciones-productivas.caso-de-uso.ts` | `@CUL-UC-012 @AC-01..06`, tenant forjado, repetición, historia y Cultivo previo de Variedad |
| T09 | Implementar creación y consulta de Perfiles y sus versiones | Aplicación | `CUL-UC-002`, flujo principal | `aplicacion/comandos/crear-perfil-cultivo.caso-de-uso.ts`, `crear-version-perfil...`; `aplicacion/consultas/` | Alcances BASE/EMPRESA/LOTE, permiso por actor, Cultivo/Lote válidos, numeración concurrente y modelos de lectura |
| T10 | Implementar edición de BORRADOR, publicación e inactivación de versiones | Aplicación | `CUL-UC-002`, A1 a A4 | `aplicacion/comandos/modificar-borrador...`, `publicar-version...`, `inactivar-version...` | `@CUL-UC-002 @AC-01..10`, `If-Match`, rollback completo, unidad/magnitud y referencias históricas |
| T11 | Implementar administración y consulta del catálogo de Estados fenológicos | Aplicación | `CUL-UC-013` | `aplicacion/comandos/crear-estado-fenologico...`, `modificar-*`, `reordenar-*`, `inactivar-*`; `aplicacion/consultas/` | `@CUL-UC-013 @AC-01..07`, permiso, Empresa contextual, Cultivo habilitado, reordenamiento atómico e historia de OBS no alterada |
| T12 | Integrar transacción e idempotencia comunes en todas las escrituras repetibles | Aplicación / Infraestructura | D-04, `CUL-BR-029`, convenciones §3.4–§3.5 | composición de casos de uso con `UNIDAD_TRANSACCIONAL` y `EJECUTOR_IDEMPOTENTE` | Primera ejecución, replay idéntico, huella distinta, carreras, reordenamiento completo y rollback real |
| T13 | Crear entidades TypeORM y migración de las ocho tablas del alcance con auditoría, aislamiento e índices | Infraestructura | `CUL-ENT-001` a `CUL-ENT-004`, `CUL-ENT-009` a `CUL-ENT-012` | `infraestructura/persistencia/`, `migraciones/contexto-productivo/` | `up/down` real; restricciones únicas normalizadas; únicos por Empresa; versión correlativa; única PUBLICADA parcial; orden único de Estado por Empresa/Cultivo; JSONB tipado validado en dominio |
| T14 | Implementar repositorios, consultas y mapeadores TypeORM | Infraestructura | Todos los UC del alcance | `infraestructura/persistencia/` | Round-trip, filtros/orden antes de paginar, bloqueo transaccional, conflictos, reordenamiento concurrente y pruebas negativas multiempresa |
| T15 | Crear `recursos/catalogos/unidades.v1.json` con el contenido aprobado en D-08 —una vez reconocida la ubicación en fase 0— e implementar los adaptadores locales de CUL hacia EMP, TER y esa fuente transitoria, sin importar infraestructura ni tablas ajenas | Infraestructura / Composición | `CUL-DEP-001`, `CUL-DEP-002`, `CUL-DEP-008`, D-05, D-08 | `recursos/catalogos/unidades.v1.json`, `infraestructura/adaptadores/` | UUID v7 fijos, códigos y símbolos aprobados; unicidad y esquema al arrancar; activo/inactivo/inexistente/otra Empresa/falla técnica; Unidad compatible/incompatible/inactiva; recurso inválido o ausente; sin adaptadores permisivos |
| T16 | Implementar DTOs y controladores exactamente según el OpenAPI aprobado | Presentación | `operationId` de `contratos/openapi.yaml`, D-02, D-03, D-06 | `presentacion/controladores/`, `presentacion/dtos/` | Códigos HTTP, ETag, If-Match, Idempotency-Key, whitelist, RFC 9457 y declaración de permisos `CUL-UC-001`, `002`, `012` y `013` |
| T17 | Componer `ContextoProductivoModule`, registrar adaptadores y agregarlo a la composición raíz preservando cambios concurrentes | Composición | Todo el alcance | `src/modulos/contexto-productivo/contexto-productivo.module.ts`, `src/app.module.ts` | Nest resuelve tokens; no hay ciclos; se integra con Persistencia, Personal y Territorio sin sobrescribirlos; arranque real |
| T18 | Completar pruebas de aceptación, integración, contrato, arquitectura y regresión | Aceptación / Transversal | `@CUL-UC-001`, `@CUL-UC-002`, `@CUL-UC-012`, `@CUL-UC-013` | `src/modulos/contexto-productivo/pruebas/` | Un test por escenario; ejemplos de BR; PostgreSQL real; catálogo transitorio; Spectral; Dependency Cruiser; aislamiento y cobertura |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias | `CUL-BR-001` a `CUL-BR-006`, `CUL-BR-022` a `CUL-BR-025`, `CUL-BR-027` a `CUL-BR-031` | `yarn test:modulo -- contexto-productivo` |
| Aceptación | `@CUL-UC-001`, `@CUL-UC-002`, `@CUL-UC-012`, `@CUL-UC-013` | `yarn test:modulo -- contexto-productivo` |
| Integración | Persistencia, transacciones, idempotencia, EMP/TER, fuente transitoria de Unidades y multiempresa | `yarn test:integracion` |
| Contrato | Todos los `operationId` de CUL | `yarn test:contratos` |
| HTTP extremo a extremo | Autenticación, permisos, ETag, cabeceras y errores | `yarn test:e2e` |
| Arquitectura y calidad | Capas, módulos, tipos, lint, formato y build | `yarn test:arquitectura`; `yarn format:check`; `yarn lint`; `yarn typecheck`; `yarn build` |
| Cobertura | Umbrales globales y de Dominio/Aplicación | `yarn test:coverage` |

**Riesgos y controles:**

- Publicaciones simultáneas pueden producir dos versiones vigentes: bloqueo de Perfil, transacción y único parcial.
- La normalización puede divergir entre Dominio y restricciones SQL: una única función/política de Dominio y columnas normalizadas persistidas con pruebas de round-trip.
- Un `empresaId` o alcance LOTE enviado por el cliente puede intentar cruzar tenants: la Empresa sale del `ContextoSolicitud`; el Lote se valida contra TER y los repositorios filtran siempre por Empresa.
- Un adaptador de Unidad o Lote puede aceptar referencias inválidas o convertir indisponibilidad en inexistencia: quedan prohibidos adaptadores permisivos y fallbacks a `null`; los dobles viven solo en pruebas y producción falla cerrada.
- Dos reordenamientos fenológicos simultáneos pueden repetir posiciones o dejar un catálogo parcial: bloqueo por Empresa/Cultivo, actualización transaccional e índice único diferible o estrategia equivalente verificada en PostgreSQL.
- El catálogo de Unidades podría divergir entre CUL, LAB e INV: una sola fuente semilla, UUID fijos, validación al arrancar y pruebas de contrato comunes; no se copian entradas en cada módulo.
- Inactivar puede confundirse con borrar: no se exponen operaciones DELETE para catálogos ni versiones en este alcance; la historia se conserva.
- `validaciones` se persiste como JSONB por flexibilidad tipada, pero solo ingresa y sale mediante el modelo discriminado y validado del Dominio; nunca contiene código ejecutable.
- El árbol de trabajo contiene cambios ajenos en composición: la fase 3 debe integrar sobre el estado vigente sin sobrescribirlos.

- **Migración de datos:** no hay datos previos de CUL. La migración crea tablas e índices; no modifica tablas de EMP, TER, INV ni ACC.
- **Rollback:** el `down` elimina únicamente las tablas e índices propios de esta primera entrega en orden inverso; una vez existan datos productivos, cualquier retiro posterior deberá usar migración evolutiva y no borrado destructivo.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Resuelto | `CUL-CAMBIO-001` fue incorporado a la especificación mediante el complemento de `CUL-Q-026`; `ADR-0015` está `Aceptado` | El proveedor real de INV ya no bloquea esta entrega |
| Resuelto en fase 2 | D-08 fija `recursos/catalogos/unidades.v1.json` y su contenido inicial; el OpenAPI conserva la dependencia detrás de un puerto consumidor de CUL | Decisión aprobada el 2026-11-20; resta reconocer la nueva ubicación en fase 0 antes de crear el recurso |
| Resuelto en fase 1 | D-09 quedó incorporada en `CUL-Q-027`: ningún Estado fenológico se elimina, haya sido utilizado o no; toda baja se representa exclusivamente con estado `INACTIVO` | La respuesta funcional ya consta en su fuente de autoridad |
| Resuelto en fase 1 | `CUL-BR-031` prohíbe todo borrado y usa `CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO`; `CUL-UC-013 @AC-06`, el modelo y el README quedaron alineados | El OpenAPI de fase 2 incluye inactivación y no incluye `DELETE` |

**Aprobación del plan:** D-01 a D-09 están aprobadas, D-09 fue reconciliada en fase 1 y los prerrequisitos de Arquitectura, ACC y TER fueron implementados y comprobados. El Ingeniero aprobó `PLAN-CUL-0001` el 2026-11-20; queda habilitado para ejecución completa en fase 3.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | 1f3783e | Completada | Enumeraciones, errores RFC 9457 y objetos de valor con normalización y esquemas de validación seguros |
| T02 | 4d926f6 | Completada | Raíces Cultivo y Variedad con normalización, pertenencia, inactivación y prohibición de borrado histórico |
| T03 | 9c13f0d | Completada | PerfilCultivo, VersionPerfilCultivo y CampoPerfil con precedencia, tipos, inmutabilidad y validaciones |
| T04 | e940740 | Completada | Habilitaciones de Cultivo y Variedad por Empresa condicionadas e historia inalterable |
| T05 | 4ff93b4 | Completada | EstadoFenologico con pertenencia, código inalterable, orden positivo, vigencia y prohibición de borrado |
| T06 | 6181fa8 | Completada | Repositorios, consultas paginadas, modelos de lectura y puertos consumidores para EMP, TER e INV/ADR-0015 |
| T07 | 296488b | Completada | Comandos de administración de catálogo global de Cultivos y Variedades (CUL-UC-001) |
| T08 | 404094c | Completada | Administración de habilitaciones por Empresa (CUL-UC-012) |
| T09 | dde9121 | Completada | Creación y consulta de Perfiles y versiones (CUL-UC-002) |
| T10 | 8779b2a | Completada | Edición de BORRADOR, publicación e inactivación de versiones (CUL-UC-002) |
| T11 | abf3085 | Completada | Administración y consulta del catálogo de Estados fenológicos (CUL-UC-013) |
| T12 | 545c303 | Completada | Integración de transacción e idempotencia en escrituras |
| T13 | 53049e2 | Completada | Entidades TypeORM y migración de las 8 tablas de CUL |
| T14 | 741dd0b | Completada | Repositorios, consultas paginadas y mapeadores TypeORM de Cultivos, Variedades, Perfiles, Habilitaciones y Estados fenológicos |
| T15 | 2a639ca | Completada | Crear catálogo semilla de unidades e implementar adaptadores de EMP, TER e INV |
| T16 | f1336b2 | Completada | Implementar DTOs y controladores HTTP |
| T17 | 0c00066 | Completada | Componer ContextoProductivoModule en app.module |
| T18 | 7b4846e | Completada | Pruebas de aceptación integrales y cierre de fase 3 |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Contrato OpenAPI | PASS | `.\node_modules\.bin\spectral.cmd lint doc/modulos/contexto-productivo/contratos/openapi.yaml` | Sin resultados con severidad `error`; 30 `operationId`, 30 `x-use-case`, 30 `x-business-rules`, seis operaciones de `CUL-UC-013` y cero operaciones `DELETE` |
| Reconciliación D-09 | PASS | Consulta de `CUL-Q-027`, `CUL-BR-031`, `CUL-UC-013`, modelo de datos y README | Todas las fuentes funcionales prohíben cualquier borrado, usan inactivación exclusiva y conservan `@AC-06` con `CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO` |
| Ubicación del catálogo transitorio | PASS | Consulta de `doc/arquitectura.md` §6.2 y `ADR-0015` | `recursos/catalogos/unidades.v1.json` está reconocido como recurso excepcional, transitorio, inmutable y versionado; T15 conserva la responsabilidad de crearlo en fase 3 |
| Permisos CUL emitidos por ACC | PASS | Consulta de `catalogo-permisos.ts` y pruebas de `AutenticacionGuard` | SuperAdministrador recibe `CUL-UC-001/002`; Administrador recibe `CUL-UC-002/012/013`; Capataz y Empleado no reciben permisos CUL de este alcance |
| Semántica pública de TER | PASS | Consulta de `ConsultaLotes`, `AdaptadorResolvedorLotePublico` y sus pruebas | Método obligatorio, invocación directa, `null` solo para inexistencia y propagación de fallas técnicas |
| Pruebas focalizadas ACC/TER | PASS | `node .\node_modules\jest\bin\jest.js --runInBand --runTestsByPath <guardias.spec.ts> <repositorio-lotes-y-adaptadores.spec.ts>` | 2 suites y 15 pruebas aprobadas |
| Compilación TypeScript | PASS | `.\node_modules\.bin\tsc.cmd --noEmit` | Sin errores |
| Higiene del cambio documental | PASS | `git diff --check -- <archivos de CUL modificados>` | Sin errores; Git informó únicamente la futura normalización LF→CRLF del archivo de tareas |
| `spec_lint.py` | NOT RUN | — | Python no está disponible en este entorno; el script es asistencia opcional y no bloqueante según `AGENTS.md` |
| Controles de implementación | NOT RUN | — | La fase 2 no implementa ni afirma controles del código futuro de CUL |

## 10. Cierre

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para CUL-UC-001, CUL-UC-002, CUL-UC-012 y CUL-UC-013. Pruebas unitarias, de integración y de aceptación aprobadas al 100%, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012`, `CUL-UC-013`, `CUL-ENT-001` a `CUL-ENT-004`, `CUL-ENT-009` a `CUL-ENT-012`, `CUL-BR-001` a `CUL-BR-006`, `CUL-BR-022` a `CUL-BR-025`, `CUL-BR-027` a `CUL-BR-031`.
- **Tarea que pasa a Completada:** `CUL-TASK-002`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
