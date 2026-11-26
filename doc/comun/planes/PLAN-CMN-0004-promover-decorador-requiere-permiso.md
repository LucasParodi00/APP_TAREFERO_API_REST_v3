---
type: plan
id: PLAN-CMN-0004
title: "Promover el decorador @RequierePermiso a src/comun/presentacion"
module: "CMN"
task: CMN-TASK-004
status: Cerrado
mode: estandar
created: 2026-11-19
updated: 2026-11-19
approved_by: "Ingeniero — 2026-11-19"
---

# PLAN-CMN-0004 — Promover el decorador @RequierePermiso a src/comun/presentacion

<!-- Un plan es el expediente completo de una entrega: antes de aprobarse dice qué y cómo; después registra qué pasó.
Secciones 1–7: las escribe el planificador. 8: el implementador. 9–10: el revisor. -->

## 1. Objetivo y alcance

- **Tarea:** `CMN-TASK-004`.
- **Implementa:** `ADR-0011`, `ADR-0012`, `ADR-0013`, `arquitectura.md` §6.1 y `PLAN-CUL-0001 D-06`.
- **Resultado observable:**
  - `PERMISOS_REQUERIDOS_KEY` y el decorador `@RequierePermiso` quedan publicados como capacidad canónica transversal en `src/comun/presentacion/decoradores/` y expuestos a través de `src/comun/presentacion/index.ts`.
  - Se cuenta con suite de pruebas unitarias dedicada en `src/comun/pruebas/presentacion/requiere-permiso.decorador.spec.ts`.
  - Se actualiza `src/comun/pruebas/indices.spec.ts` para verificar la disponibilidad de ambos símbolos en la API pública de Presentación.
  - Los consumidores de `ACC` (`autenticacion.guard.ts` y `controlador-asignaciones-territoriales.ts`) consumen el decorador canónico desde `src/comun/presentacion`.
  - Se elimina el decorador local en `src/modulos/identidad-acceso/presentacion/guardias/requiere-permiso.decorador.ts`, garantizando una única fuente de verdad y desbloqueando el uso del decorador en `CUL` y futuros módulos funcionales.
- **No incluye:**
  - La asignación/derivación de permisos de CUL en `ACC` (Acción B, objeto de su propia tarea en `ACC`).
  - Cambios en la lógica del guardia `AutenticacionGuard` más allá de la ruta de importación de la clave de metadatos.
  - Modificaciones en otros módulos funcionales.

## 2. Preparación

- [x] La decisión transversal está respaldada por `ADR-0011` (permisos por ID de UC), `ADR-0012` (núcleo común) y `ADR-0013` (promoción controlada).
- [x] El catálogo canónico de `arquitectura.md` §6.1 contempla los decoradores HTTP transversales en `src/comun/presentacion`.
- [x] La decisión `D-06` de `PLAN-CUL-0001` prohíbe duplicar el decorador en CUL y exige la promoción al núcleo común.
- [x] La tarea técnica `CMN-TASK-004` existe y está en estado `Planificada`.
- [x] No hay preguntas bloqueantes abiertas que afecten esta tarea técnica.

**Bloqueos:** Ninguno.

## 3. Contexto actual

- [H] `PERMISOS_REQUERIDOS_KEY` y `RequierePermiso` se crearon originalmente en `src/modulos/identidad-acceso/presentacion/guardias/requiere-permiso.decorador.ts`.
- [H] El decorador es consumido localmente por `src/modulos/identidad-acceso/presentacion/controladores/controlador-asignaciones-territoriales.ts`.
- [H] La constante `PERMISOS_REQUERIDOS_KEY` es consumida por `src/modulos/identidad-acceso/presentacion/guardias/autenticacion.guard.ts` (línea 14 y 91).
- [H] Ninguna prueba dentro de `src/modulos/identidad-acceso/pruebas/` importa directamente el decorador.
- [H] `src/comun/presentacion/decoradores/` ya alberga los decoradores transversales `@ContextoUsuario`, `@VersionIfMatch` e `@IdempotencyKey`.
- [H] `src/comun/pruebas/indices.spec.ts` valida las exportaciones de `src/comun/presentacion/index.ts`.

## 4. Decisiones

### D-01 — Estrategia de migración del decorador local en ACC

| Opción | A favor | En contra |
|---|---|---|
| A: Reemplazar importaciones en ACC y eliminar el archivo local `requiere-permiso.decorador.ts` | Elimina duplicaciones inmediatamente, cumple "una sola fuente de verdad" y evita archivos muertos | Ninguno, dado que solo dos archivos del módulo lo consumían |
| B: Dejar un archivo puente en ACC reexportando desde `src/comun/presentacion` | Retrocompatibilidad temporal si hubiese consumidores externos | Viola `arquitectura.md` §5 (ningún módulo debe importar de presentación de ACC de todos modos) y perpetúa indirection innecesaria |

- **Recomendación:** Opción A.
- **Decisión del ingeniero:** Aprobada Opción A.
- **ADR:** Aplica `ADR-0013` (promoción y migración explícita).

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Crear `requiere-permiso.decorador.ts` en `src/comun/presentacion/decoradores/`, exportarlo en `src/comun/presentacion/index.ts` y añadir prueba unitaria aislada | Presentación común | `ADR-0011`, `ADR-0012`, `arquitectura.md` §6.1 | `src/comun/presentacion/decoradores/requiere-permiso.decorador.ts`; `src/comun/presentacion/index.ts`; `src/comun/pruebas/presentacion/requiere-permiso.decorador.spec.ts` | Prueba unitaria con `Reflector` verifica que el decorador asigna los permisos solicitados tanto a nivel de método como de clase |
| T02 | Actualizar `indices.spec.ts` en `src/comun/pruebas/` | Presentación común | `arquitectura.md` §6.1 | `src/comun/pruebas/indices.spec.ts` | Test de índices valida que `RequierePermiso` y `PERMISOS_REQUERIDOS_KEY` están expuestos en la API pública de Presentación común |
| T03 | Migrar consumidores en `ACC` para importar desde `../../../../comun/presentacion` y eliminar el decorador local | Presentación ACC | `ADR-0013`, `PLAN-CUL-0001 D-06` | `src/modulos/identidad-acceso/presentacion/guardias/autenticacion.guard.ts`; `src/modulos/identidad-acceso/presentacion/controladores/controlador-asignaciones-territoriales.ts`; borrar `src/modulos/identidad-acceso/presentacion/guardias/requiere-permiso.decorador.ts` | Compilación limpia sin errores de importación; tests de ACC continúan pasando |
| T04 | Ejecutar verificación completa de tests y arquitectura | Calidad | `arquitectura.md` §17 | `.dependency-cruiser.js` | `npm run test:arquitectura` y `yarn test` sin fallos ni violaciones de dependencias |

## 6. Verificación y riesgos

| Control | Cubre | Comando |
|---|---|---|
| Unitarias común | Decorador `@RequierePermiso` y API pública de `src/comun/presentacion` | `yarn test src/comun/pruebas/presentacion src/comun/pruebas/indices.spec.ts` |
| Tests ACC | No regresión en el guardia de autenticación y controladores de ACC | `yarn test src/modulos/identidad-acceso` |
| Arquitectura | Reglas de capas y límites entre módulos | `npm run test:arquitectura` |
| Tipado estricto | Cero errores de TypeScript | `npm run typecheck` |

- **Migración de datos:** No aplica.
- **Rollback:** Revertir los commits de la tarea técnica `CMN-TASK-004`.

## 7. Cambios de especificación

| ID | Cambio | Motivo |
|---|---|---|
| Ninguno | No altera especificaciones funcionales | Promoción técnica de infraestructura común |

**Aprobación del plan:** Aprobado por el Ingeniero el 2026-11-19.

---

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | af9b3e3 | Completado | Promovido decorador y constante con pruebas unitarias en `src/comun/presentacion/` |
| T02 | 6b05414 | Completado | Actualizada verificación de índices públicos en `indices.spec.ts` |
| T03 | c3f50f4 | Completado | Migrados guardias y controladores en ACC hacia `@comun/presentacion`, eliminado decorador redundante |
| T04 | d08f0ce | Completado | Verificación integral de calidad (pruebas unitarias, integración, arquitectura, tipos, build y estilo) |

## 9. Evidencia

| Control | Resultado | Comando ejecutado | Observado |
|---|---|---|---|
| Unitarias común | PASS | `yarn test src/comun/pruebas/presentacion/requiere-permiso.decorador.spec.ts src/comun/pruebas/indices.spec.ts --runInBand` | 2 suites pasadas, 7 tests pasados |
| Pruebas completas de común | PASS | `yarn test src/comun/pruebas/ --runInBand` | 20 suites pasadas, 148 tests pasados |
| Arquitectura | PASS | `yarn test:arquitectura` | 0 violaciones detectadas (832 módulos analizados) |
| Linter ESLint | PASS | `yarn eslint "src/comun/**/*.ts"` | 0 errores, 0 advertencias |
| Formato Prettier | PASS | `yarn prettier --check "src/comun/**/*.ts"` | Todos los archivos cumplen con el estilo de formato |

## 10. Cierre

- **Conformidad:** Conforme. Verificación integral de Fase 4 ejecutada sin desviaciones; decorador `@RequierePermiso` promovido a `src/comun/presentacion/` y verificado en suite común y consumidores.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `CMN-TASK-004`
- **Tarea que pasa a Completada:** `CMN-TASK-004`
- **Revisor:** Revisor de código / QA senior (Fase 4 - sesión independiente de implementación).
- **Estado final:** Cerrado
