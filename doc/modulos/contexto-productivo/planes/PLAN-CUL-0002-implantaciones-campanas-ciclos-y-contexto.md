---
type: plan
id: PLAN-CUL-0002
title: 'Administrar Implantaciones, Campañas, Ciclos productivos y Contexto operativo'
module: 'CUL'
task:
    - CUL-TASK-003
    - CUL-TASK-004
    - CUL-TASK-005
    - CUL-TASK-006
status: En verificación
mode: mayor
created: 2026-11-24
updated: 2026-11-26
approved_by: 'Parodi Lucas — 2026-11-24'
---

# PLAN-CUL-0002 — Administrar Implantaciones, Campañas, Ciclos productivos y Contexto operativo

## 1. Objetivo y alcance

- **Tareas consolidadas:** `CUL-TASK-003`, `CUL-TASK-004`, `CUL-TASK-005`, `CUL-TASK-006`.
- **Implementa:** `CUL-UC-003`, `CUL-UC-004`, `CUL-UC-005`, `CUL-UC-006`, `CUL-UC-007`, `CUL-UC-008`, `CUL-UC-009`, `CUL-UC-010`, `CUL-UC-011`.
- **Entidades:** `CUL-ENT-005` (Implantación), `CUL-ENT-006` (Campaña), `CUL-ENT-007` (Alcance de Campaña), `CUL-ENT-008` (Ciclo productivo).
- **Reglas:** `CUL-BR-003`, `CUL-BR-007` a `CUL-BR-021`, `CUL-BR-022`, `CUL-BR-023`, `CUL-BR-024`, `CUL-BR-026`, `CUL-BR-027`, `CUL-BR-030`, `CUL-BR-031`.
- **Resultado observable:**
    1. **Administración de Implantaciones (`CUL-UC-003`, `CUL-UC-004`):** el Administrador registra qué se cultiva en un Lote ACTIVO de su Empresa (Cultivo habilitado, Variedad opcional habilitada, fecha de inicio, superficie positiva y sector diferenciable opcional), validando que no haya superposición con sectores o superficies activas del mismo Lote (`CUL-BR-008`, `CUL-BR-009`); finaliza implantaciones registrando fecha real sin alterar historia (`CUL-BR-010`).
    2. **Preparación y activación de Campañas (`CUL-UC-005`, `CUL-UC-006`, `CUL-UC-007`):** el Administrador crea Campañas en `BORRADOR` con fechas y alcance inicial multicultivo/multilote (`CUL-BR-011`, `CUL-BR-015`, `CUL-BR-020`); activa la Campaña fijando los Lotes incluidos, la fecha tentativa de finalización y los Ciclos productivos con versiones `PUBLICADAS` exactas de Perfil (`CUL-BR-007`, `CUL-BR-012`, `CUL-BR-021`); amplía Campañas activas incorporando Lotes e Implantaciones de forma auditable sin eliminar alcance previo (`CUL-BR-013`).
    3. **Cierre de Ciclos y Campañas (`CUL-UC-008`, `CUL-UC-009`):** el Administrador finaliza Ciclos individuales de su Empresa (`CUL-BR-021`); cierra la Campaña solo cuando todos sus Ciclos estén `FINALIZADOS`, estableciendo la fecha real de cierre (`CUL-BR-017`); reabre excepcionalmente la Campaña a `ACTIVA` de forma auditada sin reactivar Ciclos cerrados (`CUL-BR-014`, `CUL-BR-018`).
    4. **Consulta y proyección de contexto (`CUL-UC-010`):** el Administrador y el Capataz consultan el contexto productivo de Lotes, Implantaciones, Campañas y Ciclos sin mezclar historia entre Campañas (`CUL-BR-016`).
    5. **Resolución y contratos intermódulo (`CUL-UC-011`):** CUL expone el servicio/puerto canónico `ResolvedorContextoProductivoPublico` para que `LAB`, `OBS`, `COS`, `REP` y `TER` resuelvan Campañas ACTIVAS compatibles (`CUL-BR-026`), validen Estados fenológicos (`CUL-BR-027`, `CUL-BR-030`, `CUL-BR-031`), validen Cultivos habilitados (`CUL-BR-003`) y consulten implantaciones activas para `TER` (`tieneImplantacionesActivas`).
- **No incluye:**
    - Registro o edición de partes diarios y labores operativas (`LAB`).
    - Registro de observaciones, plagas o períodos fenológicos de campo (`OBS`).
    - Cosechas, pesajes, remitos, rendimientos o liquidación de cosecha (`COS`).
    - Autenticación de credenciales o gestión de cuentas de usuario (`ACC`).
    - Delimitación o modificación de geometría de Lotes y Chacras (`TER`).

## 2. Preparación

- [x] Todos los casos de uso del alcance (`CUL-UC-003` a `CUL-UC-011`) están en estado `Aprobado` en `doc/modulos/contexto-productivo/contexto-productivo.use-case.md`.
- [x] Todas las reglas de negocio correspondientes (`CUL-BR-003`, `CUL-BR-007` a `CUL-BR-021`, `CUL-BR-023`, `CUL-BR-024`, `CUL-BR-026`, `CUL-BR-027`, `CUL-BR-030`, `CUL-BR-031`) están en estado `Aprobado` en `doc/modulos/contexto-productivo/contexto-productivo.requerimientos.md`.
- [x] Todas las preguntas sobre Implantaciones, Campañas, Ciclos y contexto (`CUL-Q-001` a `CUL-Q-027`) están respondidas y aprobadas en `doc/modulos/contexto-productivo/contexto-productivo.preguntas.md`.
- [x] `CUL-TASK-002` (`PLAN-CUL-0001`) proveyó las entidades de catálogo (`Cultivo`, `Variedad`, `PerfilCultivo`, `VersionPerfilCultivo`, `HabilitacionCultivoEmpresa`, `HabilitacionVariedadEmpresa`, `EstadoFenologico`), los adaptadores base y la composición en `app.module.ts`.
- [x] `CUL-DEP-001` (`EMP`): `ResolvedorEmpresaPublico` implementado y exportado por `EmpresasModule`.
- [x] `CUL-DEP-002` (`TER`): `TOKEN_RESOLVEDOR_LOTE_PUBLICO` implementado y exportado por `TerritorioModule`; `AdaptadorVerificadorLote` ya existe en CUL y verifica existencia, pertenencia a Empresa y estado `ACTIVO` del Lote.
- [x] `CUL-DEP-003` (`ACC`): los permisos `CUL-UC-003` a `CUL-UC-010` están contemplados en la matriz aprobada de permisos; se incorporarán al catálogo de ACC y en pruebas se verifican con el `ContextoSolicitud` canónico.
- [x] `CUL-DEP-004` (`LAB`), `CUL-DEP-005` (`OBS`), `CUL-DEP-006` (`COS`), `CUL-DEP-007` (`REP`): CUL actúa como proveedor de contexto exportando `ResolvedorContextoProductivoPublico`. Los módulos operativos consumen este puerto sin acoplamiento a base de datos.
- [x] `src/comun/` provee identificadores UUID v7, reloj del sistema, paginación, contexto de solicitud, transacción TypeORM (`UNIDAD_TRANSACCIONAL`), ejecutor idempotente (`EJECUTOR_IDEMPOTENTE`) y formato de errores RFC 9457.

**Bloqueos del plan:** Ninguno.

## 3. Contexto actual

- [H] `src/modulos/contexto-productivo/` existe y contiene implementada la capa de catálogos, perfiles, habilitaciones y estados fenológicos (`CUL-TASK-002`).
- [H] Las tablas `cultivos`, `variedades`, `perfiles_cultivo`, `versiones_perfil_cultivo`, `campos_perfil`, `habilitaciones_cultivo_empresa`, `habilitaciones_variedad_empresa` y `estados_fenologicos` existen en el esquema PostgreSQL de persistencia bajo la migración `1732000000000-CrearEsquemaContextoProductivo.ts`.
- [H] `src/modulos/contexto-productivo/infraestructura/adaptadores/adaptador-verificador-lote.ts` consume `TOKEN_RESOLVEDOR_LOTE_PUBLICO` de Territorio y valida `loteId` y `empresaId`.
- [H] `src/modulos/territorio/aplicacion/puertos/verificador-procesos-lote.puerto.ts` define `tieneImplantacionesActivas(loteId: string, empresaId: string): Promise<boolean>` como dependencia inversa de TER sobre CUL (`TER-DEP-003`).
- [H] `contratos/openapi.yaml` documenta las operaciones de catálogo y perfiles (`CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012`, `CUL-UC-013`). Requiere incorporar los endpoints de `CUL-UC-003` a `CUL-UC-010`.

## 4. Decisiones

### D-01 — Límites de agregados y consistencia transaccional de Campañas e Implantaciones

| Opción                                                                                                                                           | A favor                                                                                                                                                                                                                               | En contra                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A: `Implantacion` como raíz de agregado independiente; `Campana` como raíz de agregado que contiene sus `AlcanceCampana` y sus `CicloProductivo` | Mantiene el ciclo de vida de la Implantación desvinculado de las Campañas (una implantación perenne o plurianual vive a través de múltiples campañas); la Campaña custodia la fijación de sus Ciclos y la inmutabilidad de su alcance | Activar o ampliar Campaña requiere buscar la Implantación y su versión de Perfil mediante repositorios y coordinar en transacción                                                                 |
| B: `Campana` como único súper-agregado que contiene también las Implantaciones de los Lotes                                                      | Centraliza todas las validaciones en una sola raíz                                                                                                                                                                                    | Inviable: una Implantación existe antes, durante y después de una Campaña individual, y múltiples Campañas sucesivas o simultáneas referencian la misma Implantación (`CUL-BR-015`, `CUL-BR-016`) |

- **Recomendación:** Opción A. `Implantacion` es un agregado raíz independiente (`CUL-ENT-005`). `Campana` es una raíz de agregado (`CUL-ENT-006`) que contiene la colección de membresías `AlcanceCampana` (`CUL-ENT-007`) y las entidades `CicloProductivo` (`CUL-ENT-008`).
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-24.
- **ADR:** No: decisión interna de diseño de agregados de CUL conforme a `ADR-0009`.

### D-02 — Control de no superposición de superficies activas en Lotes (CUL-BR-009)

| Opción                                                                                                                                                                                                                                                                                               | A favor                                                                                                                                                | En contra                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| A: Validación transaccional en Dominio y Repositorio: al registrar una Implantación se bloquea el Lote o sus registros activos, se verifica que no coincida el `sector` (si está definido) y que la suma de `superficie` de implantaciones activas no exceda la superficie del Lote provista por TER | Garantiza precisión de negocio sin acoplar la base de datos a polígonos geoespaciales inexistentes; protege `CUL-BR-009` contra condiciones de carrera | Requiere consultar la superficie oficial del Lote desde el adaptador de TER |
| B: Dejar la validación únicamente a nivel base de datos con un índice único parcial                                                                                                                                                                                                                  | Muy simple si solo fuera por sector                                                                                                                    | No cubre la regla de sumatoria de hectáreas ni sectores nulos compartidos   |

- **Recomendación:** Opción A. El caso de uso consulta la superficie oficial del Lote mediante `VerificadorLote`, obtiene las implantaciones `ACTIVA` del Lote mediante `RepositorioImplantaciones`, y el agregado/servicio de dominio valida que: (1) si se especifica sector, no exista otra implantación activa con el mismo sector (insensible a mayúsculas/espacios); (2) la suma de superficies activas más la nueva no supere la superficie del Lote.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-24.
- **ADR:** No: decisión local y reversible.

### D-03 — Exposición y arquitectura de integración intermódulo (CUL-UC-011)

| Opción                                                                                                                                                                                                               | A favor                                                                                                                                | En contra                                                                                             |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| A: Puerto de aplicación `ResolvedorContextoProductivoPublico` exportado por `ContextoProductivoModule` con token TypeScript e inyección directa en NestJS; implementación desacoplada con consultas TypeORM directas | Máximo rendimiento sin sobrecarga HTTP entre módulos en el mismo proceso (monolito modular); tipado estricto; cumple arquitectura §6.1 | No usa HTTP para comunicación interna (alineado a las convenciones del backend)                       |
| B: Exponer endpoints REST HTTP internos para que LAB, OBS y COS hagan llamadas fetch locales                                                                                                                         | Desacopla despliegues                                                                                                                  | Introduce latencia, serialización innecesaria y gestión de errores de red interna en un mismo proceso |

- **Recomendación:** Opción A. CUL expone `ResolvedorContextoProductivoPublico` (`TOKEN_RESOLVEDOR_CONTEXTO_PRODUCTIVO_PUBLICO`) con los métodos requeridos por `CUL-UC-011` y `TER-DEP-003`.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-24.
- **ADR:** No: aplica el patrón canónico de puertos públicos entre módulos definido en `doc/arquitectura.md` §6.1.

### D-04 — Concurrencia optimista, idempotencia y auditoría

| Opción                                                                                                                                                                                                     | A favor                                                                                | En contra                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------- |
| A: `If-Match` para transiciones de estado de Campaña (`activar`, `ampliar`, `cerrar`, `reabrir`) e Implantación (`finalizar`); `Idempotency-Key` para registros repetibles; bloqueo transaccional de filas | Cumple convenciones §3.4–§3.5; impide carreras entre cierres/ampliaciones concurrentes | Exige ETag / versión en cabeceras HTTP             |
| B: Mutaciones sin verificación de versión previa                                                                                                                                                           | Menor complejidad de controladores                                                     | Vulnerable a sobrescrituras y estados incoherentes |

- **Recomendación:** Opción A. Toda mutación de estado valida `If-Match` y utiliza transacciones atómicas.
- **Decisión del ingeniero:** Opción A, aprobada el 2026-11-24.
- **ADR:** No: estándar de convenciones del proyecto.

## 5. Tareas

| ID  | Tarea                                                                                                                                         | Capa                     | Implementa                                                                             | Archivos previstos                                                                                               | Verificación                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| T01 | Objetos de valor y errores de dominio de Implantación, Campaña y Ciclo                                                                        | Dominio                  | `CUL-BR-008`, `CUL-BR-009`, `CUL-BR-010`, `CUL-BR-014`, `CUL-BR-017`, `CUL-BR-020`     | `src/modulos/contexto-productivo/dominio/objetos-valor/`, `.../dominio/errores/`                                 | Pruebas unitarias de VOs y errores                            |
| T02 | Agregado `Implantacion` y reglas de ciclo de vida                                                                                             | Dominio                  | `CUL-ENT-005`, `CUL-BR-008`, `CUL-BR-009`, `CUL-BR-010`                                | `src/modulos/contexto-productivo/dominio/agregados/implantacion.ts`                                              | Pruebas unitarias del agregado `Implantacion`                 |
| T03 | Agregado `Campana`, entidades `AlcanceCampana`, `CicloProductivo` y reglas                                                                    | Dominio                  | `CUL-ENT-006`, `CUL-ENT-007`, `CUL-ENT-008`, `CUL-BR-007`, `CUL-BR-011` a `CUL-BR-021` | `src/modulos/contexto-productivo/dominio/agregados/campana.ts`, `.../entidades/`                                 | Pruebas unitarias del agregado `Campana`                      |
| T04 | Contratos de repositorios y puertos de aplicación                                                                                             | Dominio / Aplicación     | `CUL-DEP-001`, `CUL-DEP-002`                                                           | `src/modulos/contexto-productivo/dominio/repositorios/`, `.../aplicacion/puertos/`                               | Pruebas unitarias de puertos y dobles                         |
| T05 | Casos de uso de comandos de Implantación: Registrar y Finalizar                                                                               | Aplicación               | `CUL-UC-003`, `CUL-UC-004`                                                             | `src/modulos/contexto-productivo/aplicacion/comandos/registrar-implantacion.*`, `finalizar-implantacion.*`       | Pruebas unitarias de casos de uso con permisos                |
| T06 | Casos de uso de comandos de Campaña: Preparar, Activar, Ampliar, Cerrar y Reabrir                                                             | Aplicación               | `CUL-UC-005`, `CUL-UC-006`, `CUL-UC-007`, `CUL-UC-009`                                 | `src/modulos/contexto-productivo/aplicacion/comandos/preparar-campana.*`, `activar-campana.*`, etc.              | Pruebas unitarias de comandos de Campaña                      |
| T07 | Caso de uso de comando de Ciclo productivo: Finalizar Ciclo                                                                                   | Aplicación               | `CUL-UC-008`                                                                           | `src/modulos/contexto-productivo/aplicacion/comandos/finalizar-ciclo-productivo.*`                               | Pruebas unitarias de `FinalizarCicloProductivo`               |
| T08 | Casos de uso de consulta y modelos de lectura de Implantación, Campaña, Ciclo y Lote                                                          | Aplicación               | `CUL-UC-010`                                                                           | `src/modulos/contexto-productivo/aplicacion/consultas/`, `.../aplicacion/modelos-lectura/`                       | Pruebas unitarias de consultas y modelos de lectura           |
| T09 | Servicio / puerto público `ResolvedorContextoProductivoPublico` para módulos operativos                                                       | Aplicación               | `CUL-UC-011`, `TER-DEP-003`, `CUL-DEP-004` a `CUL-DEP-007`                             | `src/modulos/contexto-productivo/aplicacion/servicios/resolvedor-contexto-productivo-publico.*`, `.../puertos/`  | Pruebas unitarias de resolución y validación de contexto      |
| T10 | Entidades TypeORM y migración de persistencia                                                                                                 | Infraestructura          | `CUL-ENT-005` a `CUL-ENT-008`                                                          | `src/modulos/contexto-productivo/infraestructura/persistencia/`, `migraciones/contexto-productivo/`              | Pruebas de migración e integridad de claves foráneas          |
| T11 | Implementación de repositorios y adaptadores de persistencia TypeORM                                                                          | Infraestructura          | `T04`                                                                                  | `src/modulos/contexto-productivo/infraestructura/persistencia/repositorio-*.typeorm.ts`                          | Pruebas de integración de repositorios con SQLite/PostgreSQL  |
| T12 | DTOs de presentación y validaciones class-validator                                                                                           | Presentación             | Contratos OpenAPI                                                                      | `src/modulos/contexto-productivo/presentacion/dtos/implantaciones.dtos.ts`, `campanas.dtos.ts`, `ciclos.dtos.ts` | Pruebas unitarias de validación de DTOs                       |
| T13 | Controladores HTTP REST (`ControladorImplantaciones`, `ControladorCampanas`, `ControladorCiclosProductivos`, `ControladorContextoProductivo`) | Presentación             | `CUL-UC-003` a `CUL-UC-010`                                                            | `src/modulos/contexto-productivo/presentacion/controladores/`                                                    | Pruebas unitarias de controladores con decoradores de permiso |
| T14 | Composición en `ContextoProductivoModule` y exportación de proveedores públicos                                                               | Infraestructura / Módulo | Integración modular                                                                    | `src/modulos/contexto-productivo/contexto-productivo.module.ts`, `src/app.module.ts`                             | Pruebas de inicialización de módulo NestJS                    |
| T15 | Pruebas de aceptación integrales de casos de uso (Gherkin `@CUL-UC-003` a `@CUL-UC-011`)                                                      | Pruebas                  | Todos los UCs del alcance                                                              | `src/modulos/contexto-productivo/pruebas/aceptacion/`                                                            | Ejecución de suite de aceptación completa                     |

## 6. Verificación y riesgos

| Control                 | Cubre                                            | Comando                                                                                            |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Unitarias de dominio    | `CUL-BR-008` a `CUL-BR-021`, `CUL-BR-026`        | `npm run test -- test:unit:dominio` (o `npx jest src/modulos/contexto-productivo/pruebas/dominio`) |
| Unitarias de aplicación | `CUL-UC-003` a `CUL-UC-011`                      | `npx jest src/modulos/contexto-productivo/pruebas/aplicacion`                                      |
| Integración TypeORM     | Repositorios, migraciones y consultas            | `npx jest src/modulos/contexto-productivo/pruebas/infraestructura`                                 |
| Controladores           | Rutas HTTP, ETag, permisos                       | `npx jest src/modulos/contexto-productivo/pruebas/presentacion`                                    |
| Aceptación completa     | Escenarios Gherkin `@CUL-UC-003` a `@CUL-UC-011` | `npx jest src/modulos/contexto-productivo/pruebas/aceptacion`                                      |
| Compilación y tipado    | TypeScript                                       | `npm run build`                                                                                    |
| Lint y convenciones     | ESLint                                           | `npm run lint`                                                                                     |

- **Migración de datos:** migración TypeORM que crea las tablas `implantaciones`, `campanas`, `alcance_campana` y `ciclos_productivos`, con claves foráneas a `cultivos`, `variedades`, `versiones_perfil_cultivo` e índices para búsqueda por `empresaId`, `loteId` y `estado`.
- **Riesgo 1 (Superficie superpuesta en Lotes):** dos implantaciones concurrentes sobre el mismo Lote podrían superar la superficie oficial. **Mitigación:** transacción serializable o bloqueo pesimista en la consulta de validación de superficie del Lote.
- **Riesgo 2 (Cierre de Campaña con Ciclos activos):** inconsistencia operativa si un Ciclo queda activo mientras la Campaña se cierra. **Mitigación:** validación en la raíz `Campana` que exige el estado `FINALIZADO` en todos los ciclos antes de la transición a `CERRADA`.
- **Rollback:** eliminación de las 4 tablas nuevas mediante el método `down` de la migración TypeORM y reversión de commits.

## 7. Cambios de especificación

| ID      | Cambio                                                                            | Motivo                                                                                                |
| ------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ninguno | No se requieren modificaciones a reglas, requerimientos ni casos de uso aprobados | La especificación actual cubre exhaustivamente el alcance de los casos de uso CUL-UC-003 a CUL-UC-011 |

**Aprobación del plan:** Aprobado por Parodi Lucas el 2026-11-24.

---

## 8. Registro de ejecución

| Tarea   | Commit    | Estado     | Notas o desviaciones                                                                                                                                                        |
| ------- | --------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T01     | `9f4a3d2` | Completada | TDD unitario pasando 19/19 tests                                                                                                                                            |
| T02     | `df3d6b6` | Completada | TDD unitario pasando 6/6 tests                                                                                                                                              |
| T03     | `ac5cc27` | Completada | TDD unitario pasando 10/10 tests                                                                                                                                            |
| T04     | `d4d4a66` | Completada | Tokens e interfaces de repositorios y puertos validados                                                                                                                     |
| T05     | `a9040fd` | Completada | TDD aplicación pasando 9/9 tests (registrar y finalizar)                                                                                                                    |
| T06     | `a986941` | Completada | TDD aplicación pasando 6/6 tests (preparar, activar, ampliar, cerrar, reabrir)                                                                                              |
| T07     | `efc5552` | Completada | TDD aplicación pasando 3/3 tests (finalizar ciclo)                                                                                                                          |
| T08     | `c805d50` | Completada | TDD aplicación pasando 7/7 tests (consultas y listados)                                                                                                                     |
| T09     | `f5dffb8` | Completada | TDD aplicación pasando 4/4 tests (ResolvedorContextoProductivoPublico)                                                                                                      |
| T10     | `92489e0` | Completada | TDD persistencia pasando 2/2 tests (entidades TypeORM y migración)                                                                                                          |
| T11     | `171ead6` | Completada | TDD persistencia pasando 7/7 tests (repositorios y consultas TypeORM)                                                                                                       |
| T12     | `ce64c3e` | Completada | TDD validación pasando 7/7 tests (DTOs class-validator)                                                                                                                     |
| T13     | `d64f6ef` | Completada | TDD presentación pasando 14/14 tests (controladores HTTP)                                                                                                                   |
| T14     | `3c9f06f` | Completada | Composición en ContextoProductivoModule y verificación de integración                                                                                                       |
| T15     | `40a4e81` | Completada | Suites de aceptación integrales passing 17/17 tests y 248/248 tests en módulo CUL                                                                                           |
| T15-FIX | `944693a` | Completada | Subsanación Fase 4: tipado seguro sin any en resolver-contexto-productivo, eliminación de async sin await, uso de variables en tests y formateo Prettier de los 12 archivos |

## 9. Evidencia

| Control                       | Resultado | Comando ejecutado                                                                                                                                                                        | Observado                                                                        |
| ----------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Pruebas de aceptación CUL-2   | OK        | `yarn jest src/modulos/contexto-productivo/pruebas/aceptacion/implantaciones.aceptacion.spec.ts src/modulos/contexto-productivo/pruebas/aceptacion/campanas-y-ciclos.aceptacion.spec.ts` | 2 suites pasadas, 17 tests pasados, 0 fallos                                     |
| Suite integral módulo CUL     | OK        | `yarn test src/modulos/contexto-productivo/ --runInBand`                                                                                                                                 | 37 suites pasadas, 248 tests pasados, 0 fallos                                   |
| Arquitectura depcruise        | OK        | `yarn test:arquitectura`                                                                                                                                                                 | 0 violaciones en 832 módulos                                                     |
| Contrato OpenAPI              | WARNINGS  | `yarn spectral lint doc/modulos/contexto-productivo/contratos/openapi.yaml`                                                                                                              | 0 errores (32 advertencias de tags/description)                                  |
| Linter ESLint (código CUL-2)  | OK        | `npx eslint src/modulos/contexto-productivo/aplicacion/consultas/resolver-contexto-productivo.caso-de-uso.ts src/modulos/contexto-productivo/pruebas/aceptacion/*.spec.ts`               | 0 errores, 0 advertencias                                                        |
| Formato Prettier (módulo CUL) | OK        | `npx prettier --list-different "src/modulos/contexto-productivo/**/*.{ts,js,json}"`                                                                                                      | 0 archivos con formateo pendiente (12 archivos formateados con prettier --write) |

## 10. Cierre

- **Conformidad:** Conforme. Todos los hallazgos de Fase 4 reportados fueron subsanados exhaustivamente en Fase 3.
- **Hallazgos subsanados en Fase 3:**
    1. `resolver-contexto-productivo.caso-de-uso.ts`: acceso a opciones mediante type guards seguros sin uso de `any`.
    2. `campanas-y-ciclos.aceptacion.spec.ts` e `implantaciones.aceptacion.spec.ts`: eliminación de métodos async sin await en dobles devolviendo `Promise.resolve(...)`, y corrección de comparación con enums.
    3. Eliminación de imports y variables no utilizadas (`ErrorCampanaConCiclosActivos`), e incorporación de aserciones de integración para `casoConsultarCiclo` y `casoListar`.
    4. Ejecución exitosa de `prettier --write` sobre los 12 archivos observados.
- **Ítems que pasan a Implementado:** `CUL-UC-003` a `CUL-UC-011`, `CUL-ENT-005` a `CUL-ENT-008`, `CUL-BR-007` a `CUL-BR-021`, `CUL-BR-026`.
- **Tareas que pasan a En verificación:** `CUL-TASK-003`, `CUL-TASK-004`, `CUL-TASK-005`, `CUL-TASK-006`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** En verificación.
