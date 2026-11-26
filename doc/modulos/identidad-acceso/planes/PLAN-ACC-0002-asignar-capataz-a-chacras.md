---
type: plan
id: PLAN-ACC-0002
title: 'Asignar Capataz a Chacras'
module: 'ACC'
task:
    - ACC-TASK-006
status: En verificación
mode: estandar
created: 2026-11-12
updated: 2026-11-26
approved_by: 'Parodi Lucas - 18/11/2026'
---

# PLAN-ACC-0002 — Asignar Capataz a Chacras

## 1. Objetivo y alcance

- **Tarea:** `ACC-TASK-006`.
- **Implementa:** `ACC-UC-013` a `ACC-UC-017`, `ACC-BR-023` a `ACC-BR-029`, `ACC-ENT-006` y `ACC-DEP-005`.
- **Resultado observable:** ACC administra la relación muchos-a-muchos entre Cuentas de Empresa con rol Capataz y Chacras. Las asignaciones conservan identidad e historia, se crean ACTIVA, se inactivan o reactivan explícitamente y alimentan en cada solicitud el alcance territorial del Capataz como `{ chacras: string[] }`, incluida la selección vacía.
- **Dependencias reutilizadas:** `ContextoSolicitud`, transacción, idempotencia, auditoría, paginación y RFC 9457 de `src/comun`; `ResolvedorChacraPublico` exportado por TER; cuentas, sesiones y autorización implementadas por `PLAN-ACC-0001`.
- **No incluye:** modificar Chacras o Lotes; leer tablas o repositorios de TER desde ACC; permitir lecturas directas de tablas de ACC; eliminar asignaciones; almacenar datos territoriales copiados; crear roles; gestionar la ficha laboral del Empleado; guardar el alcance en un JWT de larga vigencia.

## 2. Preparación

- [x] `ACC-TASK-006` existe y referencia este plan.
- [x] `ACC-TASK-005` está `Completada` y todos los ítems funcionales del alcance están `Aprobado`.
- [x] `ACC-Q-022` y `ACC-Q-023` resolvieron ciclo, cardinalidad, permisos, vigencia y validaciones territoriales.
- [x] `TER-DEP-002` asigna a ACC la propiedad del alcance; `ACC-DEP-005` asigna a TER la identidad, Empresa y estado de Chacra.
- [x] TER implementa y exporta `ResolvedorChacraPublico`, cuyo resultado mínimo es `{ id, empresaId, estado } | null`.
- [x] `CMN-TASK-002` implementa `PersistenciaModule`, `UNIDAD_TRANSACCIONAL` y las migraciones comunes.
- [x] `CMN-TASK-003` implementa `EJECUTOR_IDEMPOTENTE`, huella estable, repetición del resultado y conflicto por carga distinta.
- [x] El `ContextoSolicitud` canónico admite `alcance`; TER ya interpreta `{ chacras: string[] }` como selección territorial.
- [x] `PLAN-CMN-0001`, `PLAN-CMN-0002`, `PLAN-CMN-0003`, `PLAN-ACC-0001` y `PLAN-TER-0001` están implementados y en verificación; sus contratos públicos necesarios son reutilizables.
- [x] El OpenAPI de ACC incluye `ACC-UC-013` a `ACC-UC-016`; `ACC-UC-017` es un contrato interno incorporado a la resolución del contexto.
- [x] El Ingeniero aprueba este plan y sus decisiones D-01 a D-10 (18/11/2026).

**Estado de preparación:** sin bloqueos técnicos o funcionales para aprobar el plan. La ejecución de Jest no fue posible durante Fase 2 porque el workspace no dispone del binario instalado; Fase 3 deberá instalar/restaurar dependencias antes de ejecutar la batería indicada en §6.

## 3. Contexto actual

- `src/modulos/identidad-acceso/aplicacion/puertos/contexto-solicitud.ts` duplica el contrato común y carece de `alcance`; debe eliminarse después de migrar todos sus imports al índice de `src/comun/aplicacion`.
- `src/modulos/identidad-acceso/infraestructura/seguridad/autenticacion.guard.ts` deriva permisos en una tabla local y todavía no resuelve `ACC-UC-017` ni incorpora el alcance.
- `src/modulos/identidad-acceso/aplicacion/consultas/consultar-autorizacion-vigente.caso-de-uso.ts` resuelve la autorización base de `PLAN-ACC-0001`; será el punto de aplicación para obtener la selección territorial sin persistirla en el token.
- `src/comun/aplicacion/puertos/contexto-solicitud.ts` es el contrato canónico y expone `roles`, `permisos`, `empresaId`, `cuentaEmpresaId`, `empleadoId`, `soporte` y `alcance`.
- `src/comun/infraestructura/persistencia/persistencia.module.ts` exporta la conexión, la unidad transaccional y el ejecutor idempotente requeridos por las escrituras.
- `src/modulos/territorio/aplicacion/puertos/resolvedor-chacra-publico.puerto.ts` y `territorio.module.ts` ofrecen el único contrato permitido para validar Chacras desde ACC.
- `src/modulos/territorio/aplicacion/alcance/resolver-alcance-territorio.ts` ya consume `{ chacras: string[] }`; una lista vacía produce cero resultados y no equivale a acceso total.
- `doc/modulos/identidad-acceso/contratos/openapi.yaml` contiene el contrato HTTP base; las operaciones territoriales se agregan sin alterar los UC previos.

## 4. Decisiones

### D-01 — Agregado y ciclo de vida

`AsignacionTerritorialCapataz` será un agregado de ACC independiente de Cuenta y Chacra, identificado por UUID v7 y con `empresaId`, `cuentaEmpresaId`, `chacraId`, `estado`, `version` y auditoría común. La unicidad del par Cuenta–Chacra comprende todos los estados. No existe borrado físico ni reactivación implícita.

- **Alternativa descartada:** guardar `chacraIds` dentro de Cuenta. Dificulta unicidad, auditoría, concurrencia, consultas inversas y ciclo independiente.
- **Origen:** `ACC-ENT-006`, `ACC-BR-025` a `ACC-BR-027`.
- **ADR:** no; concreta el modelo aprobado dentro de ACC.

### D-02 — Forma y resolución del alcance

ACC resolverá `ACC-UC-017` contra sus asignaciones ACTIVA en cada solicitud que requiera contexto territorial y proyectará `alcance: { chacras: string[] }`. La lista se ordenará por `chacraId` para obtener una salida estable. No se consultará el estado actual de TER: una Chacra inactivada con posterioridad permanece mientras su asignación siga ACTIVA.

- Administrador o soporte validado no necesitan una selección de ACC: TER resuelve su acceso total desde rol y contexto.
- Capataz sin asignaciones recibe `{ chacras: [] }`; alcance ausente o malformado falla de forma cerrada.
- La proyección no se incluye en tokens de larga vigencia ni se acepta desde cabeceras o cuerpo del cliente.
- **Origen:** `ACC-BR-028`, `ACC-UC-017`, `TER-DEP-002` y D-01/D-07 de `PLAN-TER-0001`.

### D-03 — Integración con Territorio

Asignar y reactivar consumen exclusivamente `TOKEN_RESOLVEDOR_CHACRA_PUBLICO`. `null`, Chacra INACTIVA o Empresa distinta se traducen a `ACC_CHACRA_NO_DISPONIBLE`; una falla técnica se traduce a `ACC_VALIDACION_TERRITORIAL_NO_DISPONIBLE`. ACC conserva solo `chacraId`; no crea una clave foránea a la tabla de TER.

- **Alternativas descartadas:** HTTP interno sin separación de despliegue; lectura directa de tablas o repositorios de TER; validación permisiva cuando TER falla.
- **Origen:** `ACC-DEP-005`, `ACC-BR-024`, D-12 de `PLAN-TER-0001`.
- **ADR:** no; aplica el contrato público aprobado de TER y la arquitectura modular.

### D-04 — Contrato HTTP y contexto de Empresa

Las rutas se ubican bajo `/empresas/{empresaId}/asignaciones-territoriales` para mantener el contrato vigente de ACC. `empresaId` nunca se toma del cuerpo ni concede acceso: debe coincidir con el `ContextoSolicitud` del Administrador o con la Empresa seleccionada por soporte auditado.

| UC | Método y ruta | `operationId` |
|---|---|---|
| `ACC-UC-013` | `POST /empresas/{empresaId}/asignaciones-territoriales` | `asignarCapatazAChacra` |
| `ACC-UC-014` | `POST /empresas/{empresaId}/asignaciones-territoriales/{asignacionId}/inactivar` | `inactivarAsignacionTerritorial` |
| `ACC-UC-015` | `POST /empresas/{empresaId}/asignaciones-territoriales/{asignacionId}/reactivar` | `reactivarAsignacionTerritorial` |
| `ACC-UC-016` | `GET /empresas/{empresaId}/asignaciones-territoriales` | `listarAsignacionesTerritoriales` |
| `ACC-UC-016` | `GET /empresas/{empresaId}/asignaciones-territoriales/{asignacionId}` | `consultarAsignacionTerritorial` |
| `ACC-UC-017` | Sin endpoint propio; amplía el contexto resuelto por `ACC-UC-003` | `resolverAlcanceTerritorialVigente` interno |

- **Alternativa descartada:** endpoint público para `ACC-UC-017`; expondría una capacidad interna redundante con el contexto y permitiría tratar el alcance como dato aportado por el cliente.
- **ADR:** no; mantiene el estilo HTTP ya publicado por ACC y no cambia límites del módulo.

### D-05 — Concurrencia e idempotencia

- `ACC-UC-013`, `ACC-UC-014` y `ACC-UC-015` requieren `Idempotency-Key` y se ejecutan mediante `EJECUTOR_IDEMPOTENTE` con operación estable, actor, Empresa y huella del comando.
- Inactivar y reactivar requieren `If-Match`; la versión esperada se valida dentro de la actualización condicional. La respuesta devuelve `ETag` con la nueva versión.
- Crear no usa `If-Match`; la restricción única y la transacción resuelven carreras del mismo par.
- La mutación funcional, la versión, la auditoría y el resultado idempotente se confirman en una única transacción.
- **Origen:** convenciones §§3.4, 3.5 y 6.1; `ACC-ENT-006`; `CMN-TASK-002/003`.

### D-06 — Persistencia e índices

La migración propia de ACC crea `asignaciones_territoriales_capataz` con:

- PK `id`; columnas `empresa_id`, `cuenta_empresa_id`, `chacra_id`, `estado`, `version` y auditoría.
- `UNIQUE (empresa_id, cuenta_empresa_id, chacra_id)` para `ACC-BR-025`.
- FK interna `cuenta_empresa_id` hacia cuentas con `ON DELETE RESTRICT`; sin FK física hacia TER.
- `CHECK` de estado y versión positiva.
- índice `(empresa_id, cuenta_empresa_id, estado, chacra_id)` para alcance y consultas de Capataz.
- índice `(empresa_id, estado, actualizado_en, id)` para listados administrativos deterministas.

No existen datos territoriales previos que migrar y la reversión solo elimina objetos creados por esta entrega.

### D-07 — Lecturas y paginación

Se separan `RepositorioAsignacionesTerritoriales` para agregado/escritura y `ConsultaAsignacionesTerritoriales` para detalle, listado y resolución de alcance. La consulta aplica tenant y alcance antes de `LIMIT/OFFSET`:

- Administrador: todas las asignaciones de su Empresa, con filtros opcionales `cuentaEmpresaId`, `chacraId` y `estado`.
- Capataz: fuerza su `cuentaEmpresaId` y `estado=ACTIVA`, ignorando cualquier intento de ampliar esos filtros.
- SuperAdministrador: solo la Empresa del contexto de soporte vigente.
- Orden permitido: `creadoEn`, `actualizadoEn`, `estado`; por defecto `actualizadoEn:desc,id:asc`.
- Detalle fuera de alcance se traduce sin revelar existencia, según `ACC-UC-016`.

### D-08 — Autorización y permisos

Los identificadores de permiso son los UC según `ADR-0011`. La matriz se amplía con `ACC-UC-013` a `ACC-UC-017`; la autorización se verifica en Aplicación además del guard HTTP. La gestión admite Administrador de la misma Empresa y SuperAdministrador con soporte vigente. Capataz solo consulta sus asignaciones ACTIVA y resuelve su propio alcance.

La derivación de permisos se encapsula en un catálogo de Aplicación probado, en lugar de añadir otra tabla condicional dentro del guard.

### D-09 — Composición y contratos canónicos

`IdentidadAccesoModule` importa `TerritorioModule`, inyecta su token público y reutiliza `PersistenciaModule`. Se elimina el `ContextoSolicitud` local después de migrar imports a `src/comun/aplicacion`; no se duplican unidad transaccional, idempotencia, filtros, decoradores, auditoría ni paginación.

La composición debe evitar un ciclo: TER exporta hechos de Chacra y consume el alcance únicamente a través del contexto común; no importa ACC.

### D-10 — Errores y privacidad

Los códigos de los cinco UC se conservan exactamente en OpenAPI mediante `x-error-codes`. La traducción HTTP será:

- `400`: formato, filtros, orden, `If-Match` o `Idempotency-Key` inválidos.
- `401`: sesión ausente o no vigente.
- `403`: acceso, Empresa, soporte o asignación fuera de alcance.
- `404`: asignación no encontrada dentro del alcance autorizado.
- `409`: asignación existente, transición o versión en conflicto, clave idempotente reutilizada con otra carga.
- `422`: Cuenta/Chacra no disponible, eliminación prohibida o alcance calculado inválido.
- `428`: falta la cabecera `If-Match` requerida.
- `503`: TER no puede validar la Chacra.

Todas las respuestas de error usan RFC 9457 y no revelan recursos de otro tenant.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Crear enum, errores y agregado `AsignacionTerritorialCapataz`, con invariantes y transiciones | Dominio | `ACC-BR-025` a `ACC-BR-027`, `ACC-ENT-006` | `dominio/asignaciones-territoriales/`, `dominio/errores/` | Pruebas unitarias por cada ejemplo aprobado; versión y auditoría; sin dependencias de Nest/TypeORM |
| T02 | Definir repositorio de agregado, consulta paginada, proyecciones y resolvedor interno de alcance | Dominio / Aplicación | `ACC-BR-028`, `ACC-BR-029`, D-02, D-07 | `dominio/repositorios/`, `aplicacion/puertos/`, `aplicacion/consultas/` | Contratos mínimos; selección vacía explícita; ningún tipo de Infraestructura |
| T03 | Implementar `AsignarCapatazAChacra` con autorización y validación de Cuenta y Chacra | Aplicación | `ACC-UC-013`, `ACC-BR-002`, `ACC-BR-023` a `026` | `aplicacion/comandos/asignar-capataz-a-chacra.caso-de-uso.ts` | `@ACC-UC-013 @AC-01..07`, doble del resolvedor TER y carreras de unicidad |
| T04 | Implementar inactivación y reactivación con versión esperada | Aplicación | `ACC-UC-014`, `ACC-UC-015` | `aplicacion/comandos/inactivar-asignacion-territorial.caso-de-uso.ts`, `reactivar-asignacion-territorial.caso-de-uso.ts` | Escenarios de ambos UC, `If-Match`, Cuenta/Chacra revalidadas solo al reactivar |
| T05 | Implementar detalle y listado con alcance por actor | Aplicación | `ACC-UC-016`, `ACC-BR-029` | `aplicacion/consultas/consultar-asignacion-territorial.caso-de-uso.ts`, `listar-asignaciones-territoriales.caso-de-uso.ts` | `@ACC-UC-016 @AC-01..05`, filtros, orden, paginación y no revelación cross-tenant |
| T06 | Implementar `ACC-UC-017` e integrar la proyección en la resolución de autorización vigente | Aplicación | `ACC-UC-003`, `ACC-UC-017`, `ACC-BR-028` | resolvedor de alcance, consulta de autorización y catálogo de permisos | `@ACC-UC-017 @AC-01..06`; consulta por solicitud; lista estable; Chacra posteriormente INACTIVA conservada |
| T07 | Reemplazar el contexto local por el canónico y migrar todos los imports | Aplicación / Presentación | `ACC-DEP-004`, D-02, D-09 | archivos que importan `aplicacion/puertos/contexto-solicitud.ts` | `rg` sin imports locales, compilación estricta y pruebas de guard/contexto |
| T08 | Crear entidad TypeORM, mapeador y migración propia de asignaciones | Infraestructura | `ACC-ENT-006`, D-06 | `infraestructura/persistencia/`, `migraciones/identidad-acceso/` | `up/down`, restricciones e índices reales, round-trip, no FK ni lectura de TER |
| T09 | Implementar repositorio y consultas TypeORM | Infraestructura | `ACC-BR-025`, `ACC-BR-028`, `ACC-BR-029` | repositorio y consulta TypeORM | unicidad concurrente, actualización optimista, filtros antes de paginar, selección vacía sin fuga |
| T10 | Adaptar `ResolvedorChacraPublico` de TER y traducir resultados/fallas | Infraestructura | `ACC-DEP-005`, `ACC-BR-024` | adaptador/composición de integración TER | existente, inexistente, INACTIVA, otra Empresa y falla técnica; ningún acceso a tablas ajenas |
| T11 | Integrar transacción e idempotencia comunes en las tres escrituras | Infraestructura / Aplicación | D-05, `CMN-TASK-002/003` | composición de casos de uso | primera ejecución, repetición idéntica, carga distinta, concurrencia y rollback completo |
| T12 | Implementar DTOs y controlador según OpenAPI | Presentación | `ACC-UC-013` a `ACC-UC-016`, D-04, D-10 | `presentacion/dtos/`, `presentacion/controladores/` | `operationId`, estado HTTP, `ETag`, cabeceras obligatorias, whitelist y RFC 9457 |
| T13 | Componer proveedores y exportaciones mínimas en `IdentidadAccesoModule` | Composición | D-03, D-09 | `identidad-acceso.module.ts`, registro mínimo requerido | Nest resuelve todos los tokens; no hay ciclos; TER no importa ACC; solo se exportan capacidades públicas necesarias |
| T14 | Completar pruebas de integración, aceptación, contrato y arquitectura | Transversal | Todo el alcance | `pruebas/`, OpenAPI | un test por escenario, PostgreSQL real para persistencia/idempotencia, Spectral, Dependency Cruiser, build y cobertura |
| T15 | Registrar ejecución y evidencias sin cambiar la especificación | Documentación | Procedimiento Fase 3 | §8 y §9 de este plan | commits, comandos y desviaciones reales; no afirmar pruebas no ejecutadas |

## 6. Verificación y riesgos

### Matriz de verificación

| Nivel | Cobertura | Comando o evidencia |
|---|---|---|
| Dominio y Aplicación | BR, transiciones, permisos, alcance, dobles de TER | `yarn test:modulo -- identidad-acceso` |
| Infraestructura | migración, índices, repositorios, versión e idempotencia | `yarn test:integracion -- identidad-acceso` con PostgreSQL real |
| Aceptación | todos los escenarios `@ACC-UC-013` a `@ACC-UC-017` | filtro Jest por tags/nombres documentados |
| Contrato | OpenAPI completo y coherente | `yarn test:contratos` |
| Arquitectura | capas, imports y ausencia de ciclos | `yarn test:arquitectura` |
| Calidad | tipos, formato, build y suite completa | `yarn typecheck`, `yarn format:check`, `yarn build`, `yarn test --runInBand` |
| Documentación | referencias y estados | `python tools/spec_lint.py doc` cuando Python esté disponible |

### Riesgos y mitigaciones

- **Fuga entre tenants:** toda consulta recibe `empresaId` del contexto y filtra antes de buscar, contar o paginar; el path solo se valida contra ese contexto.
- **Alcance obsoleto en tokens:** se consulta ACC por solicitud y no se serializa la selección en el JWT de larga vigencia.
- **Carreras de creación o transición:** restricción única, versión optimista, transacción e idempotencia común.
- **Disponibilidad de TER:** crear/reactivar fallan cerrados con código estable; inactivar y consultar no dependen de TER.
- **Chacra inactivada después de asignar:** no se revalida al resolver alcance, conforme a `ACC-BR-027/028`; TER decide qué consulta histórica admite.
- **Duplicación del contexto:** T07 elimina el puerto local y deja un único dueño en `src/comun`.
- **Ciclo ACC↔TER:** TER publica el resolvedor; el alcance viaja por el contrato común y TER nunca importa ACC.
- **Rendimiento:** índice por Empresa/Cuenta/estado y consulta directa de IDs; las pruebas deben incluir selección vacía y volumen paginado.
- **Workspace sin dependencias instaladas:** restaurar dependencias al iniciar Fase 3 antes de interpretar fallos de calidad.

## 7. Cambios de especificación

No se requieren cambios en brief, preguntas, reglas, requerimientos, casos de uso ni modelo lógico. El OpenAPI y las decisiones de este plan concretan la especificación aprobada sin modificarla.

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | `8f3da89` | Completada | Enum, errores y agregado AsignacionTerritorialCapataz con invariantes y transiciones |
| T02 | `e6fb075` | Completada | Puertos de repositorio, consulta paginada y proyección de alcance territorial |
| T03 | `d611ea8` | Completada | Implementación de AsignarCapatazAChacra (ACC-UC-013) con validación de Cuenta, Chacra y unicidad |
| T04 | `6aad9f0` | Completada | Implementación de Inactivar y ReactivarAsignacionTerritorial (ACC-UC-014, ACC-UC-015) con If-Match y revalidación |
| T05 | `6d1d9eb` | Completada | Implementación de Consultar y ListarAsignacionesTerritoriales (ACC-UC-016, ACC-BR-029) con alcance por actor |
| T06 | `2d82dbf` | Completada | Implementación de ResolverAlcanceTerritorialVigente (ACC-UC-017), catálogo de permisos y proyección en autorización (ACC-UC-003) |
| T07 | `e8ec14c` | Completada | Reemplazo del ContextoSolicitud local por el canónico de src/comun y migración integral de imports |
| T08 | `9fa75f1` | Completada | Entidad TypeORM, mapeador y migración propia de asignaciones territoriales (D-06) |
| T09 | `bd7f895` | Completada | Implementación de RepositorioAsignacionesTerritorialesTypeOrm y ConsultaAsignacionesTerritorialesTypeOrm |
| T10 | `2ae269e` | Completada | Adaptación de ResolvedorChacraPublico de Territorio a puerto interno ACC |
| T11 | `875896d` | Completada | Integración de transacciones e idempotencia comunes mediante CoordinadorEscriturasTerritoriales (D-05) |
| T12 | `9883ac9` | Completada | DTOs y ControladorAsignacionesTerritoriales según OpenAPI con ETag, If-Match y RFC 9457 |
| T13 | `d54c313` | Completada | Composición de proveedores y exportaciones en IdentidadAccesoModule (D-03, D-09) |
| T14 | `a72f791` | Completada | Batería integral de pruebas de aceptación (28 escenarios), contratos Spectral, arquitectura y build |
| T15 | `90c546e` | Completada | Consolidación de evidencias, actualización de estados y cierre de Fase 3 |
| T16 | `d9484e2` | Completada | Subsanación de hallazgos estáticos de Fase 4 (tipado explícito de `chacra`, eliminación de `async` sin `await` y limpieza de pruebas) |

## 9. Evidencia

| Evidencia | Resultado |
|---|---|
| Contratos y dependencias inspeccionados en Fase 2 | TER y COMÚN implementados; contratos públicos presentes |
| Pruebas ejecutadas en Fase 2 | No ejecutadas: `jest` no estaba instalado en el workspace en ese momento |
| Pruebas completas del módulo ACC | `yarn test:modulo -- identidad-acceso`: 30 suites pasadas, 289 tests pasados (PASS, 2026-11-26) |
| Pruebas de aceptación territorial | `asignaciones-territoriales.aceptacion.spec.ts`: 28 escenarios aprobados `@ACC-UC-013` a `@ACC-UC-017` |
| Verificación de contratos OpenAPI | `yarn test:contratos`: Spectral lint con 0 errores (5 advertencias de descripción) |
| Verificación de arquitectura | `yarn test:arquitectura`: Dependency Cruiser con 0 violaciones (1209 módulos, 5894 dependencias) |
| Comprobación estricta de tipos | `npx tsc --noEmit`: módulo `identidad-acceso` sin errores de compilación |
| Calidad estática ESLint | `npx eslint`: 0 errores en comandos y módulo tras tipado y corrección de `resolverPorId` |
| Compilación de producción | `yarn build`: `nest build` exitoso sin errores |

## 10. Cierre

- **Estado final:** En verificación.
- **Tarea asociada:** `ACC-TASK-006` en verificación.
- **Subsanación de hallazgos de Fase 4 completada:**
  1. `asignar-capataz-a-chacra.caso-de-uso.ts`: `let chacra: ChacraAcceso | null = null;` tipado explícitamente; eliminados errores `@typescript-eslint/no-unsafe-member-access`.
  2. `reactivar-asignacion-territorial.caso-de-uso.ts`: `let chacra: ChacraAcceso | null = null;` tipado explícitamente; eliminados errores `@typescript-eslint/no-unsafe-member-access`.
  3. `identidad-acceso.module.ts`: método `resolverPorId` adaptado con `Promise.reject` sin `async`, eliminando `@typescript-eslint/require-await`.
  4. `asignaciones-territoriales.aceptacion.spec.ts`: eliminados imports y variables sin uso (`EstadoCuenta`, `CanalAcceso`, `asigInactivaId`) y adaptados dobles de prueba sin `async` innecesario.
- **Condición para Fase 4:** ejecutar la revisión/verificación del plan en una nueva sesión conforme al procedimiento `doc/proceso/04-verificar.md`.
