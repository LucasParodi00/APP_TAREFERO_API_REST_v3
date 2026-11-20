---
type: adr
id: ADR-0015
title: "Catálogo transitorio de Unidades reemplazable por Inventario"
status: Aceptado
scope: ["GLOBAL", "CUL", "LAB", "INV"]
date: 2026-11-19
supersedes: null
---

# ADR-0015 — Catálogo transitorio de Unidades reemplazable por Inventario

## Contexto

`CUL-BR-005`, `CUL-BR-025`, `CUL-UC-002` y `CUL-DEP-008` requieren que los campos DECIMAL referencien Unidades activas y de magnitud compatible. `LAB-BR-019`, `LAB-BR-029`, `LAB-Q-024` y `LAB-Q-033` requieren la misma identidad canónica para las cantidades operativas. `INV` continúa siendo dueño del catálogo definitivo, pero el Ingeniero decidió no desarrollar `INV` en esta versión y solicitó una sustitución compartida que no comprometa la incorporación posterior del módulo. `PLAN-CUL-0001/D-07` registra la decisión técnica y `CUL-CAMBIO-001` identifica la corrección funcional todavía pendiente en CUL.

## Alternativas

### A — Puertos estables y catálogo transitorio cerrado

- **Cómo funciona:** CUL y LAB conservan, cada uno, un puerto consumidor propio en Aplicación y un adaptador local en Infraestructura. Ambos adaptadores leen temporalmente `recursos/catalogos/unidades.v1.json`, un catálogo semilla compartido, inmutable y versionado cuyos identificadores, códigos, símbolos y magnitudes serán adoptados posteriormente por INV. No ofrece CRUD ni tabla propia y la composición selecciona explícitamente un único adaptador por puerto.
- **A favor:** permite validar campos DECIMAL y cantidades operativas ahora, conserva referencias estables y reemplaza la fuente sin modificar el Dominio, los casos de uso ni los datos de los módulos consumidores.
- **En contra:** exige gobernar anticipadamente identificadores que luego pertenecerán a INV y mantener una excepción temporal documentada.

### B — Excluir campos DECIMAL en esta versión

- **Cómo funciona:** CUL rechaza temporalmente el tipo DECIMAL hasta disponer del proveedor de INV.
- **A favor:** no mantiene datos de referencia transitorios.
- **En contra:** reduce el alcance aprobado y obliga a cambiar reglas, escenarios y contrato HTTP.

### C — Implementar un proveedor mínimo en INV

- **Cómo funciona:** se crea ahora la capacidad de Unidades dentro del módulo dueño.
- **A favor:** mantiene desde el inicio la propiedad modular definitiva.
- **En contra:** contradice la decisión de no desarrollar INV en esta versión.

## Decisión

- **Elegida:** A para CUL y LAB. La aplicación en CUL debe reconciliarse mediante `CUL-CAMBIO-001`; LAB la incorporó mediante `LAB-Q-033`.
- **Por qué:** mantiene la validación funcional y crea una vía de reemplazo explícita, sin catálogos locales duplicados, adaptadores permisivos ni migración futura de referencias en los módulos consumidores.
- **Ubicación excepcional:** `recursos/catalogos/` queda reservado para los datos de referencia transitorios, inmutables y versionados gobernados por este ADR. El único recurso autorizado es `recursos/catalogos/unidades.v1.json`.
- **Límite de propiedad:** el archivo no pertenece funcionalmente a CUL, LAB ni `src/comun/`; la propiedad funcional de Unidades permanece en INV. CUL y LAB solo poseen sus respectivos puertos consumidores y adaptadores locales.
- **Decidió:** Parodi Lucas — 2026-11-19.

## Consecuencias

- **Qué cambia en la especificación:** la fase 1 de CUL debe corregir `CUL-Q-026` y los ítems derivados para autorizar la fuente transitoria; LAB consume el mismo catálogo conforme a `LAB-Q-033`; ningún módulo consumidor crea o administra un catálogo propio.
- **Qué condiciona el diseño posterior:** cada consumidor accede mediante su propio puerto estable y un adaptador local de Infraestructura; solo esos adaptadores leen temporalmente el catálogo semilla compartido. El futuro INV publica su contrato y adopta los mismos identificadores antes del cambio de composición.
- **Inmutabilidad y versión:** una versión publicada no se sobrescribe ni cambia de contenido. Modificar identificadores, códigos, símbolos o magnitudes exige un archivo con versión nueva, actualización explícita de este ADR y adopción deliberada por cada consumidor. INV debe preservar los identificadores para evitar migrar o reinterpretar referencias existentes.
- **Riesgos:** divergencia entre el catálogo transitorio y el futuro catálogo canónico, identificadores duplicados o cambio accidental de magnitud; se controlan con archivo versionado, validación al arrancar, pruebas de contrato, adaptadores locales y prohibición de fallback silencioso.
- **Revisar si:** INV se incluye antes de ejecutar `PLAN-CUL-0001`, se necesita administrar Unidades en esta versión o el catálogo futuro no puede adoptar los identificadores reservados.
