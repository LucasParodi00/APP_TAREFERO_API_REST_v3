---
type: use-cases
module: "COS"
status: Aprobado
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
| `COS-UC-001` | Sí | Sí | No | Capataz registra; Administrador confirma (`COS-Q-001`) |
| `COS-UC-002` | Sí | No | No | Administrador corrige o anula con motivo (`COS-Q-001`) |
| `COS-UC-003` | No | No | Sí | PER autorizado para la Empresa |
| `COS-UC-004` | Sí | Sí | No | Pertenecer a la Empresa |
| `COS-UC-005` | Sí | Sí | No | Pertenecer a la Empresa |
| `COS-UC-006` | Sí | No | No | Administración de existencias e inventario |
| `COS-UC-007` | Sí | Sí | No | Despacho de camión desde chacra o administración |
| `COS-UC-008` | Sí | No | No | Conciliación de recepción y mermas en destino |

---

## 3. Casos de uso

### COS-UC-001 — Registrar y confirmar una cantidad productiva individual

- **Estado:** Aprobado
- **Actor:** Capataz (registro) y Administrador (confirmación).
- **Objetivo:** Conservar una cantidad productiva confirmada atribuida a un Empleado y a su origen para liquidación.
- **Requerimientos:** `COS-REQ-001`.
- **Reglas:** `COS-BR-001` a `COS-BR-003`.

**Precondiciones**

- La Empresa, el Empleado, el origen productivo y la unidad canónica son identificables y pertenecen a la misma Empresa.

**Flujo principal**

1. El Capataz registra en campo la Empresa, origen de cosecha, Empleado, cantidad y unidad canónica.
2. El sistema valida pertenencia empresarial y que la cantidad esté atribuida a un único Empleado.
3. El sistema valida la identidad canónica y compatibilidad de la unidad.
4. El hecho queda registrado en estado `NO_CONFIRMADO`.
5. El Administrador revisa el hecho y lo confirma, pasando a estado `CONFIRMADO`.
6. El sistema conserva su versión y estado de confirmación.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Referencia de otra Empresa | 2 | Se rechaza sin cambios | `COS_TENANT_INVALIDO` |
| Falta atribución individual | 2 | Se rechaza sin cambios | `COS_ATRIBUCION_INDIVIDUAL_INVALIDA` |
| Unidad libre o incompatible | 3 | Se rechaza sin cambios | `COS_UNIDAD_HECHO_INVALIDA` |

**Escenarios de aceptación**

```gherkin
@COS-UC-001 @AC-01
Escenario: Registro por Capataz y confirmación por Administrador
  Dado un Empleado y una Cosecha de la misma Empresa
  Cuando el Capataz registra la cantidad individual de 150 kg
  Entonces el hecho queda registrado en estado NO_CONFIRMADO
  Y cuando el Administrador confirma el hecho
  Entonces pasa a estado CONFIRMADO conservando versión y auditoría

@COS-UC-001 @AC-02
Escenario: Rechazar una cantidad colectiva sin empleado
  Dado una producción de cosecha
  Cuando se intenta registrar una cantidad sin atribuirla a un Empleado
  Entonces se rechaza con COS_ATRIBUCION_INDIVIDUAL_INVALIDA

@COS-UC-001 @AC-03
Escenario: Rechazar una unidad no canónica
  Dado un Empleado de la Empresa
  Cuando se informa "cajones aprox." como unidad
  Entonces se rechaza con COS_UNIDAD_HECHO_INVALIDA
```

---

### COS-UC-002 — Corregir o anular un hecho productivo

- **Estado:** Aprobado
- **Actor:** Administrador.
- **Objetivo:** Rectificar o invalidar un hecho confirmado sin sobrescribir ni perder la historia.
- **Requerimientos:** `COS-REQ-002`.
- **Reglas:** `COS-BR-004`.

**Precondiciones**

- Existe un hecho confirmado perteneciente a la Empresa.

**Flujo principal**

1. El Administrador selecciona el hecho productivo e indica la corrección y el motivo obligatorio.
2. El sistema crea una nueva versión vinculada a la anterior y conserva la versión previa inalterada.
3. El Administrador confirma la nueva versión corregida.
4. El sistema conserva versión previa, versión vigente, actor, fecha y motivo del evento.

**Flujos alternativos**

- **A1 — Anulación:** El Administrador selecciona anular el hecho informando motivo; el hecho pasa a estado `ANULADO`, se registra el evento de auditoría y no se crea versión sustituta.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Motivo ausente o vacío | 1 | Se rechaza | `COS_HECHO_HISTORICO_INMUTABLE` |
| Intento de edición directa de versión anterior | 2 | Se rechaza | `COS_HECHO_HISTORICO_INMUTABLE` |

**Escenarios de aceptación**

```gherkin
@COS-UC-002 @AC-01
Escenario: Corregir mediante nueva versión
  Dado un hecho productivo en estado CONFIRMADO
  Cuando el Administrador corrige la cantidad a 180 kg con motivo "error de pesada manual"
  Entonces se genera una nueva versión vigente y la anterior se conserva inmutable

@COS-UC-002 @AC-02
Escenario: Anular hecho con motivo
  Dado un hecho productivo en estado CONFIRMADO
  Cuando el Administrador lo anula indicando motivo "empleado asignado por error"
  Entonces el hecho pasa a ANULADO y conserva el evento de auditoría
```

---

### COS-UC-003 — Proveer hechos productivos confirmados a Personal

- **Estado:** Aprobado
- **Actor:** PER como sistema consumidor autorizado.
- **Objetivo:** Entregar cantidades productivas individuales trazables para calcular liquidaciones POR_PRODUCCION.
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
Escenario: Excluir hechos no confirmados
  Dado un hecho registrado en estado NO_CONFIRMADO
  Cuando PER solicita hechos calculables
  Entonces el hecho no es entregado y se reporta COS_HECHO_NO_CONFIRMADO
```

---

### COS-UC-004 — Registrar cosecha y líneas de producto obtenido

- **Estado:** Aprobado
- **Actor:** Capataz o Administrador.
- **Objetivo:** Registrar una cosecha de campo con su origen territorial/agronómico y sus líneas de producto/partida recolectadas.
- **Requerimientos:** `COS-REQ-004`.
- **Reglas:** `COS-BR-003`, `COS-BR-006`.

**Precondiciones**

- La Empresa, el Lote/Chacra (`TER`) y la Implantación/Ciclo (`CUL`) pertenecen a la misma Empresa.

**Flujo principal**

1. El actor indica fecha, responsable, Lote o Chacra, Implantación/Ciclo productivo y opcionalmente la Labor vinculada.
2. El actor agrega una o más líneas de producto obtenido, indicando producto/artículo, partida generada, clasificación/calidad, cantidad recolectada y unidad canónica.
3. El sistema valida la pertenencia de todos los recursos a la Empresa.
4. El sistema guarda la Cosecha y sus líneas, calculando la cantidad disponible inicial de cada línea para almacenamiento o entrega directa.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Lote o Implantación de otra Empresa | 3 | Se rechaza | `COS_CONTEXTO_AGRONOMICO_INVALIDO` |
| Unidad incompatible o de texto libre | 3 | Se rechaza | `COS_UNIDAD_HECHO_INVALIDA` |

**Escenarios de aceptación**

```gherkin
@COS-UC-004 @AC-01
Escenario: Registro exitoso de cosecha con líneas
  Dado un Lote y una Implantación de yerba mate de la Empresa
  Cuando el Capataz registra una cosecha con una línea de 12.000 kg de "Hoja Verde" partida "HV-2026-01"
  Entonces la cosecha queda guardada con su contexto territorial y la línea con 12.000 kg disponibles
```

---

### COS-UC-005 — Registrar pesaje de cosecha o despacho

- **Estado:** Aprobado
- **Actor:** Capataz o Administrador.
- **Objetivo:** Registrar un pesaje de báscula en origen o destino derivando el peso neto y vinculando evidencia.
- **Requerimientos:** `COS-REQ-005`.
- **Reglas:** `COS-BR-007`.

**Precondiciones**

- Existe la Cosecha o Despacho al que se vincula el pesaje.

**Flujo principal**

1. El actor selecciona la Cosecha o Despacho y registra peso bruto, tara, balanza, momento (origen o destino) y opcionalmente adjunta ticket.
2. El sistema valida que el bruto sea mayor o igual a la tara y calcula automáticamente: `pesoNeto = pesoBruto - pesoTara`.
3. El sistema almacena el pesaje de forma inmutable, sin sobrescribir pesajes previos.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Bruto menor que tara | 2 | Se rechaza | `COS_PESAJE_INVALIDO` |

**Escenarios de aceptación**

```gherkin
@COS-UC-005 @AC-01
Escenario: Cálculo de peso neto y conservación de pesaje
  Dado una cosecha registrada
  Cuando el actor ingresa peso bruto 14.500 kg y tara 4.500 kg
  Entonces el sistema registra peso neto de 10.000 kg y conserva el ticket
```

---

### COS-UC-006 — Destinar línea cosechada a almacenamiento

- **Estado:** Aprobado
- **Actor:** Administrador.
- **Objetivo:** Transferir producción cosechada a un Almacén de Inventario generando stock físico.
- **Requerimientos:** `COS-REQ-006`.
- **Reglas:** `COS-BR-008`.

**Precondiciones**

- La línea de cosecha tiene cantidad disponible mayor o igual a la cantidad a almacenar.

**Flujo principal**

1. El Administrador selecciona la línea de cosecha y define la cantidad a almacenar y el Almacén receptor (`INV`).
2. El sistema valida que la cantidad solicitada no supere la cantidad disponible de la línea.
3. El sistema genera el movimiento de entrada en Inventario por producto y partida.
4. El sistema actualiza la cantidad almacenada y reduce la cantidad disponible para entrega directa de la línea.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Cantidad a almacenar supera disponible | 2 | Se rechaza | `COS_SOBREASIGNACION_COSECHA` |

**Escenarios de aceptación**

```gherkin
@COS-UC-006 @AC-01
Escenario: Ingreso a almacén exitoso
  Dado una línea de cosecha con 10.000 kg disponibles
  Cuando el Administrador envía 4.000 kg al "Almacén Central"
  Entonces se genera la entrada en Inventario y la línea queda con 6.000 kg disponibles
```

---

### COS-UC-007 — Registrar despacho y entrega directa hacia destino

- **Actor:** Capataz o Administrador.
- **Estado:** Aprobado
- **Objetivo:** Despachar producción directamente desde la chacra hacia un Destino (Tercero) con transporte y remito.
- **Requerimientos:** `COS-REQ-007`.
- **Reglas:** `COS-BR-008`, `COS-BR-009`.

**Precondiciones**

- Las líneas de cosecha seleccionadas cuentan con cantidad disponible suficiente.

**Flujo principal**

1. El actor indica el Destino (Tercero), transportista/vehículo, remito de traslado y fecha de salida.
2. Selecciona una o varias líneas de cosecha e indica la cantidad despachada de cada una.
3. El sistema valida que ninguna cantidad supere la disponible de cada línea.
4. El sistema crea el Despacho/Entrega en estado `DESPACHADO` y descuenta las cantidades disponibles de las líneas cosechadas.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Cantidad despachada supera disponible | 3 | Se rechaza | `COS_SOBREASIGNACION_COSECHA` |
| Falta Destino o remito | 3 | Se rechaza | `COS_DESPACHO_INVALIDO` |

**Escenarios de aceptación**

```gherkin
@COS-UC-007 @AC-01
Escenario: Despacho directo a secadero
  Dado una línea de cosecha con 8.000 kg disponibles
  Cuando el Capataz registra despacho de 8.000 kg al secadero "Secadero Central" con remito "R-001"
  Entonces la entrega queda registrada como DESPACHADA y la línea con 0 kg disponibles
```

---

### COS-UC-008 — Registrar recepción en destino y conciliar mermas

- **Actor:** Administrador.
- **Estado:** Aprobado
- **Objetivo:** Asentar la cantidad reconocida por el destino receptor y conciliar mermas o diferencias con motivo explícito.
- **Requerimientos:** `COS-REQ-008`.
- **Reglas:** `COS-BR-010`.

**Precondiciones**

- Existe una Entrega en estado `DESPACHADO`.

**Flujo principal**

1. El Administrador selecciona la entrega despachada.
2. Ingresa la fecha de recepción, la cantidad neta aceptada por el destino y el pesaje/ticket de destino.
3. Si la cantidad aceptada difiere de la despachada, el Administrador ingresa el motivo obligatorio de la merma/diferencia (ej. zaranda, humedad, merma física).
4. El sistema registra la recepción y la conciliación sin alterar las cantidades despachadas ni cosechadas de origen, pasando la entrega a estado `CONCILIADO`.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Hay diferencia y falta motivo de conciliación | 3 | Se rechaza | `COS_CONCILIACION_DESTINO_INVALIDA` |

**Escenarios de aceptación**

```gherkin
@COS-UC-008 @AC-01
Escenario: Recepción con merma justificada
  Dado un despacho de 10.000 kg
  Cuando el Administrador asienta recepción por 9.700 kg aceptados con motivo "merma por impurezas 300 kg"
  Entonces la entrega pasa a CONCILIADO registrando la merma y conservando los 10.000 kg de salida
```
