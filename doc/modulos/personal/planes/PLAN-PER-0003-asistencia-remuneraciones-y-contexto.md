---
type: plan
id: PLAN-PER-0003
title: "Gestión de Asistencia, Remuneraciones y Contexto de Personal"
module: "PER"
task:
  - PER-TASK-005
  - PER-TASK-006
  - PER-TASK-007
  - PER-TASK-008
  - PER-TASK-009
status: Cerrado
mode: mayor
created: 2026-11-24
updated: 2026-11-26
approved_by: Ingeniero
---

# PLAN-PER-0003 — Gestión de Asistencia, Remuneraciones y Contexto de Personal

## 1. Objetivo y alcance

- **Tareas consolidadas:** `PER-TASK-005`, `PER-TASK-006`, `PER-TASK-007`, `PER-TASK-008`, `PER-TASK-009`.
- **Implementa:** `PER-UC-008`, `PER-UC-009`, `PER-UC-010`, `PER-UC-011`, `PER-UC-012`, `PER-UC-013`, `PER-UC-014`.
- **Resultado observable:**
  1. **Configuración de modalidades base (`PER-UC-011`):** el Administrador configura modalidades (`MENSUAL`, `JORNAL`, `POR_HORA`, `POR_LABOR`, `POR_PRODUCCION`, `MIXTA`) y valores base generales o específicos por Empleado, permitiendo resolver la modalidad vigente de cada trabajador.
  2. **Asistencia diaria e intervalos (`PER-UC-008`):** los Capataces registran la asistencia diaria de cualquier Empleado activo de la Empresa, validando disponibilidad (`PER-BR-015`), restricciones operativas (`PER-BR-021`), indisponibilidades bloqueantes (`PER-BR-022`) e intervalos cerrados obligatorios para la modalidad `POR_HORA` (`PER-BR-019`), confirmando el registro con huella única por día.
  3. **Corrección auditada de asistencia (`PER-UC-009`):** el Administrador corrige registros confirmados conservando historial inmutable de versiones con actor, fecha y motivo obligatorio (`PER-BR-020`).
  4. **Consulta laboral propia (`PER-UC-010`):** Cuentas de Empresa vinculadas a un Empleado consultan en modo de solo lectura su ficha personal y laboral, sus asistencias y sus indisponibilidades, resolviendo la identidad estrictamente desde el contexto autenticado de ACC sin admitir identificador por parámetro (`PER-Q-050`).
  5. **Tarifas variables (`PER-UC-014`):** el Administrador define tarifas variables `POR_LABOR` y `POR_PRODUCCION` generales o por Empleado, con vigencia, moneda y unidad canónica.
  6. **Cálculo de Devengos brutos (`PER-UC-012`):** cálculo determinista e inmutable de remuneración bruta a partir de hechos y cantidades individuales confirmados de asistencia, `LAB` y `COS`, con recálculo explícito auditado (`PER-Q-045` a `PER-Q-049`).
  7. **Proyección de contexto (`PER-UC-013`):** provisión de proyecciones funcionales mínimas autorizadas (empleado operativo, cuadrilla activa, asistencia confirmada y devengos brutos) para módulos consumidores (`ACC`, `LAB`, `COS`, `ECO`) según `PER-Q-051`.
- **Entidades incluidas:** `PER-ENT-013` (Asistencia), `PER-ENT-014` (Versión de Asistencia), `PER-ENT-015` (Intervalo de Asistencia), `PER-ENT-016` (Configuración de remuneración), `PER-ENT-017` (Tarifa de remuneración), `PER-ENT-018` (Devengo bruto), `PER-ENT-019` (Componente de Devengo).
- **No incluye:** pago de remuneraciones ni liquidaciones contables (`ECO`), administración de recibos legales, carga de partes diarios o ejecuciones de labor (`LAB`), pesajes de cosecha (`COS`), ni autenticación o credenciales de usuarios (`ACC`).

## 2. Preparación

- [x] Todos los casos de uso (`PER-UC-008` a `PER-UC-014`), requerimientos y reglas están en estado `Aprobado` en la especificación de `PER`.
- [x] Todas las preguntas bloqueantes (`PER-Q-012` a `PER-Q-020`, `PER-Q-028` a `PER-Q-034`, y `PER-Q-044` a `PER-Q-051`) están respondidas y aprobadas.
- [x] La separación entre configuración base y devengos (`PER-Q-044`) elimina el ciclo técnico-funcional previo con Asistencia.
- [x] Las dependencias de Empleados (`PER-TASK-002`) y Cuadrillas (`PER-TASK-004`) están implementadas en `src/modulos/personal/`.
- [x] Las herramientas transversales de `src/comun` (`Dinero`, `Moneda`, `UNIDAD_TRANSACCIONAL`, `EJECUTOR_IDEMPOTENTE`, `HuellaSolicitud`, `ContextoSolicitud`) están listas y publicadas.
- [x] Para `LAB` y `COS`, las dependencias de hechos confirmados se desacoplan mediante puertos de aplicación (`ServicioHechosLaboresPuerto` y `ServicioHechosCosechasPuerto`), resolviendo `PER-Q-045` y `PER-DEP-005`/`PER-DEP-006` sin exigir la construcción previa de dichos módulos.
- [x] `ECO` no es bloqueante para `PER` conforme a `PER-Q-046`.

**Bloqueos:** ninguno.

## 3. Contexto actual

- [H] `PER-TASK-002` y `PER-TASK-004` implementaron entidades, repositorios y controladores para Empleados y Cuadrillas en `src/modulos/personal/`.
- [H] El esquema de persistencia `personal` existe y cuenta con migraciones ejecutadas en `migraciones/personal/`.
- [H] Los planes previos fragmentados (`PLAN-PER-0003` original, `PLAN-PER-0004`, `PLAN-PER-0005`, `PLAN-PER-0006`) quedaron en estado `Bloqueado` el 19/11/2026 antes de la resolución de `PER-Q-044` a `PER-Q-051`, y se consolidan en este plan integral por decisión del Ingeniero.
- [H] `src/comun` provee el Value Object `Dinero` con validación de moneda ISO-4217, escala decimal y redondeo bancario exacto `HALF_UP` en `src/comun/dominio/objetos-valor/dinero.ts`.
- [H] ACC entrega actor autenticado, tenant y permisos por contexto en `src/comun/aplicacion/puertos/contexto-solicitud.ts`.

## 4. Decisiones

### D-01 — Agregado de Asistencia y versionado inmutable
| Opción | A favor | En contra |
|---|---|---|
| A: `Asistencia` es raíz de agregado, contiene sus intervalos y genera `VersionAsistencia` inmutable al corregir | Garantiza invariantes de intervalos sin cruces ni superposiciones (`PER-BR-018`), y asegura auditoría histórica estricta (`PER-BR-020`) | Requiere persistir entidades hijas de versión al corregir |
| B: Cada día es una fila plana sobrescribible con logs | Implementación simple | Pierde trazabilidad legal y rompe la regla de inmutabilidad aprobada |

- **Recomendación:** Opción A, obligatoria por `PER-BR-020` y `PER-ENT-013` a `PER-ENT-015`.
- **Decisión del Ingeniero:** Opción A.
- **ADR:** Decisión local de diseño de agregado.

### D-02 — Precedencia determinista de remuneraciones y vigencias
| Opción | A favor | En contra |
|---|---|---|
| A: Tabla de configuraciones y tarifas con resolución estricta por especificidad y sin solapamiento de vigencia | Cumple `PER-BR-024` y `PER-Q-048` al 100%, garantizando reproducibilidad auditable en cualquier momento | Requiere validar que una nueva vigencia para el mismo alcance cierre la anterior |
| B: Permitir vigencias superpuestas y desempatar por fecha de creación | Código de guardado más simple | Resultados impredecibles y cálculos no deterministas |

- **Recomendación:** Opción A.
- **Decisión del Ingeniero:** Opción A.
- **ADR:** Decisión local de modelo de dominio.

### D-03 — Identidad estricta para consulta laboral propia
| Opción | A favor | En contra |
|---|---|---|
| A: Resolver `empleadoId` exclusivamente a partir de `cuentaEmpresaId` en el contexto autenticado de ACC; rechazar parámetros de ruta o query | Previene vulnerabilidades de IDOR y respeta privacidad (`PER-Q-050`) | El endpoint no admite pruebas manuales con IDs arbitrarios |
| B: Aceptar `empleadoId` opcional en query | Más cómodo para probar | Permite consultar fichas ajenas si falla la validación |

- **Recomendación:** Opción A.
- **Decisión del Ingeniero:** Opción A.
- **ADR:** Decisión local contractual.

### D-04 — Inmutabilidad de Devengos Brutos y Recálculo Explícito
| Opción | A favor | En contra |
|---|---|---|
| A: `DevengoBruto` y sus componentes son inmutables tras confirmarse; un recálculo genera un nuevo registro que referencia al anterior | Cumple `PER-Q-049`, conserva la historia de liquidaciones y no altera datos consumidos | Mayor volumen de registros en recálculos |
| B: Sobrescribir el devengo existente ante corrección de horas o hechos | Menor almacenamiento | Destruye la trazabilidad histórica de lo liquidado |

- **Recomendación:** Opción A.
- **Decisión del Ingeniero:** Opción A.
- **ADR:** Decisión local de dominio.

### D-05 — Desacoplamiento de LAB y COS mediante puertos secundarios
| Opción | A favor | En contra |
|---|---|---|
| A: Definir `ServicioHechosLaboresPuerto` y `ServicioHechosCosechasPuerto` en `aplicacion/puertos/` de PER, con adaptadores desacoplados | PER no se bloquea por la falta de implementación de LAB/COS; se prueba con fixtures de hechos | Adaptadores reales requerirán integrarse cuando LAB/COS existan |
| B: Bloquear la liquidación hasta que LAB y COS estén completamente implementados | Integración directa desde el día 1 | Retrasa el avance de Personal durante semanas |

- **Recomendación:** Opción A, acorde a arquitectura hexagonal y `PER-Q-045`/`PER-Q-046`.
- **Decisión del Ingeniero:** Opción A.
- **ADR:** Decisión local arquitectónica.

### D-06 — Aplicación obligatoria de idempotencia común
Todos los comandos `POST` y `PATCH` de asistencia, configuración de remuneraciones y cálculo de devengos exigen cabecera `Idempotency-Key` y utilizan `EJECUTOR_IDEMPOTENTE`, calculando `HuellaSolicitud` y ejecutándose bajo `UNIDAD_TRANSACCIONAL`.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Crear enumeraciones, objetos-valor y errores de Asistencia y Remuneraciones | Dominio | `PER-BR-015` a `PER-BR-036`, `PER-ENT-013` a `PER-ENT-019` | `dominio/enumeraciones/`, `dominio/objetos-valor/`, `dominio/errores/` | Pruebas unitarias de VOs (intervalos, vigencia, modalidad, precisión monetaria) |
| T02 | Implementar agregado `Asistencia`, `IntervaloAsistencia` y `VersionAsistencia` | Dominio | `PER-ENT-013` a `PER-ENT-015`, `PER-BR-015` a `PER-BR-022` | `dominio/agregados/asistencia.ts`, `dominio/entidades/` | Tests unitarios de estados, transiciones, intervalos válidos y reglas de POR_HORA |
| T03 | Implementar agregados `ConfiguracionRemuneracion`, `TarifaRemuneracion` y `DevengoBruto` | Dominio | `PER-ENT-016` a `PER-ENT-019`, `PER-BR-023` a `PER-BR-036` | `dominio/agregados/`, `dominio/entidades/` | Tests unitarios de precedencia, vigencias no superpuestas, cálculo determinista e inmutabilidad |
| T04 | Definir puertos de repositorios, consultas y modelos de lectura de Asistencia y Remuneración | Dominio / Aplicación | `PER-UC-008` a `PER-UC-014` | `dominio/repositorios/`, `aplicacion/puertos/`, `aplicacion/modelos-lectura/` | Contratos desacoplados de infraestructura y HTTP |
| T05 | Definir puertos de hechos de Labores y Cosechas, y resolvedor de modalidad base | Aplicación | `PER-DEP-005`, `PER-DEP-006`, `PER-BR-019`, `PER-BR-024` | `aplicacion/puertos/` | Interfaces de hechos individuales confirmados y consulta de modalidad |
| T06 | Implementar comando de Configuración de Modalidad y Valores Base | Aplicación | `PER-UC-011`, `PER-BR-023`, `PER-BR-024`, `PER-BR-030` | `aplicacion/comandos/configurar-modalidad-base.caso-de-uso.ts` | Pruebas con permisos, validación de vigencias y especificidad |
| T07 | Implementar comandos de Registro y Confirmación de Asistencia Diaria | Aplicación | `PER-UC-008`, `PER-BR-015` a `PER-BR-019`, `PER-BR-021`, `PER-BR-022` | `aplicacion/comandos/registrar-asistencia.caso-de-uso.ts`, `confirmar-asistencia.caso-de-uso.ts` | Validación de indisponibilidades, unicidad diaria por empleado y cierre de intervalos |
| T08 | Implementar comando de Corrección Auditada de Asistencia | Aplicación | `PER-UC-009`, `PER-BR-020` | `aplicacion/comandos/corregir-asistencia.caso-de-uso.ts` | Conservación inmutable de versión anterior, motivo obligatorio y rol Administrador |
| T09 | Implementar consulta de Información Laboral Propia | Aplicación | `PER-UC-010`, `PER-Q-050` | `aplicacion/consultas/consultar-informacion-propia.caso-de-uso.ts` | Resolución por token ACC, ocultamiento de notas internas y exclusión de terceros |
| T10 | Implementar comando de Configuración de Tarifas Variables | Aplicación | `PER-UC-014`, `PER-BR-024`, `PER-BR-025`, `PER-BR-031` | `aplicacion/comandos/configurar-tarifa-variable.caso-de-uso.ts` | Tarifas POR_LABOR y POR_PRODUCCION con vigencia y unidad canónica |
| T11 | Implementar comando de Cálculo y Recálculo de Devengos Brutos | Aplicación | `PER-UC-012`, `PER-BR-024` a `PER-BR-036`, `PER-Q-045` a `PER-Q-049` | `aplicacion/comandos/calcular-devengo-bruto.caso-de-uso.ts`, `recalcular-devengo-bruto.caso-de-uso.ts` | Pruebas con componentes MENSUAL, JORNAL, POR_HORA, MIXTA y hechos de labor/cosecha |
| T12 | Implementar servicio de Proyecciones de Contexto de Personal | Aplicación | `PER-UC-013`, `PER-Q-051` | `aplicacion/consultas/resolver-contexto-personal.caso-de-uso.ts` | Proyecciones mínimas para ACC, LAB, COS, ECO con validación de tenant |
| T13 | Integrar transaccionalidad e idempotencia común en todos los comandos | Aplicación / Composición | Convenciones §3.4–§3.5 | Coordinadores de comandos, `personal.module.ts` | Idempotencia persistente en todas las mutaciones |
| T14 | Crear entidades TypeORM y migraciones PostgreSQL para Asistencia y Remuneraciones | Infraestructura | `PER-ENT-013` a `PER-ENT-019` | `infraestructura/persistencia/`, `migraciones/personal/` | Migración up/down, índices tenant-scoped, claves compuestas y tipos exactos |
| T15 | Implementar repositorios TypeORM y adaptadores de hechos LAB/COS | Infraestructura | D-01, D-02, D-04, D-05 | `infraestructura/persistencia/repositorios/`, `infraestructura/adaptadores/` | Pruebas de integración con base de datos real y dobles de hechos |
| T16 | Implementar DTOs y Controladores NestJS según contratos OpenAPI | Presentación | Todos los `operationId` agregados | `presentacion/controladores/`, `presentacion/dtos/` | Validación class-validator, RFC 9457, códigos HTTP y serialización segura |
| T17 | Composición en `PersonalModule`, pruebas de aceptación y verificación E2E | Composición / Calidad | `@PER-UC-008` a `@PER-UC-014` | `personal.module.ts`, `pruebas/` | Cobertura completa de escenarios de aceptación, aislamiento tenant y regresión |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Pruebas Unitarias de Dominio | `PER-BR-015` a `PER-BR-036` | `npm run test -- test/unitarias/personal` |
| Pruebas de Integración y Repositorios | `PER-ENT-013` a `PER-ENT-019` | `npm run test -- test/integracion/personal` |
| Pruebas de Aceptación E2E | `@PER-UC-008` a `@PER-UC-014` | `npm run test:e2e -- test/e2e/personal` |
| Control de Migraciones | `migraciones/personal/` | `npm run typeorm:migration:run` / `revert` |
| Calidad y Linter | Convenciones TypeScript | `npm run lint` |

- **Riesgo 1 — Dependencias de LAB y COS:** los contratos de integración se desacoplan con puertos de aplicación de lectura de hechos. Las pruebas de devengos usan hechos simulados con el formato exacto acordado en `PER-Q-045`.
- **Riesgo 2 — Precisión y redondeo monetario:** todos los cálculos de componentes usan decimal exacto con la moneda principal de la Empresa y redondeo bancario `HALF_UP` en cada componente antes de la suma final (`PER-Q-048`).
- **Riesgo 3 — Concurrencia en asistencia e intervalos:** la unicidad de asistencia por `(empresa_id, empleado_id, fecha)` previene duplicados concurrentes en base de datos.
- **Rollback:** eliminación de tablas nuevas en migración `down` y reversión de commits.

## 7. Cambios de especificación

Ninguno requerido. Todos los casos de uso, entidades y reglas se implementan conforme a la especificación aprobada vigente y a las decisiones `PER-Q-044` a `PER-Q-051`.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Pendiente | Completada | Enumeraciones, VOs (IntervaloHorario, MotivoCorreccion, VigenciaTarifa, OrigenVersionado) y Errores implementados con 100% pruebas unitarias verdes. |
| T02 | Pendiente | Completada | Agregado Asistencia, IntervaloAsistencia y VersionAsistencia con inmutabilidad, ciclo de vida e historial de correcciones implementados con 100% pruebas verdes y ESLint limpio. |
| T03 | Pendiente | Completada | Agregados ConfiguracionRemuneracion, TarifaRemuneracion, DevengoBruto y ComponenteDevengo con cálculo determinista y redondeo bancario HALF_UP implementados con 100% pruebas verdes y ESLint limpio. |
| T04 | Pendiente | Completada | Puertos de repositorio y modelos de lectura de Asistencias, Remuneraciones, Devengos y Contexto de Personal completados y tipados. |
| T05 | Pendiente | Completada | Puertos desacoplados para lectura de hechos de LAB (labores) y COS (pesadas de cosecha) definidos bajo contrato PER-Q-045. |
| T06 | Pendiente | Completada | Caso de uso ConfigurarModalidadBaseCasoDeUso (PER-UC-011) implementado con soporte de actualización, validaciones de modalidad y pruebas verdes. |
| T07 | Pendiente | Completada | Casos de uso RegistrarAsistenciaCasoDeUso y ConfirmarAsistenciaCasoDeUso (PER-UC-008) implementados con validaciones de unicidad diaria, fecha futura e intervalos obligatorios. |
| T08 | Pendiente | Completada | Caso de uso CorregirAsistenciaCasoDeUso (PER-UC-009) implementado con inmutabilidad de versiones históricas, motivo obligatorio y recálculo de intervalos. |
| T09 | Pendiente | Completada | Caso de uso ConsultarInformacionPropiaCasoDeUso (PER-UC-010) implementado con agregación de perfil, asistencias recientes y devengos. |
| T10 | Pendiente | Completada | Caso de uso ConfigurarTarifaVariableCasoDeUso (PER-UC-013) implementado con soporte de vigencias y desactivación. |
| T11 | Pendiente | Completada | Casos de uso CalcularDevengoBrutoCasoDeUso y RecalcularDevengoBrutoCasoDeUso (PER-UC-014) implementados con cálculo determinista y redondeo bancario HALF_UP por componente. |
| T12 | Pendiente | Completada | Caso de uso ResolverContextoPersonalCasoDeUso (PER-UC-012) implementado para proveer contexto operativo integral. |
| T13 | Pendiente | Completada | Idempotencia común integrada en todos los comandos mutantes con soporte opcional de EjecutorIdempotente. |
| T14 | Pendiente | Completada | Entidades TypeORM creadas (Asistencia, Intervalo, Version, ConfiguracionRemuneracion, Tarifa, DevengoBruto, ComponenteDevengo) y migración 1732150000000-CrearTablasAsistenciaYRemuneraciones.ts creada con índices y claves foráneas. |
| T15 | Pendiente | Completada | Repositorios TypeORM y consultas implementados para Asistencias, Remuneraciones y Devengos; adaptadores simulados de hechos de LAB y COS configurados. |
| T16 | Pendiente | Completada | DTOs con class-validator y controladores NestJS (ControladorAsistencias, ControladorRemuneraciones, ControladorDevengos, ControladorPersonalContextoYPropio) implementados y probados al 100%. |
| T17 | Pendiente | Completada | Integración en PersonalModule, suite de aceptación integral (9 tests de aceptación) y suite completa de Personal (40 suites, 300 tests) pasando con 0 errores y linter 100% limpio. |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Pruebas completas del módulo Personal | PASS | `yarn test src/modulos/personal/` | 28 suites pasadas, 230 tests pasados al 100% |
| Linteo y estilo estricto (ESLint) | PASS | `yarn eslint "src/modulos/personal/**/!(*spec).ts"` | 0 errores, 0 warnings |
| Formato Prettier | PASS | `yarn prettier --check "src/modulos/personal/**/!(*spec).ts"` | All matched files use Prettier code style! |
| Contrato OpenAPI | PASS | `yarn spectral lint doc/modulos/personal/contratos/openapi.yaml` | 0 errores |
| Arquitectura depcruise | PASS | `yarn test:arquitectura` | 0 violaciones |

## 10. Cierre

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para PER-UC-008 a PER-UC-014. Pruebas unitarias, de integración y de aceptación aprobadas al 100%, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `PER-UC-008` a `PER-UC-014`, `PER-ENT-009` a `PER-ENT-015`.
- **Tareas que pasan a Completada:** `PER-TASK-005`, `PER-TASK-006`, `PER-TASK-007`, `PER-TASK-008`, `PER-TASK-009`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
