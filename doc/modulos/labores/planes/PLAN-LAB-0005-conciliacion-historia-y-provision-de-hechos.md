---
type: plan
id: PLAN-LAB-0005
title: "Conciliación, historia y provisión de hechos de Labor"
module: "LAB"
task: "LAB-TASK-006 y LAB-TASK-007"
status: Borrador
mode: estandar
created: 2026-11-27
approved_by: null
---

# PLAN-LAB-0005 — Conciliación, historia y provisión de hechos de Labor

## 1. Objetivo y alcance

- **Tareas:** `LAB-TASK-006` y `LAB-TASK-007`.
- **Implementa:** 
  - `LAB-UC-012` — Comparar asistencia e imputación (contraste con el módulo de Personal).
  - `LAB-UC-013` — Consultar historia de Labores por Campaña (reconstrucción multi-versión y trazabilidad).
  - `LAB-UC-014` — Proveer hechos confirmados de Labor (puerto público para liquidación en PER, COS y REP).
- **Entidades:** Modelos de lectura y consultas proyectadas sobre `EjecucionLabor`, `VersionEjecucion`, `ParticipacionLabor`, `IntervaloParticipacion`, `ConsumoLabor` y `OrdenLabor`.
- **Reglas:** `LAB-BR-003` a `LAB-BR-005`, `LAB-BR-014`, `LAB-BR-015`, `LAB-BR-017` (No remuneración en Labores), `LAB-BR-025`, `LAB-BR-027`, `LAB-BR-029`, `LAB-BR-030`.
- **Resultado observable:** 
  1. El Administrador podrá contrastar en tiempo real las horas de presencia registradas en Personal contra las horas imputadas en Labores, detectando desvíos sin alterar las fuentes.
  2. Administradores y Capataces (bajo alcance territorial) podrán consultar la historia completa de cualquier Campaña, navegando versiones vigentes y sustituidas.
  3. Labores expondrá su API interna (`ProveedorHechosLaborPublicoPuerto`) para que Personal consulte los hechos operativos individuales (tiempos, cantidades, unidades canónicas, porcentajes y estado de confirmación/anulación) sin transferir importes ni cálculos de tarifas.
- **No incluye:**
  - Registro o modificación de fichadas de asistencia (propiedad de `PER`).
  - Cálculo de devengos, liquidaciones o tarifas (propiedad de `PER`).
  - Almacenamiento de reportes consolidados o tableros BI (propiedad de `REP`).

## 2. Preparación

- [x] Todos los ítems del alcance están `Aprobado` (`LAB-UC-012`, `LAB-UC-013`, `LAB-UC-014`, reglas asociadas).
- [x] Ninguna pregunta bloqueante abierta afecta el alcance.
- [x] `PLAN-LAB-0004` (en curso de aprobación) provee la confirmación y el versionado sustituido/anulado.
- [x] `LAB-DEP-004` (PER): Contrato acordado en `LAB-Q-023` y `PER-Q-040` para provisión de hechos limpios sin montos.
- [x] `LAB-DEP-008` (ACC): Permisos de consulta y comparación por rol y alcance territorial.

**Bloqueos del plan:** Depende lógicamente de la ejecución de `PLAN-LAB-0004`.

## 3. Contexto actual

- [H] `src/modulos/labores/` tiene implementados los agregados de tipos, órdenes y ejecuciones.
- [H] El módulo de Personal (`PER`) ya dispone de estructuras de asistencia y devengos.
- [H] Falta la capa de lectura analítica, el comparador de asistencia y el puerto público exportado de LAB para consumidores.

## 4. Decisiones

### D-01 — Integración para comparación de asistencia (`LAB-UC-012`)

| Opción | A favor | En contra |
|---|---|---|
| A: Caso de uso en Aplicación que consulta intervalos confirmados en LAB y consume `ProveedorAsistenciaPersonalPuerto`, calculando en memoria la matriz de diferencias (tiempo no imputado, exceso, coincidencia) | Lógica pura en aplicación; desacoplada; no modifica bases de datos de ninguno de los dos módulos | Requiere traer los intervalos del rango consultado |
| B: Query SQL cruzando directamente tablas de LAB y PER | Una sola consulta | Viola la encapsulación modular y acopla esquemas de base de datos (`ADR-0002`) |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: alineado con `ADR-0002` (Monolito modular).

### D-02 — Exposición de hechos confirmados (`LAB-UC-014`)

| Opción | A favor | En contra |
|---|---|---|
| A: Proveedor público tipado `ProveedorHechosLaborPublicoPuerto` exportado por `LaboresModule` con DTOs inmutables | Máxima performance en monolito modular; tipado estricto en tiempo de compilación; desacoplado | Ninguno |
| B: Llamadas HTTP internas en localhost | Aislamiento de red | Sobrecarga de serialización innecesaria dentro del mismo monolito |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: patrón canónico del proyecto (`doc/arquitectura.md` §5).

### D-03 — Respeto irrestricto de no-remuneración (`LAB-BR-017`)

| Opción | A favor | En contra |
|---|---|---|
| A: Los DTOs de hechos expuestos contienen únicamente `empleadoId`, `horas`, `cantidadIndividual`, `unidadCanonica`, `porcentajeOperativo`, `numeroVersion` y `estado`; sin ningún campo de dinero | Cumple 100% la separación de responsabilidades con `PER` | Ninguno |
| B: Incluir estimaciones de costo | Viola la especificación | Viola `LAB-BR-017` |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Propuesta (Opción A).
- **ADR:** No: regla innegociable aprobada.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | DTOs de Comparación, Historia y Hechos Públicos | Aplicación | `LAB-BR-014`, `LAB-BR-017`, `LAB-BR-029` | `src/modulos/labores/aplicacion/dtos/` (`comparacion-asistencia.dto.ts`, `hecho-labor-publico.dto.ts`, `historia-campania.dto.ts`) | Tipado estricto y ausencia total de campos monetarios |
| T02 | Casos de uso de Consulta Histórica y Comparación de Asistencia | Aplicación | `LAB-UC-012`, `LAB-UC-013` | `src/modulos/labores/aplicacion/casos-uso/` (`comparar-asistencia-labor.caso-uso.ts`, `consultar-historia-labores.caso-uso.ts`) | Pruebas unitarias con dobles de prueba validando contrastes de horas y aislamiento de tenant |
| T03 | Servicio de Aplicación y Puerto Público `ProveedorHechosLaborPublico` | Aplicación / Contratos | `LAB-UC-014` | `src/modulos/labores/aplicacion/puertos/proveedor-hechos-labor-publico.puerto.ts`, `src/modulos/labores/aplicacion/servicios/proveedor-hechos-labor-publico.servicio.ts` | Pruebas unitarias de entrega de hechos vigentes, correcciones y anulaciones |
| T04 | Adaptador de Asistencia de Personal | Infraestructura | `LAB-DEP-004` | `src/modulos/labores/infraestructura/adaptadores/personal-asistencia.adaptador.ts` | Pruebas unitarias de integración con el puerto de Personal |
| T05 | Controladores HTTP para Comparación e Historia | API / Presentación | `LAB-UC-012`, `LAB-UC-013` | `src/modulos/labores/presentacion/controladores/historia-labores.controller.ts`, `src/modulos/labores/presentacion/controladores/comparacion-asistencia.controller.ts` | Pruebas unitarias de controladores y permisos |
| T06 | Exportación pública en `LaboresModule` | Configuración | `LAB-TASK-007` | `src/modulos/labores/labores.module.ts`, `src/modulos/labores/index.ts` | Verificación de inyección de `ProveedorHechosLaborPublico` en otros módulos |
| T07 | Pruebas de aceptación y contrato | Aceptación / QA | `LAB-UC-012` (`@AC-01` a `@AC-03`), `LAB-UC-013` (`@AC-01` a `@AC-06`), `LAB-UC-014` (`@AC-01` a `@AC-06`) | `src/modulos/labores/pruebas/aceptacion/historia-y-hechos.aceptacion.spec.ts` | Ejecución de suite de aceptación completa |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias | Lógica de comparación y hechos | `npm run test -- src/modulos/labores/pruebas/aplicacion` |
| Aceptación | `@LAB-UC-012`, `@LAB-UC-013`, `@LAB-UC-014` | `npm run test -- src/modulos/labores/pruebas/aceptacion` |
| Suite integral módulo | Módulo completo LAB | `npm run test -- src/modulos/labores/pruebas` |

- **Migración de datos:** No requiere nuevas tablas; consume índices existentes en `lab_ejecuciones_labor` y `lab_versiones_ejecucion`.
- **Rollback:** No aplica (capa de lectura y provisión).

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | N/A | El alcance respeta estrictamente lo aprobado |

**Aprobación del plan:** Pendiente de aprobación del Ingeniero.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | — | Pendiente | — |
| T02 | — | Pendiente | — |
| T03 | — | Pendiente | — |
| T04 | — | Pendiente | — |
| T05 | — | Pendiente | — |
| T06 | — | Pendiente | — |
| T07 | — | Pendiente | — |

## 9. Evidencia

*(A completar durante la Fase 3)*

## 10. Conclusiones y seguimiento

*(A completar durante la Fase 4)*
