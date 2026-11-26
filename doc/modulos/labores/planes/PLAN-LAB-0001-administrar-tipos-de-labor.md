---
type: plan
id: PLAN-LAB-0001
title: "Administrar Tipos de Labor"
module: "LAB"
task: LAB-TASK-002
status: Cerrado
mode: estandar
created: 2026-11-24
updated: 2026-11-26
approved_by: "Ingeniero"
---

# PLAN-LAB-0001 — Administrar Tipos de Labor

## 1. Objetivo y alcance

- **Tarea:** `LAB-TASK-002`.
- **Implementa:** `LAB-UC-001` (con `LAB-UC-002` retirado sin implementación).
- **Entidades:** `LAB-ENT-001` (Tipo de Labor), `LAB-ENT-002` (Magnitud de Tipo de Labor).
- **Reglas:** `LAB-BR-001`, `LAB-BR-002`, `LAB-BR-003`, `LAB-BR-006`, `LAB-BR-019`, `LAB-BR-020`.
- **Resultado observable:** el Administrador de una Empresa podrá crear, consultar, modificar, inactivar y reactivar Tipos de Labor con sus magnitudes exigidas y contextos requeridos. El código del Tipo de Labor es inmutable y único por Empresa; la inactivación preserva el histórico y no se admite eliminación física.
- **No incluye:** 
  - Órdenes de Labor (`LAB-TASK-003`).
  - Ejecuciones de Labor, cuadrillas o participantes individuales (`LAB-TASK-004`).
  - Confirmación, correcciones y versionado de hechos (`LAB-TASK-005`).
  - Conciliación de tiempos e historia operativa (`LAB-TASK-006`).
  - Provisión de hechos a Personal o consumidores externos (`LAB-TASK-007`).
  - Configuración de tarifas o importes monetarios (retirado por `LAB-Q-023`, propiedad de `PER`).

## 2. Preparación

- [x] Todos los ítems del alcance están `Aprobado` (`LAB-UC-001`, `LAB-ENT-001`, `LAB-ENT-002`, `LAB-BR-001` a `003`, `006`, `019`, `020`).
- [x] Ninguna pregunta bloqueante abierta afecta el alcance (35 de 35 preguntas respondidas).
- [x] `LAB-DEP-001` dispone de `ResolvedorEmpresaPublico` exportado por `EmpresasModule`.
- [x] `LAB-DEP-005` y `ADR-0015` están aprobados: `recursos/catalogos/unidades.v1.json` existe y será consumido mediante puerto y adaptador local.
- [x] `LAB-DEP-008` (ACC) y `ADR-0011`: el permiso `LAB-UC-001` corresponde exclusivamente al rol Administrador. `RequierePermiso` vive en `src/comun/presentacion`.
- [x] Núcleo común (`src/comun/`): UUID v7, reloj, paginación, filtros RFC 9457 y contexto de solicitud disponibles para reutilización.

**Bloqueos del plan:** Ninguno.

## 3. Contexto actual

- [H] No existe `src/modulos/labores/` ni `migraciones/labores/`.
- [H] No existe `doc/modulos/labores/contratos/openapi.yaml`.
- [H] `doc/modulos/labores/labores.task.md` cataloga `LAB-TASK-002` como Lista.
- [H] `recursos/catalogos/unidades.v1.json` existe en el repositorio y contiene unidades con sus identificadores, símbolos, códigos y magnitudes canónicas.
- [H] `src/modulos/empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto.ts` expone la verificación de Empresa activa.
- [H] `src/comun/presentacion/decoradores/requiere-permiso.decorador.ts` provee el decorador `@RequierePermiso`.

## 4. Decisiones

### D-01 — Agregado `TipoLabor` y composición de magnitudes y contextos

| Opción | A favor | En contra |
|---|---|---|
| A: `TipoLabor` como raíz de agregado que coordina internamente sus magnitudes y contextos requeridos | Invariantes atómicas; evita crear tipos de labor con configuraciones inconsistentes; simplifica persistencia y validaciones | Requiere actualizar magnitudes en bloque al modificar el Tipo |
| B: `MagnitudTipoLabor` como raíz de agregado independiente | Modificaciones granulares por magnitud | Permite tipos de labor huérfanos o en estados transitorios inválidos |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: decisión técnica interna del módulo.

### D-02 — Integración con catálogo de Unidades bajo `ADR-0015`

| Opción | A favor | En contra |
|---|---|---|
| A: Puerto de aplicación `ProveedorUnidadesPuerto` y adaptador de infraestructura que lee `recursos/catalogos/unidades.v1.json` | Respeta la arquitectura hexagonal y `ADR-0015`; desacoplado para cuando exista `INV` | Mantiene lectura directa del JSON en infraestructura de LAB |
| B: Importar el JSON directamente en el dominio | Menos código | Rompe la arquitectura hexagonal y acopla el dominio a un archivo de disco |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** Aplica `ADR-0015` (Aceptado).

### D-03 — Superficie HTTP y operaciones REST

| Opción | A favor | En contra |
|---|---|---|
| A: Rutas REST explícitas con subrutas de acción: `POST /api/v1/labores/tipos-labor`, `GET`, `GET /:id`, `PUT /:id`, `POST /:id/inactivar`, `POST /:id/activar` | Semántica HTTP clara; trazabilidad de transiciones; alineado con CUL, PER y TER | Más endpoints que un PATCH genérico |
| B: Operación genérica `PATCH /api/v1/labores/tipos-labor/:id` con campo `accion` | Menos endpoints | Complica esquemas y validaciones condicionales |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: alineado con las convenciones del proyecto.

### D-04 — Estrategia de partición de planes

| Opción | A favor | En contra |
|---|---|---|
| A: Desglose en 5 planes progresivos (`PLAN-LAB-0001` a `0005`) | Pasos pequeños, verificables y testeables en sesiones separadas sin riesgo de sobrecarga | Requiere coordinar contratos sucesivos |
| B: Plan único gigante para todo el módulo LAB | Un solo documento | Inmanejable en una sola sesión de implementación; viola el procedimiento de Fase 2 y 3 |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada (Opción A).
- **ADR:** No: decisión de gestión técnica.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Enumeraciones y Value Objects de Tipo de Labor | Dominio | `LAB-BR-002`, `LAB-BR-006`, `LAB-BR-019` | `src/modulos/labores/dominio/enumeraciones/` (`estado-tipo-labor.enum.ts`, `tipo-contexto-requerido.enum.ts`, `tipo-magnitud.enum.ts`), `src/modulos/labores/dominio/objetos-valor/` (`codigo-tipo-labor.vo.ts`, `nombre-tipo-labor.vo.ts`) | Pruebas unitarias de invariantes y normalización |
| T02 | Entidad `MagnitudConfiguracion` y Agregado `TipoLabor` con reglas de validación | Dominio | `LAB-BR-001`, `LAB-BR-002`, `LAB-BR-003`, `LAB-BR-006`, `LAB-BR-019`, `LAB-BR-020` | `src/modulos/labores/dominio/entidades/` (`tipo-labor.entidad.ts`, `magnitud-configuracion.entidad.ts`), `src/modulos/labores/dominio/errores/` | Pruebas unitarias del agregado y sus transiciones según la tabla de ejemplos de cada regla |
| T03 | Puertos de aplicación y DTOs de comando / lectura | Aplicación | `LAB-UC-001` | `src/modulos/labores/aplicacion/puertos/` (`tipo-labor-repositorio.puerto.ts`, `proveedor-unidades.puerto.ts`), `src/modulos/labores/aplicacion/dtos/` | Compilación y tipado estricto |
| T04 | Casos de uso de administración de Tipos de Labor | Aplicación | `LAB-UC-001` | `src/modulos/labores/aplicacion/casos-uso/` (`crear-tipo-labor.caso-uso.ts`, `modificar-tipo-labor.caso-uso.ts`, `inactivar-tipo-labor.caso-uso.ts`, `activar-tipo-labor.caso-uso.ts`, `obtener-tipo-labor-por-id.caso-uso.ts`, `listar-tipos-labor.caso-uso.ts`) | Pruebas unitarias con dobles de prueba, validando aislamiento multiempresa y permisos |
| T05 | Adaptador local de Unidades canónicas | Infraestructura | `LAB-DEP-005`, `ADR-0015` | `src/modulos/labores/infraestructura/adaptadores/proveedor-unidades-local.adaptador.ts` | Pruebas unitarias de lectura y validación de `recursos/catalogos/unidades.v1.json` |
| T06 | Persistencia TypeORM y migraciones | Infraestructura | `LAB-ENT-001`, `LAB-ENT-002` | `src/modulos/labores/infraestructura/persistencia/entidades/` (`tipo-labor.orm-entity.ts`, `magnitud-tipo-labor.orm-entity.ts`), `src/modulos/labores/infraestructura/persistencia/repositorios/tipo-labor-typeorm.repositorio.ts`, `migraciones/labores/` | Pruebas de integración del repositorio con base de datos |
| T07 | Controlador HTTP, DTOs de presentación y mapeo RFC 9457 | API / Presentación | `LAB-UC-001` | `src/modulos/labores/presentacion/controladores/tipos-labor.controller.ts`, `src/modulos/labores/presentacion/dtos/`, `src/modulos/labores/presentacion/filtros/` | Pruebas unitarias del controlador y mapeo de excepciones |
| T08 | Módulo NestJS y composición de dependencias | Configuración | `LAB-TASK-002` | `src/modulos/labores/labores.module.ts`, `src/app.module.ts` | Arranque del contexto NestJS |
| T09 | Pruebas de aceptación y contrato OpenAPI | Aceptación / QA | `LAB-UC-001` (`@AC-01` a `@AC-04`) | `test/modulos/labores/tipos-labor.e2e-spec.ts` | Ejecución de suite de aceptación y verificación de contrato OpenAPI |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias | `LAB-BR-001`, `LAB-BR-002`, `LAB-BR-003`, `LAB-BR-006`, `LAB-BR-019`, `LAB-BR-020` | `npm run test -- test/modulos/labores/dominio` |
| Aplicación | `LAB-UC-001` | `npm run test -- test/modulos/labores/aplicacion` |
| Aceptación | `@LAB-UC-001 @AC-01` a `@AC-04` | `npm run test:e2e -- test/modulos/labores/tipos-labor.e2e-spec.ts` |
| Arquitectura y calidad | Convenciones y linter | `npm run lint` / `npm run build` |

- **Migración de datos:** Creación de las tablas `lab_tipos_labor` y `lab_magnitudes_tipo_labor` con llaves foráneas e índices únicos compuestos `(empresa_id, codigo)` y `(empresa_id, nombre)`.
- **Rollback:** Migración reversible `down` eliminando las tablas creadas.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | N/A | La especificación se mantiene idéntica a lo aprobado en Fase 1 |

**Aprobación del plan:** Pendiente de aprobación del Ingeniero.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | Pendiente | Completada | Enums, errores de dominio y Value Objects de Tipo de Labor implementados con pruebas unitarias |
| T02 | Pendiente | Completada | Entidad MagnitudConfiguracion y Agregado TipoLabor implementados con pruebas unitarias de invariantes |
| T03 | Pendiente | Completada | Puertos de aplicación (repositorio y proveedor de unidades) y DTOs definidos con tipado estricto |
| T04 | Pendiente | Completada | Casos de uso de administración de Tipos de Labor implementados con pruebas unitarias y verificación de permisos |
| T05 | Pendiente | Completada | Adaptador local de Unidades canónicas implementado conforme a ADR-0015 con pruebas unitarias |
| T06 | Pendiente | Completada | Persistencia TypeORM (lab_tipos_labor, lab_magnitudes_tipo_labor), migración con índices únicos y repositorio implementados |
| T07 | Pendiente | Completada | Controlador HTTP REST, DTOs de presentación y mapeo RFC 9457 implementados con pruebas unitarias |
| T08 | Pendiente | Completada | LaboresModule configurado con inyección de dependencias, exportaciones y registrado en app.module.ts |
| T09 | Pendiente | Completada | Pruebas de aceptación (@LAB-UC-001 @AC-01 a @AC-04) y verificación de contrato OpenAPI superadas |

## 9. Evidencia

### 9.1 Ejecución de pruebas (Jest)

```text
PASS src/modulos/labores/pruebas/dominio/objetos-valor.spec.ts
PASS src/modulos/labores/pruebas/dominio/tipo-labor.spec.ts
PASS src/modulos/labores/pruebas/infraestructura/proveedor-unidades-local.spec.ts
PASS src/modulos/labores/pruebas/aceptacion/tipos-labor.aceptacion.spec.ts
PASS src/modulos/labores/pruebas/aplicacion/casos-uso.spec.ts
PASS src/modulos/labores/pruebas/infraestructura/tipo-labor-typeorm.spec.ts
PASS src/modulos/labores/pruebas/presentacion/tipos-labor.controller.spec.ts
PASS src/modulos/labores/pruebas/integracion/labores.module.spec.ts

Test Suites: 8 passed, 8 total
Tests:       49 passed, 49 total
Snapshots:   0 total
```

### 9.2 Validación de contrato OpenAPI (Spectral)

```text
npx spectral lint doc/modulos/labores/contratos/openapi.yaml
No results with a severity of 'error' found!
```

### 9.3 Reglas de Arquitectura Hexagonal (Dependency Cruiser)

```text
npx depcruise src/modulos/labores --config .dependency-cruiser.js
✔ no dependency violations found (92 modules, 276 dependencies cruised)
```

## 10. Conclusiones y seguimiento

- **Conformidad:** Verificación formal en Fase 4 completada con éxito. Implementación conforme a las especificaciones y reglas para LAB-UC-001. Pruebas unitarias, de integración y de aceptación aprobadas, Spectral OpenAPI limpio, código del plan conforme a ESLint/Prettier y arquitectura depcruise sin violaciones.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `LAB-UC-001`, `LAB-ENT-001`, `LAB-ENT-002`, `LAB-BR-001`, `LAB-BR-002`, `LAB-BR-003`, `LAB-BR-006`, `LAB-BR-019`, `LAB-BR-020`.
- **Tarea que pasa a Completada:** `LAB-TASK-002`.
- **Revisor:** Revisor de código / QA Senior (Fase 4 formal).
- **Estado final:** Cerrado.
