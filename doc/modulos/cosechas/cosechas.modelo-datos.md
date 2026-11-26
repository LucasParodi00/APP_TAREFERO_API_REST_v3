---
type: data-model
module: "COS"
status: Aprobado
owner: "Analista"
---

# Cosechas — Modelo de datos

## 1. Diagrama

```mermaid
erDiagram
    COSECHA ||--|{ LINEA_COSECHA : contiene
    COSECHA ||--o{ PESAJE_COSECHA : registra
    COSECHA ||--o{ HECHO_PRODUCTIVO : origina
    HECHO_PRODUCTIVO ||--|{ VERSION_HECHO_PRODUCTIVO : versiona
    HECHO_PRODUCTIVO ||--o{ EVENTO_HECHO_PRODUCTIVO : audita
    ENTREGA_COSECHA ||--|{ LINEA_ENTREGA : compone
    LINEA_COSECHA ||--o{ LINEA_ENTREGA : despacha
    ENTREGA_COSECHA ||--o{ PESAJE_COSECHA : pesa
    ENTREGA_COSECHA ||--o| RECEPCION_CONCILIACION : concilia
```

---

## 2. Entidades

### COS-ENT-001 — Hecho productivo individual

- **Estado:** Aprobado
- **Descripción:** identidad estable de una cantidad productiva atribuida a un Empleado y a una Cosecha o producción de origen.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `origenCosechaProduccionId` | Identificador de origen COS | Sí | Misma Empresa | `B-01` |
| `empleadoId` | Referencia `COS-DEP-002` | Sí | Un único Empleado de la Empresa | `B-01` |

---

### COS-ENT-002 — Versión de hecho productivo

- **Estado:** Aprobado
- **Descripción:** valores y estado de confirmación de una versión inmutable del hecho productivo individual.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `hechoProductivoId` | Referencia `COS-ENT-001` | Sí | Misma Empresa | `B-01` |
| `numero` | Entero | Sí | Positivo y secuencial | `B-01` |
| `cantidad` | Decimal exacto | Sí | Cantidad individual | `B-01` |
| `unidadId` | Referencia `COS-DEP-004` | Sí | Unidad canónica compatible | `COS-Q-002` |
| `unidadCodigo` | Código canónico | Sí | No admite texto libre | `COS-Q-002` |
| `unidadSimbolo` | Texto | Sí | Instantánea mínima | `COS-Q-002` |
| `unidadMagnitud` | Texto tipado | Sí | Instantánea mínima compatible | `COS-Q-002` |
| `estadoConfirmacion` | Enumeración | Sí | NO_CONFIRMADO, CONFIRMADO o ANULADO | `B-01` |

---

### COS-ENT-003 — Evento de hecho productivo

- **Estado:** Aprobado
- **Descripción:** auditoría de una corrección o anulación de un hecho productivo.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-01` |
| `hechoProductivoId` | Referencia `COS-ENT-001` | Sí | Misma Empresa | `B-01` |
| `versionAfectadaId` | Referencia `COS-ENT-002` | Sí | Versión corregida o anulada | `B-01` |
| `versionSustitutaId` | Referencia `COS-ENT-002` | No | Solo para corrección confirmada | `B-01` |
| `tipo` | Enumeración | Sí | CORRECCION o ANULACION | `B-01` |
| `actorCuentaId` | Referencia `COS-DEP-003` | Sí | Administrador | `COS-Q-001` |
| `fecha` | FechaHora | Sí | Inmutable | `B-01` |
| `motivo` | Texto | Sí | No vacío | `B-01` |

---

### COS-ENT-004 — Cosecha

- **Estado:** Aprobado
- **Descripción:** cabecera de la operación de cosecha de campo, con su vinculación territorial y agronómica.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-02` |
| `fecha` | Fecha | Sí | No futura | `B-02` |
| `chacraId` | Referencia `COS-DEP-005` | Sí | Misma Empresa | `B-02` |
| `loteId` | Referencia `COS-DEP-005` | Sí | Pertenece a la Chacra | `B-02` |
| `implantacionId` | Referencia `COS-DEP-006` | Sí | Misma Empresa | `B-02` |
| `cicloProductivoId` | Referencia `COS-DEP-006` | Sí | Ciclo activo o correspondiente | `B-02` |
| `laborId` | Referencia `COS-DEP-007` | No | Misma Empresa si se informa | `B-02` |
| `responsableCuentaId` | Referencia `COS-DEP-003` | Sí | Capataz o Administrador | `B-02` |
| `estado` | Enumeración | Sí | BORRADOR, CONFIRMADA, CERRADA | `B-02` |

---

### COS-ENT-005 — Línea de cosecha

- **Estado:** Aprobado
- **Descripción:** producto obtenido y partida resultante de la cosecha, con control de existencias y disponibilidad para despacho directo.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-03` |
| `cosechaId` | Referencia `COS-ENT-004` | Sí | Misma Empresa | `B-03` |
| `articuloId` | Referencia `COS-DEP-008` | Sí | Producto obtenido en INV | `B-03` |
| `partida` | Texto | Sí | Código de partida cosechada | `B-03` |
| `clasificacion` | Texto | No | Grado o calidad comercial | `B-03` |
| `cantidadTotal` | Decimal exacto | Sí | Mayor a cero | `B-03` |
| `cantidadAlmacenada` | Decimal exacto | Sí | Acumulada >= 0 | `B-05` |
| `cantidadDespachada` | Decimal exacto | Sí | Acumulada >= 0 | `B-05` |
| `cantidadDisponible` | Decimal exacto | Sí | `total - almacenada - despachada >= 0` | `COS-BR-008` |
| `unidadId` | Referencia `COS-DEP-004` | Sí | Unidad canónica compatible | `B-03` |
| `unidadCodigo` | Código canónico | Sí | Instantánea | `B-03` |
| `unidadSimbolo` | Texto | Sí | Instantánea | `B-03` |

---

### COS-ENT-006 — Pesaje de cosecha

- **Estado:** Aprobado
- **Descripción:** registro de pesada de báscula en origen o destino, con derivación de peso neto y ticket adjunto.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-04` |
| `cosechaId` | Referencia `COS-ENT-004` | No | Al menos uno de cosecha o entrega | `B-04` |
| `entregaId` | Referencia `COS-ENT-007` | No | Al menos uno de cosecha o entrega | `B-04` |
| `momento` | Enumeración | Sí | ORIGEN o DESTINO | `B-04` |
| `balanza` | Texto | No | Identificación de báscula | `B-04` |
| `pesoBruto` | Decimal exacto | Sí | `>= pesoTara` | `COS-BR-007` |
| `pesoTara` | Decimal exacto | Sí | `>= 0` | `COS-BR-007` |
| `pesoNeto` | Decimal exacto | Sí | Derivado `= pesoBruto - pesoTara` | `COS-BR-007` |
| `unidadId` | Referencia `COS-DEP-004` | Sí | Unidad de masa compatible | `B-04` |
| `ticketArchivoId` | Referencia `COS-DEP-010` | No | Archivo adjunto | `B-04` |
| `fechaHora` | FechaHora | Sí | No futura | `B-04` |

---

### COS-ENT-007 — Entrega de cosecha

- **Estado:** Aprobado
- **Descripción:** despacho directo o remito de traslado de producción hacia un destino externo (secadero, cliente o acopio).
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-06` |
| `numeroRemito` | Texto | Sí | Identificador de traslado | `B-06` |
| `destinoTerceroId` | Referencia `COS-DEP-009` | Sí | Tercero receptor | `B-06` |
| `transportistaTerceroId` | Referencia `COS-DEP-009` | No | Opcional | `B-06` |
| `vehiculoPatente` | Texto | No | Patente o dominio | `B-06` |
| `choferNombre` | Texto | No | Nombre del conductor | `B-06` |
| `fechaSalida` | FechaHora | Sí | Fecha de despacho | `B-06` |
| `estado` | Enumeración | Sí | DESPACHADO, RECIBIDO, CONCILIADO | `B-06`, `B-07` |

---

### COS-ENT-008 — Línea de entrega

- **Estado:** Aprobado
- **Descripción:** cantidad asignada a una entrega proveniente de una línea de cosecha específica.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-06` |
| `entregaId` | Referencia `COS-ENT-007` | Sí | Misma Empresa | `B-06` |
| `lineaCosechaId` | Referencia `COS-ENT-005` | Sí | Misma Empresa | `B-06` |
| `cantidadDespachada` | Decimal exacto | Sí | Mayor a cero | `COS-BR-008` |
| `unidadId` | Referencia `COS-DEP-004` | Sí | Coincide con línea de cosecha | `B-06` |

---

### COS-ENT-009 — Recepción y conciliación en destino

- **Estado:** Aprobado
- **Descripción:** asiento de recepción efectiva en destino con pesaje final y justificación inmutable de mermas o diferencias.
- **Identidad:** Identificador generado.

| Atributo | Tipo | Requerido | Restricción | Origen |
|---|---|:---:|---|---|
| `id` | Identificador | Sí | Único | Convenciones |
| `empresaId` | Referencia externa | Sí | `COS-BR-001` | `B-07` |
| `entregaId` | Referencia `COS-ENT-007` | Sí | Relación unívoca | `B-07` |
| `fechaRecepcion` | FechaHora | Sí | `>= fechaSalida` | `B-07` |
| `cantidadAceptada` | Decimal exacto | Sí | Mayor o igual a cero | `B-07` |
| `cantidadDiferencia` | Decimal exacto | Sí | `despachada - aceptada` | `COS-BR-010` |
| `motivoDiferencia` | Texto | No | Requerido si diferencia != 0 | `COS-BR-010` |
| `ticketDestinoArchivoId` | Referencia `COS-DEP-010` | No | Comprobante de balanza de destino | `B-07` |
| `actorCuentaId` | Referencia `COS-DEP-003` | Sí | Administrador | `COS-BR-010` |

---

## 3. Datos de otros módulos

| Dato | Módulo dueño | Cómo se usa | Dependencia |
|---|---|---|---|
| Empresa | EMP | Pertenencia y aislamiento multitenant | `COS-DEP-001` |
| Empleado | PER | Atribución individual de producción | `COS-DEP-002` |
| Cuenta, rol y permisos | ACC | Autorización y trazabilidad de actores | `COS-DEP-003` |
| Unidad canónica | INV | Valida identidad y compatibilidad | `COS-DEP-004` |
| Chacra y Lote | TER | Contexto territorial de la cosecha | `COS-DEP-005` |
| Implantación y Ciclo | CUL | Contexto agronómico y campaña | `COS-DEP-006` |
| Labor | LAB | Ejecución de labor de cosecha asociada | `COS-DEP-007` |
| Almacén y Existencias | INV | Ingreso a stock de producción almacenada | `COS-DEP-008` |
| Destino y Transportista | TCE | Destino receptor y transporte | `COS-DEP-009` |
| Archivos adjuntos | ARC | Tickets de balanza y remitos | `COS-DEP-010` |

---

## 4. Índices y restricciones necesarias

| Necesidad | Motivo | Migración |
|---|---|---|
| Versiones únicas y secuenciales por hecho productivo | `COS-BR-004` | Pendiente de planificación |
| Una sola versión confirmada vigente por hecho | `COS-BR-004`, `COS-BR-005` | Pendiente de planificación |
| Búsqueda por Empresa, Empleado, origen y confirmación | `COS-UC-003` | Pendiente de planificación |
| Control de no duplicidad de remito por Empresa y Destino | `COS-BR-009` | Pendiente de planificación |
| Integridad referencial de cosecha y líneas con lote e implantación | `COS-BR-006` | Pendiente de planificación |
