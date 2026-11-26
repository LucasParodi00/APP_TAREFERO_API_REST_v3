---
type: requirements
module: "CUL"
status: Aprobado
owner: "Analista"
---

# Contexto productivo — Requerimientos

## 1. Reglas de negocio

### CUL-BR-001 — Catálogo canónico de Cultivos

- **Estado:** Aprobado
- **Origen:** `CUL-Q-015`, `CUL-Q-022`
- **Tipo:** Invariante
- **Regla:** Cada Cultivo pertenece al catálogo global, tiene código estable único y nombre normalizado único; se inactiva sin borrar su historia.
- **Si se incumple:** se rechaza con `CUL_CULTIVO_DUPLICADO`.

| Situación | Resultado |
|---|---|
| Código y nombre no utilizados | Se acepta |
| Mismo nombre con diferencias de mayúsculas o espacios | Se rechaza con `CUL_CULTIVO_DUPLICADO` |
| Cultivo histórico inactivado | Se conserva y no se ofrece para nuevas configuraciones |

### CUL-BR-002 — Variedad perteneciente a un Cultivo

- **Estado:** Aprobado
- **Origen:** `CUL-Q-001`, `CUL-Q-015`, `CUL-Q-022`
- **Tipo:** Invariante
- **Regla:** Una Variedad pertenece a un único Cultivo y su código y nombre normalizados son únicos dentro de ese Cultivo; se inactiva sin borrar su historia.
- **Si se incumple:** se rechaza con `CUL_VARIEDAD_INVALIDA`.

| Situación | Resultado |
|---|---|
| Misma denominación en Cultivos distintos | Se acepta |
| Duplicado dentro del mismo Cultivo | Se rechaza con `CUL_VARIEDAD_INVALIDA` |
| Variedad de otro Cultivo en una Implantación | Se rechaza con `CUL_VARIEDAD_INVALIDA` |

### CUL-BR-003 — Cultivo habilitado para la Empresa

- **Estado:** Aprobado
- **Origen:** `CUL-Q-009`, `CUL-Q-015`, `CUL-Q-023`, `CUL-Q-027`
- **Tipo:** Validación
- **Regla:** Una Empresa cliente solo puede usar en nuevos Perfiles, versiones de Perfil, Implantaciones, Ciclos productivos o Estados fenológicos los Cultivos globales ACTIVOS que su Administrador haya habilitado expresamente para esa Empresa; una validación de varios Cultivos cumple únicamente si todos están habilitados para esa Empresa.
- **Si se incumple:** se rechaza con `CUL_CULTIVO_NO_HABILITADO`.

| Situación | Resultado |
|---|---|
| Cultivo global ACTIVO y habilitado para la Empresa | Se acepta para un uso nuevo |
| Cultivo global no habilitado o inhabilitado para la Empresa | Se rechaza |
| Cultivo global o habilitación inactivos con historia | Se consultan, pero no se usan en registros nuevos |

### CUL-BR-004 — Precedencia de Perfil

- **Estado:** Aprobado
- **Origen:** `B-08`, `CUL-Q-006`, `CUL-Q-024`
- **Tipo:** Invariante
- **Regla:** La configuración aplicable se resuelve con precedencia Lote → Empresa cliente → Perfil base; cada versión especializada referencia una versión exacta de su Perfil padre y no puede desactivar campos base obligatorios ni migrar automáticamente cuando el padre publica otra versión.
- **Si se incumple:** se rechaza con `CUL_PERFIL_INCOMPATIBLE`.

| Situación | Resultado |
|---|---|
| Lote especializa un límite permitido sobre una versión exacta de Empresa | Se aplica la especialización |
| Empresa no especializa un campo de la versión padre fijada | Se usa ese campo del Perfil padre |
| Especialización desactiva un campo base obligatorio | Se rechaza |

### CUL-BR-005 — Campos tipados y verificables

- **Estado:** Aprobado
- **Origen:** `B-05` a `B-08`, `CUL-Q-019`, `LAB-Q-031`
- **Tipo:** Validación
- **Regla:** Cada campo de Perfil declara código estable, nombre, descripción, destino funcional, tipo, obligatoriedad y validaciones; los destinos admitidos en esta versión son Implantación, Ciclo productivo, Observación y Cosecha; admite Texto, Entero, Decimal con Unidad, Booleano, Fecha o Selección de catálogo y nunca código ejecutable ni fórmulas libres. Labor no es un destino admitido en esta versión.
- **Si se incumple:** se rechaza con `CUL_CAMPO_PERFIL_INVALIDO`.

| Situación | Resultado |
|---|---|
| Decimal con unidad y rango | Se acepta |
| Selección con valores permitidos | Se acepta |
| Campo con destino Labor | Se rechaza |
| Campo con fórmula libre ejecutable | Se rechaza |

### CUL-BR-006 — Versiones de Perfil inmutables

- **Estado:** Aprobado
- **Origen:** `CUL-Q-007`, `CUL-Q-022`, `CUL-Q-024`, `CUL-Q-025`
- **Tipo:** Invariante
- **Regla:** Un Perfil conserva identidad y alcance estables y contiene versiones con número correlativo; una versión PUBLICADA no se modifica, solo una queda PUBLICADA para usos nuevos y publicar su sucesora deja la anterior INACTIVA sin migrar especializaciones ni Ciclos que ya fijaron una versión.
- **Si se incumple:** se rechaza con `CUL_VERSION_PERFIL_INMUTABLE`.

| Situación | Resultado |
|---|---|
| Editar una versión en BORRADOR | Se acepta |
| Publicar la siguiente versión correlativa | Se publica y la anterior queda INACTIVA para usos nuevos |
| Modificar una versión PUBLICADA | Se rechaza |

### CUL-BR-007 — Perfil obligatorio y bloqueado por Ciclo

- **Estado:** Aprobado
- **Origen:** `CUL-Q-013`, `CUL-Q-024`
- **Tipo:** Invariante
- **Regla:** Cada Ciclo productivo elige una versión PUBLICADA exacta y compatible; puede cambiarla mientras la Campaña está en BORRADOR y la referencia queda inmutable al activarla, aunque después esa versión pase a INACTIVA para usos nuevos.
- **Si se incumple:** se rechaza con `CUL_PERFIL_CICLO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Cambiar Perfil antes de activar | Se acepta |
| Activar sin Perfil | Se rechaza |
| Cambiar Perfil con Campaña ACTIVA | Se rechaza |

### CUL-BR-008 — Datos mínimos de Implantación

- **Estado:** Aprobado
- **Origen:** `B-01`, `CUL-Q-016`, `CUL-Q-023`, `TER-BR-018`
- **Tipo:** Validación
- **Regla:** Una Implantación requiere Lote ACTIVO, Cultivo habilitado, fecha de inicio y superficie o sector diferenciable; la Variedad es opcional y, si existe, debe pertenecer al Cultivo y estar habilitada para la Empresa.
- **Si se incumple:** se rechaza con `CUL_IMPLANTACION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Lote activo y datos completos | Se acepta |
| Lote inactivo | Se rechaza con `TER_LOTE_INACTIVO` |
| Variedad no habilitada para la Empresa | Se rechaza con `CUL_VARIEDAD_NO_HABILITADA` |
| Falta superficie o sector | Se rechaza con `CUL_IMPLANTACION_INVALIDA` |

### CUL-BR-009 — Superficies activas sin superposición

- **Estado:** Aprobado
- **Origen:** `CUL-Q-016`, `TER-Q-011`
- **Tipo:** Invariante
- **Regla:** Las Implantaciones activas de un Lote no superponen la misma superficie y la suma de sus superficies no supera la superficie vigente informada por Territorio.
- **Si se incumple:** se rechaza con `CUL_SUPERFICIE_IMPLANTADA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Sectores diferenciados dentro del total | Se acepta |
| Superposición de un sector activo | Se rechaza |
| Suma superior a la superficie del Lote | Se rechaza |

### CUL-BR-010 — Historia de Implantación

- **Estado:** Aprobado
- **Origen:** `CUL-Q-001`, `CUL-Q-016`, `CUL-Q-022`
- **Tipo:** Transición
- **Regla:** Una Implantación pasa de ACTIVA a FINALIZADA con fecha final no anterior a su inicio; no se reactiva ni se borra, y un cambio de Cultivo se representa mediante otra Implantación.
- **Si se incumple:** se rechaza con `CUL_TRANSICION_IMPLANTACION_INVALIDA`.

| Situación | Resultado |
|---|---|
| Finalizar con fecha posterior al inicio | Se acepta |
| Cambiar el Cultivo de una Implantación activa | Se rechaza |
| Reactivar una Implantación finalizada | Se rechaza |

### CUL-BR-011 — Alcance territorial de la Campaña

- **Estado:** Aprobado
- **Origen:** `CUL-Q-002`
- **Tipo:** Invariante
- **Regla:** Una Campaña pertenece a una Empresa cliente y su alcance es la unión de Chacras completas y Lotes específicos de esa misma Empresa.
- **Si se incumple:** se rechaza con `CUL_ALCANCE_CAMPANIA_INVALIDO`.

| Situación | Resultado |
|---|---|
| Chacra A completa y dos Lotes de Chacra B | Se acepta |
| Lote de otra Empresa | Se rechaza |
| Alcance vacío | Se rechaza |

### CUL-BR-012 — Lotes fijados al activar

- **Estado:** Aprobado
- **Origen:** `CUL-Q-014`
- **Tipo:** Temporal
- **Regla:** Al activar una Campaña se conserva la lista de Lotes existentes incluidos; un Lote creado después no ingresa automáticamente y requiere incorporación explícita y auditada.
- **Si se incumple:** se rechaza con `CUL_LOTE_NO_INCLUIDO`.

| Situación | Resultado |
|---|---|
| Lote presente al activar una Chacra completa | Queda incluido |
| Lote creado posteriormente | No entra automáticamente |
| Administrador lo incorpora explícitamente | Se acepta y audita |

### CUL-BR-013 — Alcance activo solo ampliable

- **Estado:** Aprobado
- **Origen:** `CUL-Q-018`
- **Tipo:** Transición
- **Regla:** El alcance se edita libremente en BORRADOR; en ACTIVA solo admite agregar Lotes explícitamente y no permite retirar Chacras ni Lotes.
- **Si se incumple:** se rechaza con `CUL_ALCANCE_ACTIVO_INMUTABLE`.

| Situación | Resultado |
|---|---|
| Retirar Lote en BORRADOR | Se acepta |
| Agregar Lote a Campaña ACTIVA | Se acepta y audita |
| Retirar Lote de Campaña ACTIVA | Se rechaza |

### CUL-BR-014 — Ciclo de vida de Campaña

- **Estado:** Aprobado
- **Origen:** `CUL-Q-005`, `CUL-Q-017`, `CUL-Q-020`
- **Tipo:** Transición
- **Regla:** Una Campaña pasa de BORRADOR a ACTIVA y de ACTIVA a CERRADA; puede reabrirse de CERRADA a ACTIVA mediante una intervención auditada del Administrador.
- **Si se incumple:** se rechaza con `CUL_TRANSICION_CAMPANIA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Activar BORRADOR válido | Se acepta |
| Cerrar ACTIVA válida | Se acepta |
| Activar directamente una CERRADA sin reapertura | Se rechaza |

### CUL-BR-015 — Campañas simultáneas y multicultivo

- **Estado:** Aprobado
- **Origen:** `CUL-Q-005`, `CUL-Q-011`, `LAB-Q-025`
- **Tipo:** Invariante
- **Regla:** Una Empresa puede tener varias Campañas ACTIVAS compatibles o superpuestas cuando sus Ciclos productivos sean distintos; una Campaña puede reunir varios Cultivos y cada Ciclo conserva su Implantación, Cultivo y Perfil. Ninguna resolución de contexto puede asumir que existe una única Campaña ACTIVA por Empresa.
- **Si se incumple:** se rechaza con `CUL_CICLO_CAMPANIA_DUPLICADO`.

| Situación | Resultado |
|---|---|
| Dos Campañas con Ciclos distintos | Se acepta |
| Dos Campañas ACTIVAS compatibles con un mismo Lote pero distinguibles por Ciclo | Se aceptan; no se elige una por Empresa |
| Una Campaña con Yerba mate y Naranja en Ciclos separados | Se acepta |
| Mismo Ciclo incorporado dos veces | Se rechaza |

### CUL-BR-016 — Historia independiente por Campaña

- **Estado:** Aprobado
- **Origen:** `B-04`, `CUL-Q-003`
- **Tipo:** Invariante
- **Regla:** Una Campaña nueva comienza sin hechos propios; nunca reinicia, elimina ni reasigna los hechos de Campañas anteriores, que permanecen consultables.
- **Si se incumple:** se rechaza con `CUL_HISTORIA_CAMPANIA_INALTERABLE`.

| Situación | Resultado |
|---|---|
| Consultar Campaña nueva | Sus indicadores comienzan en cero |
| Consultar Campaña anterior | Conserva sus resultados |
| Reasignar hechos históricos a la nueva | Se rechaza |

### CUL-BR-017 — Cierre con Ciclos finalizados

- **Estado:** Aprobado
- **Origen:** `CUL-Q-020`, `CUL-Q-021`
- **Tipo:** Validación
- **Regla:** Una Campaña solo se cierra cuando todos sus Ciclos productivos están FINALIZADOS y entonces registra su fecha real de finalización, que puede diferir de la tentativa y no puede ser anterior al inicio.
- **Si se incumple:** se rechaza con `CUL_CAMPANIA_CON_CICLOS_ACTIVOS`.

| Situación | Resultado |
|---|---|
| Todos los Ciclos finalizados y fecha real posterior al inicio | Se cierra y conserva la diferencia respecto de la tentativa |
| Existe un Ciclo ACTIVO | Se rechaza |
| Fecha final anterior al inicio | Se rechaza |

### CUL-BR-018 — Efectos de cierre y reapertura

- **Estado:** Aprobado
- **Origen:** `CUL-Q-005`, `CUL-Q-020`
- **Tipo:** Invariante
- **Regla:** Una Campaña CERRADA no admite nuevos hechos operativos; reabrirla no reactiva automáticamente sus Ciclos finalizados.
- **Si se incumple:** se rechaza con `CUL_CAMPANIA_CERRADA`.

| Situación | Resultado |
|---|---|
| Consultar Campaña CERRADA | Se permite |
| Registrar un hecho nuevo | Se rechaza |
| Reabrir Campaña | Sus Ciclos continúan FINALIZADOS |

### CUL-BR-019 — Datos propios y dependencias

- **Estado:** Aprobado
- **Origen:** `B-11`, `CUL-Q-004`, `CUL-Q-008`, `CUL-Q-021`
- **Tipo:** Invariante
- **Regla:** CUL conserva catálogos, Perfiles, Implantaciones, Campañas y Ciclos durante todo el período integral; LAB, OBS, COS y los módulos posteriores conservan sus hechos, COS define además sus propias fechas de Cosecha y REP reconstruye indicadores sin copias en CUL.
- **Si se incumple:** se rechaza con `CUL_DATO_FUERA_DE_MODULO`.

| Situación | Resultado |
|---|---|
| Labor referencia un Ciclo | Se acepta |
| CUL copia un Pesaje de Cosecha | Se rechaza |
| REP calcula por Campaña | Se acepta |

### CUL-BR-020 — Datos válidos de Campaña

- **Estado:** Aprobado
- **Origen:** `B-10`, `B-11`, `CUL-Q-017`, `CUL-Q-021`
- **Tipo:** Validación
- **Regla:** El nombre de Campaña elimina espacios exteriores, contiene de 1 a 150 caracteres y no requiere unicidad; la descripción admite hasta 1000; las fechas de inicio y finalización tentativa son obligatorias y quedan fijadas al activar; la fecha real se declara al cerrar para conservar la diferencia entre lo estimado y lo ocurrido.
- **Si se incumple:** se rechaza con `CUL_CAMPANIA_INVALIDA`.

| Situación | Resultado |
|---|---|
| Nombre repetido y fechas válidas | Se acepta |
| Nombre vacío o mayor a 150 | Se rechaza |
| Fecha tentativa anterior al inicio | Se rechaza |

### CUL-BR-021 — Ciclo productivo y Perfil

- **Estado:** Aprobado
- **Origen:** `CUL-Q-013`, `CUL-Q-020`, `CUL-Q-022`
- **Tipo:** Transición
- **Regla:** Un Ciclo pertenece a una Campaña y una Implantación; pasa de BORRADOR a ACTIVO al activar o incorporar su alcance y de ACTIVO a FINALIZADO de forma explícita, conservando su versión de Perfil.
- **Si se incumple:** se rechaza con `CUL_TRANSICION_CICLO_INVALIDA`.

| Situación | Resultado |
|---|---|
| Activar con Implantación y Perfil compatibles | Se acepta |
| Finalizar un Ciclo ACTIVO | Se acepta |
| Reactivar automáticamente al reabrir Campaña | Se rechaza |

### CUL-BR-022 — Conservación de catálogos y Perfiles

- **Estado:** Aprobado
- **Origen:** `CUL-Q-022`
- **Tipo:** Invariante
- **Regla:** Cultivos, Variedades y versiones de Perfil con referencias históricas no se borran; su inactivación solo impide usos nuevos.
- **Si se incumple:** se rechaza con `CUL_REGISTRO_HISTORICO_EN_USO`.

| Situación | Resultado |
|---|---|
| Inactivar elemento sin perder historia | Se acepta |
| Consultar una Campaña que lo usó | Se permite |
| Borrarlo con referencias | Se rechaza |

### CUL-BR-023 — Variedad habilitada para la Empresa

- **Estado:** Aprobado
- **Origen:** `CUL-Q-015`, `CUL-Q-023`
- **Tipo:** Validación
- **Regla:** Una Empresa cliente solo puede usar en una nueva Implantación una Variedad global ACTIVA habilitada expresamente para esa Empresa y cuyo Cultivo también esté habilitado.
- **Si se incumple:** se rechaza con `CUL_VARIEDAD_NO_HABILITADA`.

| Situación | Resultado |
|---|---|
| Cultivo y Variedad ACTIVOS y habilitados para la Empresa | Se acepta |
| Variedad habilitada pero Cultivo inhabilitado | Se rechaza |
| Variedad no habilitada con referencias históricas | Se consulta, pero no se usa en una Implantación nueva |

### CUL-BR-024 — Efecto temporal de una inhabilitación

- **Estado:** Aprobado
- **Origen:** `CUL-Q-023`
- **Tipo:** Temporal
- **Regla:** Inhabilitar un Cultivo o una Variedad para una Empresa impide nuevos usos desde ese momento, pero no modifica ni interrumpe Ciclos productivos ya ACTIVOS ni referencias históricas.
- **Si se incumple:** se rechaza con `CUL_HABILITACION_HISTORICA_INALTERABLE`.

| Situación | Resultado |
|---|---|
| Crear una Implantación después de inhabilitar el Cultivo | Se rechaza con `CUL_CULTIVO_NO_HABILITADO` |
| Continuar un Ciclo ya ACTIVO cuando se inhabilita su Cultivo | Se permite sin alterar su contexto fijado |
| Intentar retirar la referencia histórica por la inhabilitación | Se rechaza con `CUL_HABILITACION_HISTORICA_INALTERABLE` |

### CUL-BR-025 — Unidad compatible en campos Decimales

- **Estado:** Aprobado
- **Origen:** `CUL-Q-019`, `CUL-Q-026`, `ADR-0015`, `LAB-Q-033`
- **Tipo:** Validación
- **Regla:** Un campo Decimal nuevo referencia una Unidad ACTIVA y de magnitud compatible. Mientras `INV` no exista, la referencia se resuelve exclusivamente contra el catálogo transitorio compartido, cerrado, inmutable y versionado de `ADR-0015`; `CUL` no crea ni administra otro catálogo y no admite fallback permisivo o silencioso. Sus identificadores, códigos, símbolos y magnitudes quedan reservados para adopción posterior por `INV`, y una versión histórica conserva su referencia aunque la Unidad pase a INACTIVA.
- **Si se incumple:** se rechaza con `CUL_UNIDAD_INVALIDA`.

| Situación | Resultado |
|---|---|
| Campo base Decimal con Unidad ACTIVA del catálogo transitorio vigente | Se acepta y queda fijada su magnitud |
| Especialización cambia entre Unidades de la misma magnitud | Se acepta |
| Especialización usa una Unidad de magnitud incompatible o inactiva | Se rechaza |
| La fuente de Unidades no está disponible o no reconoce el identificador | Se rechaza; no se acepta texto libre ni valor por defecto |

### CUL-BR-026 — Resolución de Campañas activas compatibles

- **Estado:** Aprobado
- **Origen:** `CUL-BR-015`, `LAB-Q-025`, `LAB-BR-028`
- **Tipo:** Cálculo
- **Regla:** CUL resuelve o entrega las Campañas ACTIVAS compatibles con la Empresa y el contexto informado —Ciclo productivo, Implantación, Lote, Chacra u otro contexto disponible— sin asumir unicidad por Empresa. Un Ciclo o una Implantación permiten identificar su Campaña propietaria mediante las relaciones productivas; con solo Lote o contexto general el resultado puede contener cero, una o varias candidatas. El módulo consumidor decide cómo tratar esa cardinalidad; para LAB rige `LAB-BR-028`.
- **Si se incumple:** las referencias incompatibles entre sí o de otra Empresa se rechazan con `CUL_CONTEXTO_INVALIDO`; cero o varias candidatas no constituyen por sí solas un error de CUL.

| Situación | Resultado |
|---|---|
| Ciclo ACTIVO informado | Se identifica su Campaña propietaria |
| Implantación informada con su relación productiva aplicable | Se identifica la Campaña propietaria correspondiente |
| Lote compatible con dos Campañas ACTIVAS | Se entregan ambas candidatas |
| Lote sin Campañas ACTIVAS compatibles | Se entrega un resultado vacío |
| Ciclo y Lote pertenecen a Empresas diferentes | Se rechaza con `CUL_CONTEXTO_INVALIDO` |

### CUL-BR-027 — Pertenencia del Estado fenológico

- **Estado:** Aprobado
- **Origen:** `OBS-Q-001`, `OBS-BR-002`, `CUL-Q-027`
- **Tipo:** Invariante
- **Regla:** Un Estado fenológico informado debe existir, pertenece a una única Empresa cliente y a un único Cultivo, y solo es compatible con Implantaciones de esa misma Empresa y Cultivo.
- **Si se incumple:** se rechaza con `CUL_ESTADO_FENOLOGICO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Estado de Yerba mate de la Empresa e Implantación de Yerba mate de esa Empresa | Se acepta |
| Estado del mismo Cultivo perteneciente a otra Empresa | Se rechaza |
| Estado de otro Cultivo de la misma Empresa | Se rechaza |

### CUL-BR-028 — Código estable del Estado fenológico

- **Estado:** Aprobado
- **Origen:** `CUL-Q-027`
- **Tipo:** Invariante
- **Regla:** El código de un Estado fenológico permanece estable después de su creación; sus demás datos administrables pueden modificarse sin cambiar su identidad.
- **Si se incumple:** se rechaza con `CUL_CODIGO_ESTADO_FENOLOGICO_INALTERABLE`.

| Situación | Resultado |
|---|---|
| Modificar el nombre conservando el código | Se acepta |
| Reordenar el Estado conservando el código | Se acepta |
| Intentar reemplazar el código existente | Se rechaza |

### CUL-BR-029 — Orden del catálogo fenológico

- **Estado:** Aprobado
- **Origen:** glosario.md; `CUL-Q-027`
- **Tipo:** Validación
- **Regla:** El orden de un Estado fenológico es positivo y único dentro de su Empresa y Cultivo; puede reordenarse, pero solo organiza el catálogo y no obliga a una progresión automática.
- **Si se incumple:** se rechaza con `CUL_ORDEN_FENOLOGICO_INVALIDO`.

| Situación | Resultado |
|---|---|
| Órdenes 1, 2 y 3 para un Cultivo de una Empresa | Se acepta |
| Reordenar dos Estados sin repetir posiciones | Se acepta |
| Repetir el orden 2 dentro de la misma Empresa y Cultivo | Se rechaza |

### CUL-BR-030 — Vigencia del Estado fenológico

- **Estado:** Aprobado
- **Origen:** `OBS-Q-019`, `CUL-Q-027`
- **Tipo:** Temporal
- **Regla:** Solo un Estado fenológico ACTIVO puede seleccionarse en un registro nuevo; un Estado INACTIVO conserva su identidad y sigue siendo válido para interpretar referencias históricas.
- **Si se incumple:** se rechaza el uso nuevo con `CUL_ESTADO_FENOLOGICO_INACTIVO`.

| Situación | Resultado |
|---|---|
| Estado ACTIVO compatible en un período nuevo | Se acepta |
| Estado INACTIVO en un período nuevo | Se rechaza |
| Estado posteriormente INACTIVO en un período histórico | Se conserva como válido |

### CUL-BR-031 — Prohibición de borrado del Estado fenológico

- **Estado:** Aprobado
- **Origen:** `OBS-Q-019`, `CUL-Q-027`
- **Tipo:** Invariante
- **Regla:** Ningún Estado fenológico se elimina, haya sido utilizado o no; toda baja se realiza exclusivamente mediante inactivación y se conservan todas las referencias históricas.
- **Si se incumple:** se rechaza con `CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO`.

| Situación | Resultado |
|---|---|
| Inactivar un Estado utilizado | Se acepta y se conserva la historia |
| Inactivar un Estado nunca utilizado | Se acepta |
| Intentar eliminar un Estado utilizado o nunca utilizado | Se rechaza con `CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO` |

## 2. Requerimientos funcionales

### CUL-REQ-001 — Administrar catálogo productivo
- **Estado:** Implementado
- **Origen:** `CUL-Q-015`, `CUL-Q-022`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir al SuperAdministrador crear, consultar e inactivar Cultivos y Variedades globales.
- **Reglas que aplica:** `CUL-BR-001`, `CUL-BR-002`, `CUL-BR-022`.

### CUL-REQ-002 — Configurar Perfiles de cultivo
- **Estado:** Implementado
- **Origen:** `B-05` a `B-08`, `CUL-Q-006`, `CUL-Q-007`, `CUL-Q-019`, `CUL-Q-023` a `CUL-Q-026`, `ADR-0015`, `LAB-Q-031`, `LAB-Q-033`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir mantener la identidad de Perfiles base y especializaciones por Empresa cliente y Lote, y crear, editar, publicar e inactivar sus versiones sin cambios parciales ante un rechazo; los campos solo usan destinos admitidos y los Decimales validan su Unidad contra la fuente canónica vigente, transitoriamente `ADR-0015` y definitivamente `INV`.
- **Reglas que aplica:** `CUL-BR-003` a `CUL-BR-006`, `CUL-BR-022`, `CUL-BR-024`, `CUL-BR-025`.

### CUL-REQ-003 — Registrar una Implantación
- **Estado:** Implementado
- **Origen:** `B-01`, `CUL-Q-016`, `CUL-Q-023`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir registrar una Implantación en un Lote autorizado.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-008`, `CUL-BR-009`, `CUL-BR-023`, `CUL-BR-024`.

### CUL-REQ-004 — Finalizar una Implantación
- **Estado:** Implementado
- **Origen:** `CUL-Q-001`, `CUL-Q-016`, `CUL-Q-022`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir finalizar una Implantación conservando su historia.
- **Reglas que aplica:** `CUL-BR-010`, `CUL-BR-022`.

### CUL-REQ-005 — Preparar una Campaña
- **Estado:** Implementado
- **Origen:** `B-02`, `CUL-Q-002`, `CUL-Q-017`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir crear y modificar una Campaña en BORRADOR con sus datos, alcance y Ciclos productivos.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-007`, `CUL-BR-011`, `CUL-BR-013`, `CUL-BR-015`, `CUL-BR-020`, `CUL-BR-021`, `CUL-BR-024`.

### CUL-REQ-006 — Activar una Campaña
- **Estado:** Implementado
- **Origen:** `CUL-Q-005`, `CUL-Q-013`, `CUL-Q-014`
- **Prioridad:** Must
- **Requerimiento:** Cuando el Administrador activa una Campaña válida, el sistema debe fijar su alcance inicial, bloquear los Perfiles y activar sus Ciclos.
- **Reglas que aplica:** `CUL-BR-007`, `CUL-BR-012`, `CUL-BR-014`, `CUL-BR-021`.

### CUL-REQ-007 — Ampliar una Campaña activa
- **Estado:** Implementado
- **Origen:** `CUL-Q-014`, `CUL-Q-018`
- **Prioridad:** Must
- **Requerimiento:** Mientras una Campaña esté ACTIVA, el sistema debe permitir agregar Lotes explícitamente y auditar la ampliación.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-012`, `CUL-BR-013`, `CUL-BR-024`.

### CUL-REQ-008 — Finalizar un Ciclo productivo
- **Estado:** Implementado
- **Origen:** `CUL-Q-020`, `CUL-Q-022`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir finalizar explícitamente un Ciclo productivo activo.
- **Reglas que aplica:** `CUL-BR-021`.

### CUL-REQ-009 — Cerrar y reabrir una Campaña
- **Estado:** Implementado
- **Origen:** `CUL-Q-005`, `CUL-Q-020`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir cerrar una Campaña válida y reabrirla excepcionalmente con auditoría.
- **Reglas que aplica:** `CUL-BR-014`, `CUL-BR-017`, `CUL-BR-018`, `CUL-BR-021`.

### CUL-REQ-010 — Consultar contexto e historia productiva
- **Estado:** Implementado
- **Origen:** `B-03`, `B-04`, `CUL-Q-003`, `CUL-Q-010`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir consultar Campañas, Ciclos, Implantaciones y sus contextos vigentes e históricos sin mezclar resultados.
- **Reglas que aplica:** `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-018`, `CUL-BR-022`.

### CUL-REQ-011 — Resolver contexto para módulos operativos
- **Estado:** Implementado
- **Origen:** `B-03`, `CUL-Q-004`, `CUL-Q-008`, `CUL-Q-021`, `CUL-Q-027`, `LAB-Q-025`, `OBS-Q-001`, `OBS-DEP-003`
- **Prioridad:** Must
- **Requerimiento:** Cuando un módulo dueño registra o consulta un hecho, el sistema debe resolver el contexto productivo aplicable sin copiar el hecho en CUL. Debe poder entregar las Campañas ACTIVAS compatibles; consultar una Implantación con su Cultivo, Lote y Chacra territorial; validar la existencia, pertenencia, compatibilidad y vigencia de un Estado fenológico; y validar una lista de Cultivos habilitados para la Empresa.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-018`, `CUL-BR-019`, `CUL-BR-026`, `CUL-BR-027`, `CUL-BR-030`, `CUL-BR-031`.

### CUL-REQ-012 — Validar disponibilidad territorial
- **Estado:** Implementado
- **Origen:** `TER-BR-018`, `TER-BR-019`, `TER-DEP-003`
- **Prioridad:** Must
- **Requerimiento:** Cuando se registra actividad productiva, el sistema debe validar la vigencia territorial y debe informar a Territorio si existen Implantaciones activas.
- **Reglas que aplica:** `CUL-BR-008`, `CUL-BR-009`, `CUL-BR-010`.

### CUL-REQ-013 — Administrar habilitaciones productivas por Empresa
- **Estado:** Implementado
- **Origen:** `CUL-Q-015`, `CUL-Q-023`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir al Administrador habilitar e inhabilitar Cultivos y Variedades globales para su Empresa sin alterar usos activos ni históricos.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-022` a `CUL-BR-024`.

### CUL-REQ-014 — Administrar Estados fenológicos
- **Estado:** Implementado
- **Origen:** `OBS-Q-001`, `OBS-Q-019`, `CUL-Q-027`
- **Prioridad:** Must
- **Requerimiento:** El sistema debe permitir al Administrador crear, consultar, modificar, reordenar e inactivar Estados fenológicos propios de un Cultivo de su Empresa, conservando los que ya fueron utilizados.
- **Reglas que aplica:** `CUL-BR-003`, `CUL-BR-027` a `CUL-BR-031`.

## 3. Dependencias con otros módulos

### CUL-DEP-001 — Empresas — Identidad y vigencia
- **Estado:** Aprobado
- **Origen:** `CUL-Q-002`, `CUL-Q-015`
- **Módulo:** `EMP`
- **Dirección:** Este módulo consume
- **Qué:** Identidad y estado de la Empresa cliente.
- **Para qué:** `CUL-BR-003`, `CUL-BR-011`.

### CUL-DEP-002 — Territorio — Chacras, Lotes y superficies
- **Estado:** Aprobado
- **Origen:** `B-01`, `CUL-Q-002`, `CUL-Q-014`, `CUL-Q-016`, `CUL-Q-027`; `TER-DEP-003`
- **Módulo:** `TER`
- **Dirección:** Este módulo consume identidad, pertenencia, estado y superficie; provee existencia de Implantaciones activas
- **Qué:** Chacras y Lotes de la Empresa, pertenencia del Lote a su Chacra, superficie vigente y restricción operativa.
- **Para qué:** `CUL-BR-008` a `CUL-BR-013`, `CUL-REQ-011`.

### CUL-DEP-003 — Identidad y acceso — Contexto autorizado
- **Estado:** Aprobado
- **Origen:** `CUL-Q-010`
- **Módulo:** `ACC`
- **Dirección:** Este módulo consume
- **Qué:** Actor, Empresa cliente y permisos vigentes.
- **Para qué:** todos los casos de uso.

### CUL-DEP-004 — Labores — Hechos de trabajo
- **Estado:** Aprobado
- **Origen:** `B-03`, `B-04`, `CUL-Q-004`, `LAB-Q-025`, `LAB-Q-031`
- **Módulo:** `LAB`
- **Dirección:** Este módulo provee contexto; consume referencias
- **Qué:** CUL entrega las Campañas ACTIVAS compatibles y las referencias de Ciclo productivo e Implantación según el contexto disponible; LAB conserva sus Labores, decide ante cero, una o varias candidatas conforme a `LAB-BR-028` y no captura campos dinámicos de Perfil en esta versión.
- **Para qué:** `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-019`, `CUL-BR-026`, `CUL-REQ-011`.

### CUL-DEP-005 — Observaciones — Hechos productivos
- **Estado:** Aprobado
- **Origen:** `CUL-Q-004`, `CUL-Q-008`, `CUL-Q-027`, `OBS-Q-001`, `OBS-Q-019`, `OBS-DEP-003`
- **Módulo:** `OBS`
- **Dirección:** Este módulo provee contexto; consume referencias
- **Qué:** CUL provee a OBS el catálogo de Estados fenológicos por Empresa y Cultivo, la consulta de Implantación con sus referencias productivas y territoriales, la validación de Estados fenológicos y la validación de Cultivos habilitados; OBS conserva los períodos fenológicos, las Observaciones y los demás hechos que le pertenecen.
- **Para qué:** `CUL-BR-019`, `CUL-BR-027` a `CUL-BR-031`, `CUL-REQ-011`, `CUL-REQ-014`.

### CUL-DEP-006 — Cosechas — Producción y fechas
- **Estado:** Aprobado
- **Origen:** `B-06`, `B-07`, `B-09`, `B-11`, `CUL-Q-008`, `CUL-Q-021`
- **Módulo:** `COS`
- **Dirección:** Este módulo provee contexto; consume referencias
- **Qué:** COS conserva Cosechas, Pesajes, calidades, descartes y sus propias fechas de inicio, finalización tentativa y finalización real, independientes de las fechas de Campaña.
- **Para qué:** `CUL-BR-019`, `CUL-REQ-011`.

### CUL-DEP-007 — Reportes — Indicadores por contexto
- **Estado:** Aprobado
- **Origen:** `B-03`, `B-04`, `CUL-Q-003`, `CUL-Q-004`
- **Módulo:** `REP`
- **Dirección:** Este módulo provee contexto; consume consultas
- **Qué:** REP reconstruye indicadores por Campaña, Ciclo, Implantación y Cultivo sin persistir copias en CUL.
- **Para qué:** `CUL-BR-016`, `CUL-BR-019`.

### CUL-DEP-008 — Inventario — Unidades
- **Estado:** Aprobado
- **Origen:** `CUL-Q-019`, `CUL-Q-026`, `ADR-0015`, `LAB-Q-033`; arquitectura.md §4
- **Módulo:** `INV`
- **Dirección:** Este módulo consume
- **Qué:** `INV` es dueño definitivo del catálogo canónico de Unidades. Hasta que exista, CUL consume el catálogo transitorio compartido de `ADR-0015`, cerrado, inmutable y versionado, cuyos identificadores, códigos, símbolos y magnitudes serán adoptados por `INV`; CUL no crea CRUD, tablas ni catálogo propio y no usa fallback permisivo o silencioso.
- **Para qué:** `CUL-BR-005`, `CUL-BR-025`, `CUL-REQ-002`.

## 4. Fuera de alcance

- Labores, Observaciones, Cosechas, Pesajes, calidades, descartes e indicadores pertenecen a sus módulos dueños — `CUL-Q-004`, `CUL-Q-008`, `CUL-Q-021`.
- Los campos dinámicos de Perfil destinados a Labor quedan fuera de esta versión; LAB no los captura — `LAB-Q-031`.
- Los campos concretos de cada Cultivo se definirán Perfil por Perfil; no se fija Yerba mate ni Naranja como obligatorio — `CUL-Q-009`, `CUL-Q-012`.
- Los períodos y el Historial fenológico pertenecen a OBS; CUL conserva únicamente el catálogo de Estados fenológicos — `OBS-Q-001`, `CUL-Q-027`.
- Rutas API, persistencia física y formularios quedan para fases posteriores.
