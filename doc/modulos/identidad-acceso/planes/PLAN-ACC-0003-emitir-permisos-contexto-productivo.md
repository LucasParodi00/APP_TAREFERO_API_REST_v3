---
type: plan
id: PLAN-ACC-0003
title: 'Emitir permisos de Contexto productivo'
module: 'ACC'
task:
    - ACC-TASK-007
status: Cerrado
mode: estandar
created: 2026-11-20
updated: 2026-11-20
approved_by: 'Parodi Lucas - 20/11/2026'
---

# PLAN-ACC-0003 — Emitir permisos de Contexto productivo

## 1. Objetivo y alcance

- **Tarea:** `ACC-TASK-007`.
- **Implementa:** la emisión mediante `ACC-UC-003` y `ACC-DEP-004` de los permisos aprobados `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012` y `CUL-UC-013`, conforme a `ADR-0011` y a la matriz de `contexto-productivo.use-case.md`.
- **Resultado observable:** cada `ContextoSolicitud` construido por ACC contiene, además de los permisos ACC vigentes, exactamente los permisos CUL que corresponden a los roles actuales de la Cuenta de Empresa o del Usuario de plataforma. Los módulos consumidores pueden declararlos mediante `RequierePermiso` y repetir en Aplicación las condiciones dependientes de Empresa, soporte, alcance y datos.
- **No incluye:** implementar CUL; autorizar recursos concretos; crear roles o permisos configurables; persistir permisos por Cuenta; modificar tokens; crear endpoints; cambiar el OpenAPI; emitir permisos de otros módulos; corregir los otros bloqueos de `PLAN-CUL-0001` relacionados con el catálogo transitorio y TER.

## 2. Preparación

- [x] `ACC-TASK-007` existe, está `Lista` y depende de `ACC-TASK-003`, `CUL-TASK-001` y `CUL-DEP-003`.
- [x] `ACC-TASK-003` está implementada y en verificación; ACC construye el `ContextoSolicitud` canónico desde sesión, Cuenta, roles y Empresa vigentes.
- [x] `CUL-TASK-001` está `Completada` y la especificación de Contexto productivo está `Aprobado`.
- [x] La matriz de CUL aprueba los cuatro permisos de esta entrega y define sus actores.
- [x] `ADR-0011` establece que el identificador de UC es el código de permiso y prohíbe un catálogo redundante.
- [x] `src/modulos/identidad-acceso/aplicacion/servicios/catalogo-permisos.ts` es el punto único actual para derivar permisos por rol.
- [x] `RequierePermiso` y `PERMISOS_REQUERIDOS_KEY` ya existen en `src/comun/presentacion`; no se requiere una tarea CMN.
- [x] No existen preguntas bloqueantes ni cambios funcionales pendientes para esta matriz.
- [x] No se expone un UC HTTP nuevo de ACC; el OpenAPI vigente ya representa `permisos` como colección en la autorización.
- [ ] El Ingeniero aprueba este plan y sus decisiones D-01 a D-05.

**Estado de preparación:** sin bloqueos para aprobar el plan. Su ejecución resuelve únicamente el prerrequisito de permisos ACC de `PLAN-CUL-0001`; no cambia automáticamente el estado de ese plan porque conserva otros prerrequisitos bajo sus respectivos dueños.

## 3. Contexto actual

- `src/modulos/identidad-acceso/aplicacion/servicios/catalogo-permisos.ts` contiene `PERMISOS_POR_ROL` y `derivarPermisos`; actualmente solo emite identificadores `ACC-*`.
- `src/modulos/identidad-acceso/presentacion/guardias/autenticacion.guard.ts` llama a `derivarPermisos` tanto para plataforma como para Cuentas de Empresa y coloca el resultado en `ContextoSolicitud.permisos`.
- `src/modulos/identidad-acceso/aplicacion/consultas/consultar-autorizacion-vigente.caso-de-uso.ts` devuelve una copia de los permisos del contexto; no mantiene un segundo catálogo.
- `src/comun/aplicacion/puertos/contexto-solicitud.ts` ya define `permisos: readonly string[]` y no necesita cambios.
- `src/comun/presentacion` publica `RequierePermiso`; el decorador expresa el UC requerido, mientras ACC autentica y emite permisos.
- `src/modulos/identidad-acceso/pruebas/aplicacion/alcance-territorial-vigente.spec.ts` prueba el catálogo actual; `pruebas/presentacion/guardias.spec.ts` prueba la construcción del contexto.
- La línea base focalizada del 2026-11-20 pasa: 2 suites y 17 pruebas de catálogo, alcance y guard.
- `PLAN-CUL-0001` declara que CUL verificará nuevamente en Aplicación las condiciones de Empresa, soporte, alcance y datos; recibir un permiso no sustituye esas reglas.

## 4. Decisiones

### D-01 — Matriz exacta de permisos CUL

Se ampliará el catálogo existente con esta matriz cerrada:

| Rol vigente | Permisos CUL emitidos | Permisos CUL expresamente no emitidos |
|---|---|---|
| `SUPER_ADMINISTRADOR` | `CUL-UC-001`, `CUL-UC-002` | `CUL-UC-012`, `CUL-UC-013` |
| `ADMINISTRADOR` | `CUL-UC-002`, `CUL-UC-012`, `CUL-UC-013` | `CUL-UC-001` |
| `CAPATAZ` | Ninguno en esta entrega | Los cuatro del alcance |
| `EMPLEADO` | Ninguno en esta entrega | Los cuatro del alcance |

`CUL-UC-002` es condicional: el SuperAdministrador solo mantiene Perfiles BASE y el Administrador opera en Empresa/Lote. ACC emite el permiso general aprobado; CUL aplica la condición por datos y contexto.

- **Origen:** matriz aprobada de `contexto-productivo.use-case.md`, `CUL-Q-010`, `CUL-Q-015` y `PLAN-CUL-0001`.
- **ADR:** no nuevo; aplica `ADR-0011`.

### D-02 — Un único catálogo en ACC

Los permisos CUL se agregarán a `PERMISOS_POR_ROL` dentro del catálogo existente. No se creará un catálogo en CUL, una tabla de permisos, un registro dinámico en `src/comun` ni un mapeo dentro del guard.

- `derivarPermisos` conserva la unión sin duplicados para Cuentas con más de un rol.
- Los permisos ACC existentes no se modifican ni se eliminan.
- Un rol desconocido no recibe permisos.
- **Alternativa descartada:** hacer que cada módulo añada permisos al contexto. Fragmentaría la fuente de autorización y permitiría que un consumidor se conceda permisos a sí mismo.

### D-03 — Emisión vigente por solicitud

El guard continúa cargando Cuenta, sesión y roles vigentes antes de derivar permisos. No se agregan permisos al JWT ni se persisten por Cuenta; un cambio de roles se refleja en la siguiente solicitud validada.

Para plataforma se deriva desde `SUPER_ADMINISTRADOR`. Para tenant se deriva desde los roles actuales de la Cuenta. Ningún rol, permiso, Empresa o soporte se acepta desde cabeceras o cuerpo aportados por el cliente.

### D-04 — Permiso no equivale a alcance de datos

ACC solo emite identificadores de capacidad. CUL debe aplicar defensa en profundidad:

- `CUL-UC-001`: contexto de plataforma y operación global.
- `CUL-UC-002`: Perfil BASE para plataforma o Empresa/Lote para Administrador, según contexto y datos.
- `CUL-UC-012` y `CUL-UC-013`: Administrador de la Empresa obtenida del contexto.
- soporte, Empresa, Lote, Cultivo y demás condiciones siguen bajo los UC y BR de CUL.

Este plan no agrega a SuperAdministrador los permisos empresariales `CUL-UC-012/013` ni permite que el permiso por sí solo seleccione otra Empresa.

### D-05 — Contrato y composición

No se modifica el OpenAPI de ACC: no hay operación nueva y `RespuestaAutorizacionVigente.permisos` ya es una colección de IDs de UC. Tampoco se modifica `ContextoSolicitud` ni la composición raíz.

La futura implementación de CUL declarará sus permisos con el decorador común y será dueña de sus controladores, reglas y composición. Este plan verificará la emisión real desde `AutenticacionGuard`, pero no anticipará código productivo de CUL.

## 5. Tareas

| ID | Tarea | Capa | Implementa | Archivos previstos | Verificación |
|---|---|---|---|---|---|
| T01 | Ampliar la matriz cerrada de `PERMISOS_POR_ROL` con los cuatro permisos CUL aprobados | Aplicación | D-01, D-02, `ADR-0011` | `aplicacion/servicios/catalogo-permisos.ts` | Matriz exacta; permisos ACC preservados; sin imports de CUL ni lógica de datos |
| T02 | Completar pruebas unitarias positivas y negativas del catálogo | Aplicación / Pruebas | D-01, D-02 | nueva prueba focalizada de catálogo o ampliación de la existente | SuperAdministrador, Administrador, Capataz, Empleado, rol desconocido, varios roles y ausencia de duplicados |
| T03 | Verificar la emisión por el guard para plataforma y Cuenta de Empresa | Presentación / Pruebas | `ACC-UC-003`, `ACC-DEP-004`, D-03 | `pruebas/presentacion/guardias.spec.ts` | El contexto contiene los permisos CUL correctos; roles/permisos del cliente no son autoridad; sesión y Cuenta siguen validándose |
| T04 | Verificar la consulta de autorización vigente y la separación entre permiso y alcance | Aplicación / Pruebas | D-03, D-04 | pruebas de `ConsultarAutorizacionVigente` | Permisos propagados sin segundo catálogo; Empresa y alcance no se amplían; cambio de roles cambia la siguiente resolución |
| T05 | Ejecutar regresión y registrar evidencia para el desbloqueo parcial de CUL | Calidad / Documentación | Todo el alcance | §8 y §9 de este plan | módulo ACC, tipos, build, arquitectura y diff; informar a CUL sin cambiar su estado fuera de la fase correspondiente |

## 6. Verificación y riesgos

| Control | Cobertura | Comando |
|---|---|---|
| Pruebas focalizadas | catálogo, guard y autorización vigente | `node_modules/.bin/jest.cmd identidad-acceso/pruebas/aplicacion identidad-acceso/pruebas/presentacion/guardias.spec.ts --runInBand` |
| Regresión ACC | todas las capacidades de Identidad y acceso | `node_modules/.bin/jest.cmd identidad-acceso --runInBand` |
| Tipos y compilación | contrato TypeScript y NestJS | `yarn typecheck`; `yarn build` |
| Arquitectura | dependencias y ausencia de imports CUL en ACC | `yarn test:arquitectura` |
| Contratos | confirmar que no existe cambio HTTP accidental | `yarn test:contratos` |
| Documentación | referencias y estados | `python tools/spec_lint.py doc` cuando Python esté disponible |

### Riesgos y controles

- **Escalada de privilegios:** pruebas negativas exigen que Administrador no reciba `CUL-UC-001` y que SuperAdministrador no reciba `CUL-UC-012/013`.
- **Confundir permiso con alcance:** CUL mantiene validaciones de plataforma, Empresa, Lote y datos en Aplicación; ACC no construye referencias productivas.
- **Permisos obsoletos:** se derivan de roles vigentes por solicitud y no se confían desde el JWT.
- **Duplicación de fuentes:** el cambio se limita al catálogo de ACC; `src/comun` y CUL no contienen matrices de roles.
- **Regresión de ACC:** se preservan todos los permisos existentes y se ejecuta la suite completa del módulo.
- **Falsa afirmación de desbloqueo:** completar esta tarea elimina un solo prerrequisito de `PLAN-CUL-0001`; los bloqueos de catálogo transitorio y resolver público de Lotes deben resolverse por sus dueños.
- **Composición en curso:** `src/app.module.ts` contiene cambios de otros módulos; este plan no debe sobrescribirlos ni convertir una ampliación del catálogo en una recomposición global.

## 7. Cambios de especificación

No se requieren cambios en brief, preguntas, reglas, requerimientos, casos de uso ni modelo de datos. La tarea materializa una matriz CUL ya aprobada mediante el contrato `ACC-DEP-004` existente.

## 8. Registro de ejecución

| Tarea | Commit | Estado | Notas o desviaciones |
|---|---|---|---|
| T01 | `c74b477` | Completada | Ampliación de `PERMISOS_POR_ROL` con los 4 casos de uso CUL sin lógica de datos |
| T02 | `c74b477` | Completada | 7 pruebas unitarias nuevas en `catalogo-permisos.spec.ts` (TDD, roles positivos y negativos) |
| T03 | `6b686e6` | Completada | 5 pruebas nuevas en `guardias.spec.ts` validando emisión plataforma y tenant con `@RequierePermiso` |
| T04 | `38bc6cf` | Completada | 2 pruebas nuevas en `autenticacion.spec.ts` para propagación y separación estricta permiso-alcance |
| T05 | `35b0be8` | Completada | Regresión integral ACC, typecheck, arquitectura, contratos OpenAPI y nest build |

## 9. Evidencia

| Evidencia | Resultado |
|---|---|
| Matriz funcional CUL | Aprobada; cuatro permisos y actores confirmados (`ADR-0011`, D-01) |
| Contrato común | `ContextoSolicitud.permisos` y `RequierePermiso` disponibles |
| Punto único de implementación | `catalogo-permisos.ts` usado por `AutenticacionGuard` |
| Pruebas focalizadas | PASS: 11 suites, 119 pruebas, 2026-11-20 |
| Regresión integral ACC | PASS: 30 suites, 289 pruebas, 2026-11-20 |
| Tipos TypeScript | PASS: `yarn typecheck` (`tsc --noEmit`), 0 errores |
| Arquitectura | PASS: `yarn test:arquitectura` (`depcruise`), 500 módulos, 2138 dependencias, 0 violaciones |
| Contratos OpenAPI | PASS: `yarn test:contratos` (`spectral lint`), 0 errores |
| Compilación | PASS: `yarn build` (`nest build`), 20.61s |

## 10. Cierre

- **Conformidad:** Conforme. Verificación de Fase 4 ejecutada sin desviaciones. La emisión de permisos `CUL-UC-001`, `CUL-UC-002`, `CUL-UC-012` y `CUL-UC-013` en `catalogo-permisos.ts` y su propagación en `ContextoSolicitud` cumplen estrictamente con la especificación y pasan todas las pruebas unitarias y de integración.
- **Desviaciones:** Ninguna.
- **Ítems que pasan a Implementado:** `ACC-TASK-007`.
- **Tarea que pasa a Completada:** `ACC-TASK-007`.
- **Revisor:** Revisor de código / QA senior (Fase 4 - sesión independiente de implementación).
- **Estado final:** Cerrado.
