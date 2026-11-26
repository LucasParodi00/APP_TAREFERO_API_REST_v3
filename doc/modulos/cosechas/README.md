---
type: module-readme
module: "COS"
normative: false
---

# Cosechas

> **Documento descriptivo.** Resume la especificación para lectura humana. No es fuente para decisiones: ante cualquier diferencia mandan `requerimientos`, `use-case` y `modelo-datos`.

## De qué se trata

El módulo Cosechas gestiona de forma integral y trazable:
1. **Hechos productivos individuales:** registro en campo por el Capataz y confirmación por el Administrador de las cantidades cosechadas atribuidas a cada Empleado, con versionado inmutable y auditoría de motivos, provistas a Personal (`PER`) para calcular liquidaciones `POR_PRODUCCION`.
2. **Origen agronómico y territorial:** vinculación de la cosecha con la Chacra, Lote (`TER`), Implantación, Ciclo productivo (`CUL`) y opcionalmente con la Labor (`LAB`).
3. **Partidas y líneas de producto:** producto obtenido, calidad/clasificación y cantidad recolectada con unidades canónicas.
4. **Pesajes:** pesajes de báscula (peso bruto, tara y neto calculado) en origen y destino, con comprobantes/tickets adjuntos (`ARC`).
5. **Ruta física y logística:** destino hacia almacén como Existencia en Inventario (`INV`) o despacho directo en camión/remito hacia un Destino (`TCE`), controlando la no sobreasignación de cantidades.
6. **Recepción en destino y conciliación:** registro de cantidades reconocidas en destino y justificación inmutable de mermas o diferencias comerciales sin alterar la historia original.

## Qué se puede hacer

| Quién | Qué | Detalle |
|---|---|---|
| Capataz | Registrar cantidades individuales en campo | `COS-UC-001` |
| Administrador | Confirmar, corregir o anular cantidades individuales | `COS-UC-001`, `COS-UC-002` |
| PER | Obtener hechos productivos individuales confirmados | `COS-UC-003` |
| Capataz / Administrador | Registrar cosecha con origen agronómico y líneas | `COS-UC-004` |
| Capataz / Administrador | Registrar pesajes de báscula en origen o destino | `COS-UC-005` |
| Administrador | Transferir producción a almacén (Existencias) | `COS-UC-006` |
| Capataz / Administrador | Registrar despacho directo hacia destino | `COS-UC-007` |
| Administrador | Asentar recepción en destino y conciliar mermas | `COS-UC-008` |

## Reglas principales

- Cada hecho pertenece a una Empresa y a un Empleado de esa Empresa (`COS-BR-001`, `COS-BR-002`).
- COS valida una unidad canónica compatible y no acepta texto libre (`COS-BR-003`).
- Correcciones y anulaciones conservan todas las versiones y su auditoría (`COS-BR-004`).
- Solo los hechos confirmados no anulados se proporcionan como calculables (`COS-BR-005`).
- La cosecha debe vincularse obligatoriamente a Lote e Implantación de la misma Empresa (`COS-BR-006`).
- El peso neto en pesajes se deriva como `pesoBruto - pesoTara` (`COS-BR-007`).
- La suma asignada a almacén y entregas no puede exceder la cosecha neta (`COS-BR-008`).
- Todo despacho debe identificar destino, transporte, remito y líneas de origen (`COS-BR-009`).
- La conciliación en destino registra mermas con motivo sin modificar las cantidades originales (`COS-BR-010`).

## Relación con otros módulos

- **Empresas (`EMP`):** pertenencia y aislamiento (`COS-DEP-001`).
- **Personal (`PER`):** consumo de cantidades individuales confirmadas (`COS-DEP-002`).
- **Identidad y acceso (`ACC`):** contexto y roles de Capataz y Administrador (`COS-DEP-003`).
- **Inventario (`INV`):** unidades canónicas (`COS-DEP-004`) e ingreso a existencias en almacén (`COS-DEP-008`).
- **Territorio (`TER`):** Chacra y Lote de la cosecha (`COS-DEP-005`).
- **Cultivos (`CUL`):** Implantación, Ciclo productivo y Campaña (`COS-DEP-006`).
- **Labores (`LAB`):** Labor de cosecha vinculada (`COS-DEP-007`).
- **Terceros (`TCE`):** Destinos receptores y empresas de transporte (`COS-DEP-009`).
- **Archivos (`ARC`):** Comprobantes y tickets de báscula adjuntos (`COS-DEP-010`).

## Qué no hace

- No realiza facturación, liquidación monetaria de cosechas ni cobranzas (corresponde a `ECO`).
- No gestiona el stock físico interno una vez ingresado al almacén (corresponde a `INV`).
- No configura tarifas ni devengos salariales (corresponde a `PER`).

## Archivos

| Archivo | Contenido |
|---|---|
| `cosechas.brief.md` | Intención textual del Ingeniero (`B-01` a `B-07`) |
| `cosechas.preguntas.md` | Preguntas y respuestas (`COS-Q-001` a `COS-Q-004`) |
| `cosechas.requerimientos.md` | Reglas (`COS-BR-001`..`010`), requerimientos (`COS-REQ-001`..`008`) y dependencias |
| `cosechas.use-case.md` | Casos de uso (`COS-UC-001`..`008`), matriz de permisos y escenarios Gherkin |
| `cosechas.modelo-datos.md` | Entidades (`COS-ENT-001`..`009`), atributos y relaciones |
| `cosechas.task.md` | Tareas de especificación e implementación del módulo |
