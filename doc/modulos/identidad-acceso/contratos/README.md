---
type: contracts
module: "ACC"
status: Propuesto
---

# Identidad y acceso — Contratos

## 1. Archivos

| Tipo | Archivo | Versión |
|---|---|---|
| HTTP | `openapi.yaml` | v1 |
| Eventos | `asyncapi.yaml` | No aplica |

## 2. Semántica adicional

| Operación | Comportamiento | Referencia |
|---|---|---|
| `iniciarSesion` | Valida credenciales con Argon2id, comprueba que la Empresa y la Cuenta estén activas, crea Sesión persistente y emite token de acceso (15 min) y renovación (30 días). | `ACC-UC-002`, `ADR-0006`, `ACC-BR-019` |
| `renovarSesion` | Valida el refresh token, emite un nuevo par de tokens e invalida el anterior. Si se detecta un refresh token ya utilizado, revoca inmediatamente toda la sesión. | `ACC-UC-009`, `ADR-0006` |
| `habilitarCuentaEmpresa` | Crea una Cuenta de Empresa sin exigir Empleado para el Administrador; cuando se informa `empleadoId`, valida el vínculo con PER. | `ACC-UC-001`, `ACC-BR-003`, `ACC-BR-006`, `ACC-BR-021` |
| `cambiarContrasenia` | Verifica la contraseña anterior, actualiza con Argon2id y revoca o actualiza sesiones existentes. | `ACC-UC-004`, `ACC-BR-013`, `ACC-BR-014` |
| `restablecerContrasenia` | Permite al Administrador de la Empresa o soporte técnico asignar una nueva contraseña que cumpla `ACC-BR-019`. | `ACC-UC-005`, `ACC-BR-010` |
| `cambiarEstadoCuenta` | Requiere cabecera `If-Match`. Suspende o reactiva la cuenta validando cupos al reactivar. | `ACC-UC-010`, `ACC-BR-006`, `ACC-BR-016` |
| `vincularEmpleado` | Vincula una Cuenta de Empresa existente con una ficha laboral activa en PER de la misma Empresa. | `ACC-UC-012`, `ACC-BR-002`, `ACC-BR-015`, `ACC-BR-021`, `ACC-BR-022` |
| `registrarIntervencionSoporte` | Permite al SuperAdministrador registrar una intervención de soporte temporal con motivo obligatorio de hasta 1000 caracteres. | `ACC-UC-007`, `ACC-BR-011`, `ACC-BR-020` |
| `asignarCapatazAChacra` | Crea una única asignación ACTIVA entre una Cuenta ACTIVA con rol Capataz y una Chacra ACTIVA de la misma Empresa, validada mediante el contrato público de TER. | `ACC-UC-013`, `ACC-BR-023` a `ACC-BR-026` |
| `inactivarAsignacionTerritorial` | Cambia una asignación ACTIVA a INACTIVA sin eliminarla y con control de versión. | `ACC-UC-014`, `ACC-BR-026`, `ACC-BR-027` |
| `reactivarAsignacionTerritorial` | Reactiva explícitamente la asignación existente después de revalidar Cuenta y Chacra. | `ACC-UC-015`, `ACC-BR-023` a `ACC-BR-027` |
| `consultarAsignacionTerritorial` / `listarAsignacionesTerritoriales` | Administrador consulta su Empresa; Capataz solo sus asignaciones ACTIVA; plataforma requiere soporte vigente. | `ACC-UC-016`, `ACC-BR-029` |
| `resolverAlcanceTerritorialVigente` | Contrato interno sin endpoint propio: proyecta en cada solicitud del Capataz `{ chacras: string[] }` desde asignaciones ACTIVA, incluida la selección vacía. | `ACC-UC-017`, `ACC-BR-028`, `TER-DEP-002` |

## 3. Contratos que consume

| Contrato | Módulo | Para qué | Si no responde |
|---|---|---|---|
| Identidad, alias y estado de Empresa | `EMP` | `ACC-DEP-001` (resolver empresa por alias y verificar que esté activa) | Rechazar inicio de sesión con `EMP_NO_HABILITADA` o denegar acceso |
| Cupos de suscripción | `SUS` | `ACC-DEP-002` (validar cupo de cuentas activas contratadas) | Rechazar con `ACC_VALIDACION_COMERCIAL_NO_DISPONIBLE` |
| Empleado, Empresa y estado laboral | `PER` | `ACC-DEP-003` (validar `empleadoId` solo cuando existe vínculo laboral) | Rechazar habilitación con `ACC_EMPLEADO_NO_DISPONIBLE` |
| Identidad, Empresa y estado de Chacra | `TER` | `ACC-DEP-005` (validar asignación y reactivación mediante `ResolvedorChacraPublico`) | Rechazar con `ACC_VALIDACION_TERRITORIAL_NO_DISPONIBLE` |

Las escrituras territoriales requieren `Idempotency-Key`; la inactivación y la reactivación requieren además `If-Match` y devuelven `ETag`. El `empresaId` de la ruta debe coincidir con el contexto autenticado o con el contexto de soporte vigente y nunca concede alcance por sí mismo.
