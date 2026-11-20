---
type: use-cases
module: "COS"
status: Propuesto
owner: "Analista"
---

# Cosechas — Casos de uso

## 1. Actores

| Actor | Tipo | Origen |
|---|---|---|
| Administrador | Rol | `COS-Q-001` |
| Capataz | Rol | `COS-Q-001` |
| PER | Sistema | `B-01` |

## 2. Permisos

| Caso de uso | Administrador | Capataz | Sistema | Condición |
|---|:---:|:---:|:---:|---|
| `COS-UC-001` | Cond. | Cond. | No | Pendiente de `COS-Q-001` |
| `COS-UC-002` | Cond. | Cond. | No | Pendiente de `COS-Q-001` |
| `COS-UC-003` | No | No | Sí | PER autorizado para la Empresa |

## 3. Casos de uso

### COS-UC-001 — Registrar y confirmar una cantidad productiva individual

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Actor:** Administrador o Capataz, pendiente de distribución de responsabilidades.
- **Objetivo:** Conservar una cantidad productiva confirmada atribuida a un Empleado y a su origen.
- **Requerimientos:** `COS-REQ-001`.
- **Reglas:** `COS-BR-001` a `COS-BR-003`.

**Precondiciones**

- La Empresa, el Empleado, el origen productivo y la unidad canónica son identificables.

**Flujo principal**

1. El actor registra Empresa, origen productivo, Empleado, cantidad y unidad.
2. El sistema valida pertenencia empresarial y atribución individual.
3. COS valida la identidad canónica y compatibilidad de la unidad.
4. El actor autorizado confirma el hecho.
5. El sistema conserva su versión y estado de confirmación.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Referencia de otra Empresa | 2 | Se rechaza sin cambios | `COS_TENANT_INVALIDO` |
| Falta atribución individual | 2 | Se rechaza sin cambios | `COS_ATRIBUCION_INDIVIDUAL_INVALIDA` |
| Unidad libre o incompatible | 3 | Se rechaza sin cambios | `COS_UNIDAD_HECHO_INVALIDA` |

**Escenarios de aceptación**

```gherkin
@COS-UC-001 @AC-01
Escenario: Confirmar una cantidad individual
  Dado un Empleado y un origen productivo de la misma Empresa
  Cuando el actor autorizado confirma su cantidad con unidad canónica compatible
  Entonces el hecho conserva Empleado, origen, cantidad, unidad, versión y confirmación

@COS-UC-001 @AC-02
Escenario: Rechazar una cantidad colectiva
  Dado una producción con varios participantes
  Cuando se intenta confirmar una cantidad sin atribuirla a un Empleado
  Entonces se rechaza con COS_ATRIBUCION_INDIVIDUAL_INVALIDA

@COS-UC-001 @AC-03
Escenario: Rechazar una unidad libre
  Dado una cantidad productiva individual
  Cuando se informa “cajones aprox.” como unidad
  Entonces se rechaza con COS_UNIDAD_HECHO_INVALIDA
```

### COS-UC-002 — Corregir o anular un hecho productivo

- **Estado:** Propuesto [[Q:COS-Q-001]]
- **Actor:** Administrador o Capataz, pendiente de distribución de responsabilidades.
- **Objetivo:** Rectificar o anular un hecho confirmado sin perder su historia.
- **Requerimientos:** `COS-REQ-002`.
- **Reglas:** `COS-BR-004`.

**Precondiciones**

- Existe un hecho confirmado de la Empresa.

**Flujo principal**

1. El actor autorizado selecciona el hecho e informa el motivo.
2. Para corregir, el sistema crea otra versión vinculada con la anterior.
3. El actor modifica y confirma la nueva versión.
4. El sistema conserva versión previa, versión vigente, actor, fecha y motivo.

**Flujos alternativos**

- **A1 — Anulación:** se conserva el hecho como anulado con actor, fecha y motivo y no se crea una versión sustituta.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Motivo ausente | 1 | Se rechaza | `COS_HECHO_HISTORICO_INMUTABLE` |
| Intento de sobrescribir la versión | 2 | Se rechaza | `COS_HECHO_HISTORICO_INMUTABLE` |

**Escenarios de aceptación**

```gherkin
@COS-UC-002 @AC-01
Escenario: Corregir mediante otra versión
  Dado un hecho productivo confirmado
  Cuando el actor autorizado corrige la cantidad con motivo
  Entonces conserva ambas versiones, actor, fecha y motivo

@COS-UC-002 @AC-02
Escenario: Anular sin borrar
  Dado un hecho productivo confirmado
  Cuando el actor autorizado lo anula con motivo
  Entonces queda anulado y su historia permanece consultable

@COS-UC-002 @AC-03
Escenario: Rechazar sobrescritura
  Dado un hecho productivo confirmado
  Cuando se intenta modificar su versión en el lugar
  Entonces se rechaza con COS_HECHO_HISTORICO_INMUTABLE
```

### COS-UC-003 — Proveer hechos productivos confirmados a Personal

- **Estado:** Aprobado
- **Actor:** PER como sistema consumidor autorizado.
- **Objetivo:** Entregar cantidades productivas individuales trazables para calcular POR_PRODUCCION.
- **Requerimientos:** `COS-REQ-003`.
- **Reglas:** `COS-BR-001` a `COS-BR-005`.

**Precondiciones**

- PER está autorizado para la Empresa solicitada.

**Flujo principal**

1. PER solicita hechos productivos de una Empresa y período u origen identificado.
2. COS valida Empresa y autorización.
3. COS selecciona exclusivamente versiones confirmadas no anuladas.
4. Entrega por hecho Empresa, origen, Empleado, cantidad, código, símbolo y magnitud de unidad, versión y confirmación.
5. Identifica las correcciones y anulaciones relacionadas sin entregar importes monetarios.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Empresa cruzada | 2 | Se rechaza sin datos | `COS_TENANT_INVALIDO` |
| Hecho no confirmado | 3 | No se entrega como calculable | `COS_HECHO_NO_CONFIRMADO` |

**Escenarios de aceptación**

```gherkin
@COS-UC-003 @AC-01
Escenario: Proveer una cantidad individual confirmada
  Dado un hecho confirmado para un Empleado
  Cuando PER solicita los hechos del período
  Entonces COS entrega origen, Empleado, cantidad, unidad, versión y confirmación
  Y no entrega importes monetarios

@COS-UC-003 @AC-02
Escenario: Excluir un hecho no confirmado
  Dado un hecho todavía no confirmado
  Cuando PER solicita hechos calculables
  Entonces no se entrega como calculable con COS_HECHO_NO_CONFIRMADO

@COS-UC-003 @AC-03
Escenario: Informar una anulación
  Dado un hecho confirmado que luego fue anulado
  Cuando PER consulta sus cambios
  Entonces COS informa la anulación y conserva la versión histórica

@COS-UC-003 @AC-04
Escenario: Denegar otra Empresa
  Dado un consumidor sin alcance sobre la Empresa
  Cuando solicita hechos productivos
  Entonces se rechaza con COS_TENANT_INVALIDO
```

