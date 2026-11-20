---
type: questions
module: "COS"
---

# Cosechas — Preguntas

## COS-Q-001 — Actores del hecho productivo mínimo

- **Estado:** Abierta
- **Bloqueante:** Sí
- **Origen:** `B-01`
- **Afecta:** permisos y actores de `COS-UC-001`, `COS-UC-002`; `COS-TASK-002`
- **Pregunta:** ¿Quién registra y quién confirma, corrige o anula las cantidades productivas individuales?
- **Interpretaciones posibles:**
  - a) El Capataz registra; el Administrador confirma, corrige y anula.
  - b) El Administrador realiza todas las acciones.
  - c) Administrador y Capataz pueden registrar y confirmar con el mismo alcance.
- **Recomendación del agente:** opción a), porque separa la carga operativa de campo del control administrativo y coincide con el patrón aprobado en LAB.
- **Respuesta:** Pendiente.
- **Respondida por / fecha:** —

## COS-Q-002 — Unidad canónica del hecho productivo

- **Estado:** Respondida
- **Bloqueante:** Sí
- **Origen:** decisión expresa del Ingeniero sobre unidades
- **Afecta:** cantidades productivas y provisión a PER
- **Pregunta:** ¿COS valida la identidad y compatibilidad de la unidad antes de confirmar y entrega a PER sus datos canónicos mínimos?
- **Interpretaciones posibles:**
  - a) Sí; no se admite texto libre.
  - b) PER interpreta una unidad informada como texto.
- **Recomendación del agente:** opción a), porque COS es dueño del hecho productivo y PER debe conservar una instantánea histórica sin depender directamente de INV.
- **Respuesta:** Opción a). COS valida identidad y compatibilidad de la unidad del hecho y proporciona código canónico y datos mínimos; PER no recibe texto libre.
- **Respondida por / fecha:** Ingeniero / 2026-11-19

