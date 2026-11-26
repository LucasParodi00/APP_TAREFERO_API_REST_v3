---
type: questions
module: "COS"
---

# Cosechas — Preguntas

## COS-Q-001 — Actores del hecho productivo mínimo

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-01`
- **Afecta:** permisos y actores de `COS-UC-001`, `COS-UC-002`; `COS-TASK-002`
- **Pregunta:** ¿Quién registra y quién confirma, corrige o anula las cantidades productivas individuales?
- **Interpretaciones posibles:**
  - a) El Capataz registra; el Administrador confirma, corrige y anula.
  - b) El Administrador realiza todas las acciones.
  - c) Administrador y Capataz pueden registrar y confirmar con el mismo alcance.
- **Recomendación del agente:** opción a), porque separa la carga operativa de campo del control administrativo y coincide con el patrón aprobado en LAB.
- **Respuesta:** Opción a). El Capataz registra en campo; el Administrador confirma, corrige y anula.
- **Respondida por / fecha:** Ingeniero / 2026-11-25

## COS-Q-002 — Unidad canónica del hecho productivo

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** decisión expresa del Ingeniero sobre unidades
- **Afecta:** cantidades productivas y provisión a PER
- **Pregunta:** ¿COS valida la identidad y compatibilidad de la unidad antes de confirmar y entrega a PER sus datos canónicos mínimos?
- **Interpretaciones posibles:**
  - a) Sí; no se admite texto libre.
  - b) PER interpreta una unidad informada como texto.
- **Recomendación del agente:** opción a), porque COS es dueño del hecho productivo y PER debe conservar una instantánea histórica sin depender directamente de INV.
- **Respuesta:** Opción a). COS valida identidad y compatibilidad de la unidad del hecho y proporciona código canónico y datos mínimos; PER no recibe texto libre.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

## COS-Q-003 — Roles para registro de despacho y recepción en destino

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-06`, `B-07`
- **Afecta:** matriz de permisos de `COS-UC-006` y `COS-UC-008`
- **Pregunta:** ¿El Capataz puede registrar despachos/entregas directas desde la chacra, o la entrega y recepción en destino son exclusivas del Administrador?
- **Interpretaciones posibles:**
  - a) Capataz y Administrador pueden registrar despachos; la recepción en destino y conciliación de mermas es exclusiva del Administrador.
  - b) Solo el Administrador registra y concilia entregas.
- **Recomendación del agente:** opción a), porque el camión suele salir de la chacra bajo supervisión del Capataz, mientras que el remito definitivo y la liquidación del destino se gestionan administrativamente.
- **Respuesta:** Opción a). Capataz y Administrador pueden registrar despachos; la recepción en destino y conciliación de mermas es exclusiva del Administrador.
- **Respondida por / fecha:** Ingeniero / 2026-11-25

## COS-Q-004 — Identificación del transportista y vehículo

- **Estado:** Respondida
- **Bloqueante:** No
- **Origen:** `B-06`
- **Afecta:** `COS-ENT-007`
- **Pregunta:** ¿El transporte se vincula obligatoriamente a un Tercero (`TCE`) o se permite registrar chofer y patente como campos descriptivos en el despacho?
- **Interpretaciones posibles:**
  - a) Referencia opcional a Tercero (`TCE`) para la empresa transportista, más campos descriptivos (chofer, patente/vehículo).
  - b) Obligatoriamente Tercero registrado en `TCE`.
- **Recomendación del agente:** opción a), para no bloquear la salida en campo si el chofer o fletero no fue dado de alta previamente en el maestro de terceros.
- **Respuesta:** Opción a). Referencia opcional a Tercero (TCE) para la empresa transportista, más campos descriptivos (chofer, patente/vehículo).
- **Respondida por / fecha:** Ingeniero / 2026-11-25


