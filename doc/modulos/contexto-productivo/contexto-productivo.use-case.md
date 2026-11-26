---
type: use-cases
module: "CUL"
status: Aprobado
owner: "Analista"
---

# Contexto productivo — Casos de uso

## 1. Actores

| Actor | Tipo | Origen |
|---|---|---|
| SuperAdministrador | Rol | `CUL-Q-010`, `CUL-Q-015` |
| Administrador | Rol | `CUL-Q-002`, `CUL-Q-010` |
| Capataz | Rol | `CUL-Q-010` |
| Empleado | Rol | `CUL-Q-010` |
| LAB, OBS, COS, REP o TER | Sistema | `CUL-Q-004`, `CUL-Q-008`, `CUL-Q-021` |

## 2. Permisos

| Caso de uso | SuperAdministrador | Administrador | Capataz | Empleado | Condición |
|---|:---:|:---:|:---:|:---:|---|
| `CUL-UC-001` | Sí | No | No | No | Catálogo global |
| `CUL-UC-002` | Cond. | Sí | No | No | SuperAdministrador: Perfil base; Administrador: Empresa/Lote |
| `CUL-UC-003` | No | Sí | No | No | Empresa y Lote autorizados |
| `CUL-UC-004` | No | Sí | No | No | Implantación de su Empresa |
| `CUL-UC-005` | No | Sí | No | No | Campaña de su Empresa |
| `CUL-UC-006` | No | Sí | No | No | Campaña de su Empresa |
| `CUL-UC-007` | No | Sí | No | No | Campaña ACTIVA de su Empresa |
| `CUL-UC-008` | No | Sí | No | No | Ciclo de su Empresa |
| `CUL-UC-009` | No | Sí | No | No | Campaña de su Empresa |
| `CUL-UC-010` | No | Sí | Sí | No | Capataz: solo consulta autorizada |
| `CUL-UC-011` | No | No | No | No | Invocación del módulo dueño |
| `CUL-UC-012` | No | Sí | No | No | Cultivos y Variedades globales de su Empresa |
| `CUL-UC-013` | No | Sí | No | No | Estados fenológicos de Cultivos de su Empresa |

## 3. Casos de uso

### CUL-UC-001 — Administrar el catálogo productivo
- **Estado:** Implementado
- **Actor:** SuperAdministrador.
- **Objetivo:** Crear, consultar o inactivar Cultivos y Variedades.
- **Requerimientos:** `CUL-REQ-001`.
- **Reglas:** `CUL-BR-001`, `CUL-BR-002`, `CUL-BR-022`.

**Precondiciones:** actor autenticado con contexto de plataforma.

**Flujo principal**
1. El actor solicita mantener un Cultivo o Variedad.
2. El sistema verifica el permiso.
3. El sistema valida las reglas aplicables.
4. El sistema conserva el cambio y su auditoría.
5. El sistema informa el resultado.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Sin permiso | 2 | Se rechaza | `CUL_ACCESO_DENEGADO` |
| No se cumple `CUL-BR-001` | 3 | Se rechaza | `CUL_CULTIVO_DUPLICADO` |
| No se cumple `CUL-BR-002` | 3 | Se rechaza | `CUL_VARIEDAD_INVALIDA` |
| No se cumple `CUL-BR-022` | 3 | Se rechaza | `CUL_REGISTRO_HISTORICO_EN_USO` |

**Postcondiciones:** catálogo actualizado sin perder referencias históricas.

```gherkin
@CUL-UC-001 @AC-01
Escenario: Crear un Cultivo global
  Dado un SuperAdministrador autorizado
  Cuando registra un Cultivo canónico no duplicado
  Entonces el Cultivo queda disponible en el catálogo global

@CUL-UC-001 @AC-02
Escenario: Rechazar un duplicado
  Dado un nombre normalizado ya utilizado
  Cuando intenta registrar el Cultivo
  Entonces se rechaza con CUL_CULTIVO_DUPLICADO

@CUL-UC-001 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Administrador
  Cuando intenta modificar el catálogo global
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```

### CUL-UC-002 — Configurar un Perfil de cultivo
- **Estado:** Implementado
- **Actor:** SuperAdministrador o Administrador.
- **Objetivo:** Mantener un Perfil y sus versiones en el alcance autorizado.
- **Requerimientos:** `CUL-REQ-002`.
- **Reglas:** `CUL-BR-003` a `CUL-BR-006`, `CUL-BR-022`, `CUL-BR-024`, `CUL-BR-025`.

**Precondiciones:** Cultivo existente y actor autorizado para el alcance.

**Flujo principal**
1. El actor selecciona o crea la identidad estable del Perfil, su Cultivo y alcance.
2. El sistema verifica el permiso y, para alcances EMPRESA o LOTE, `CUL-BR-003` y `CUL-BR-024`.
3. El actor inicia la siguiente versión en BORRADOR desde la versión vigente y, para una especialización, fija la versión exacta de su Perfil padre.
4. El actor define los campos tipados de la versión usando solo destinos admitidos y, para cada campo Decimal, una Unidad de la fuente vigente de `CUL-DEP-008`.
5. El sistema valida `CUL-BR-004` a `CUL-BR-006` y `CUL-BR-025`; mientras `INV` no exista, resuelve la Unidad exclusivamente mediante `ADR-0015`.
6. El sistema conserva atómicamente el BORRADOR y mantiene inalteradas las versiones anteriores.

**Alternativas**

- **A1 — Editar un BORRADOR:** el actor modifica una versión en BORRADOR; el sistema valida y reemplaza atómicamente solo ese BORRADOR.
- **A2 — Publicar:** el actor solicita publicar un BORRADOR válido; el sistema lo deja como única versión PUBLICADA para usos nuevos y pasa la anterior a INACTIVA en una misma operación.
- **A3 — Inactivar:** el actor inactiva una versión PUBLICADA; deja de estar disponible para usos nuevos sin alterar Ciclos ni referencias históricas.
- **A4 — Perfil BASE:** el SuperAdministrador mantiene un Perfil BASE para un Cultivo global ACTIVO sin requerir habilitación de una Empresa.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Sin permiso para el alcance | 2 | Se rechaza sin cambios | `CUL_ACCESO_DENEGADO` |
| No se cumple `CUL-BR-003` | 2 | Se rechaza y se conserva el BORRADOR previo | `CUL_CULTIVO_NO_HABILITADO` |
| No se cumple `CUL-BR-004` | 5 | Se rechaza y se conserva el BORRADOR previo | `CUL_PERFIL_INCOMPATIBLE` |
| No se cumple `CUL-BR-005` | 5 | Se rechaza y se conserva el BORRADOR previo | `CUL_CAMPO_PERFIL_INVALIDO` |
| No se cumple `CUL-BR-025`, incluida fuente ausente o identificador desconocido | 5 | Se rechaza sin fallback y se conserva el BORRADOR previo | `CUL_UNIDAD_INVALIDA` |
| Se intenta modificar una versión PUBLICADA | A1 | Se rechaza sin modificarla | `CUL_VERSION_PERFIL_INMUTABLE` |
| Se intenta borrar una versión con referencias históricas | A3 | Se rechaza sin borrar; la inactivación continúa permitida | `CUL_REGISTRO_HISTORICO_EN_USO` |

**Postcondiciones:** Perfil y versiones quedan coherentes; como máximo una versión está PUBLICADA para usos nuevos y ningún rechazo deja cambios parciales.

```gherkin
@CUL-UC-002 @AC-01
Escenario: Publicar una especialización válida
  Dado un Administrador y un Cultivo habilitado
  Cuando publica una versión compatible para un Lote
  Entonces la nueva versión queda PUBLICADA y la anterior queda INACTIVA para usos nuevos

@CUL-UC-002 @AC-02
Escenario: Rechazar código ejecutable
  Dado un campo con una fórmula libre
  Cuando intenta publicar el Perfil
  Entonces se rechaza con CUL_CAMPO_PERFIL_INVALIDO

@CUL-UC-002 @AC-03
Escenario: Rechazar cambio histórico
  Dada una versión PUBLICADA
  Cuando intenta modificarla
  Entonces se rechaza con CUL_VERSION_PERFIL_INMUTABLE

@CUL-UC-002 @AC-04
Escenario: Rechazar precedencia incompatible
  Dada una especialización basada en una versión padre diferente de la fijada
  Cuando intenta publicar la versión
  Entonces se rechaza con CUL_PERFIL_INCOMPATIBLE y se conserva el BORRADOR previo

@CUL-UC-002 @AC-05
Escenario: Rechazar Unidad incompatible sin cambios parciales
  Dado un campo Decimal especializado con una Unidad de otra magnitud
  Cuando intenta publicar la versión
  Entonces se rechaza con CUL_UNIDAD_INVALIDA y se conserva el BORRADOR previo

@CUL-UC-002 @AC-06
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta configurar un Perfil
  Entonces se rechaza con CUL_ACCESO_DENEGADO

@CUL-UC-002 @AC-07
Escenario: Mantener un Perfil BASE sin habilitación de Empresa
  Dado un SuperAdministrador y un Cultivo global ACTIVO
  Cuando publica una versión BASE válida
  Entonces la publicación no exige una habilitación por Empresa

@CUL-UC-002 @AC-08
Escenario: Conservar una versión histórica al inactivar
  Dada una versión PUBLICADA referenciada por un Ciclo
  Cuando el actor la inactiva
  Entonces queda INACTIVA para usos nuevos y el Ciclo conserva su referencia

@CUL-UC-002 @AC-09
Escenario: Rechazar borrado de una versión histórica
  Dada una versión referenciada por un Ciclo
  Cuando el actor intenta borrarla
  Entonces se rechaza con CUL_REGISTRO_HISTORICO_EN_USO

@CUL-UC-002 @AC-10
Escenario: Rechazar una versión nueva para un Cultivo inhabilitado
  Dado un Cultivo inhabilitado para la Empresa
  Cuando el Administrador intenta crear una versión de Perfil de alcance EMPRESA
  Entonces se rechaza con CUL_CULTIVO_NO_HABILITADO y se conserva el BORRADOR previo

@CUL-UC-002 @AC-11
Escenario: Rechazar Labor como destino dinámico
  Dado un campo de Perfil con destino Labor
  Cuando el actor intenta publicar la versión
  Entonces se rechaza con CUL_CAMPO_PERFIL_INVALIDO y se conserva el BORRADOR previo

@CUL-UC-002 @AC-12
Escenario: Validar una Unidad del catálogo transitorio compartido
  Dado que INV todavía no existe y ADR-0015 contiene una Unidad ACTIVA de la magnitud requerida
  Cuando el actor publica un campo Decimal que referencia su identificador estable
  Entonces la versión se publica conservando esa referencia para la adopción posterior por INV

@CUL-UC-002 @AC-13
Escenario: Rechazar una Unidad sin fallback
  Dado que la fuente vigente no reconoce el identificador de Unidad o no está disponible
  Cuando el actor intenta publicar un campo Decimal
  Entonces se rechaza con CUL_UNIDAD_INVALIDA sin aceptar texto libre ni valor por defecto
```

### CUL-UC-003 — Registrar una Implantación
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Registrar qué se cultiva en un Lote.
- **Requerimientos:** `CUL-REQ-003`, `CUL-REQ-012`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-008`, `CUL-BR-009`, `CUL-BR-023`, `CUL-BR-024`.

**Precondiciones:** Empresa, Lote y Cultivo existentes.

**Flujo principal**
1. El actor informa Lote, Cultivo, fecha, superficie o sector y Variedad opcional.
2. El sistema verifica permiso y disponibilidad territorial.
3. El sistema valida las reglas de Implantación.
4. El sistema registra la Implantación ACTIVA.
5. El sistema informa el resultado.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Sin permiso | 2 | Se rechaza | `CUL_ACCESO_DENEGADO` |
| Cultivo no habilitado | 3 | Se rechaza | `CUL_CULTIVO_NO_HABILITADO` |
| Variedad no habilitada | 3 | Se rechaza | `CUL_VARIEDAD_NO_HABILITADA` |
| Lote inactivo o datos inválidos | 2-3 | Se rechaza | `CUL_IMPLANTACION_INVALIDA` |
| Superficie superpuesta o excedida | 3 | Se rechaza | `CUL_SUPERFICIE_IMPLANTADA_INVALIDA` |

**Postcondiciones:** Implantación ACTIVA vinculada al Lote.

```gherkin
@CUL-UC-003 @AC-01
Escenario: Registrar una Implantación válida
  Dado un Lote ACTIVO con superficie disponible
  Cuando el Administrador registra la Implantación
  Entonces queda ACTIVA en ese Lote

@CUL-UC-003 @AC-02
Escenario: Rechazar superficie superpuesta
  Dado un sector ya implantado
  Cuando registra otra Implantación sobre el mismo sector
  Entonces se rechaza con CUL_SUPERFICIE_IMPLANTADA_INVALIDA

@CUL-UC-003 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta registrar una Implantación
  Entonces se rechaza con CUL_ACCESO_DENEGADO

@CUL-UC-003 @AC-04
Escenario: Rechazar una Variedad no habilitada
  Dada una Variedad global no habilitada para la Empresa
  Cuando el Administrador intenta usarla en una Implantación nueva
  Entonces se rechaza con CUL_VARIEDAD_NO_HABILITADA

@CUL-UC-003 @AC-05
Escenario: Rechazar un Cultivo inhabilitado
  Dado un Cultivo global inhabilitado para la Empresa
  Cuando el Administrador intenta registrar una Implantación nueva
  Entonces se rechaza con CUL_CULTIVO_NO_HABILITADO
```

### CUL-UC-004 — Finalizar una Implantación
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Finalizar una Implantación preservando su historia.
- **Requerimientos:** `CUL-REQ-004`.
- **Reglas:** `CUL-BR-010`, `CUL-BR-022`.

**Flujo principal**
1. El actor selecciona una Implantación ACTIVA e informa la fecha final.
2. El sistema verifica permiso y `CUL-BR-010`.
3. El sistema la marca FINALIZADA sin borrar relaciones.
4. El sistema informa el resultado.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; transición inválida: `CUL_TRANSICION_IMPLANTACION_INVALIDA`.

**Postcondiciones:** Implantación FINALIZADA y consultable.

```gherkin
@CUL-UC-004 @AC-01
Escenario: Finalizar una Implantación activa
  Dado una Implantación ACTIVA
  Cuando el Administrador informa una fecha válida
  Entonces queda FINALIZADA y conserva su historia

@CUL-UC-004 @AC-02
Escenario: Rechazar fecha anterior
  Dado una fecha final anterior al inicio
  Cuando intenta finalizar
  Entonces se rechaza con CUL_TRANSICION_IMPLANTACION_INVALIDA

@CUL-UC-004 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta finalizar
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```

### CUL-UC-005 — Preparar una Campaña
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Crear o modificar una Campaña en BORRADOR.
- **Requerimientos:** `CUL-REQ-005`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-007`, `CUL-BR-011`, `CUL-BR-013`, `CUL-BR-015`, `CUL-BR-020`, `CUL-BR-021`, `CUL-BR-024`.

**Flujo principal**
1. El actor informa datos, fecha inicial, fecha tentativa de finalización y alcance territorial.
2. El sistema verifica permiso, Empresa y datos.
3. El actor agrega Ciclos, Implantaciones y Perfiles.
4. El sistema valida compatibilidad y ausencia de duplicados.
5. El sistema conserva la Campaña en BORRADOR.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; Cultivo no habilitado para un Ciclo nuevo: `CUL_CULTIVO_NO_HABILITADO`; alcance inválido: `CUL_ALCANCE_CAMPANIA_INVALIDO`; datos inválidos: `CUL_CAMPANIA_INVALIDA`; Perfil o Ciclo inválido: `CUL_PERFIL_CICLO_INVALIDO`.

**Postcondiciones:** BORRADOR editable sin hechos operativos propios.

```gherkin
@CUL-UC-005 @AC-01
Escenario: Preparar una Campaña multicultivo
  Dado alcance y Ciclos válidos
  Cuando el Administrador guarda el BORRADOR
  Entonces la Campaña conserva sus Ciclos separados por Implantación

@CUL-UC-005 @AC-02
Escenario: Rechazar alcance de otra Empresa
  Dado un Lote de otra Empresa
  Cuando intenta incluirlo
  Entonces se rechaza con CUL_ALCANCE_CAMPANIA_INVALIDO

@CUL-UC-005 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta preparar una Campaña
  Entonces se rechaza con CUL_ACCESO_DENEGADO

@CUL-UC-005 @AC-04
Escenario: Rechazar un Ciclo nuevo para un Cultivo inhabilitado
  Dado un Cultivo inhabilitado para la Empresa
  Cuando el Administrador intenta incorporar su Implantación a un Ciclo nuevo
  Entonces se rechaza con CUL_CULTIVO_NO_HABILITADO
```

### CUL-UC-006 — Activar una Campaña
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Iniciar una Campaña y sus Ciclos.
- **Requerimientos:** `CUL-REQ-006`.
- **Reglas:** `CUL-BR-007`, `CUL-BR-012`, `CUL-BR-014`, `CUL-BR-020`, `CUL-BR-021`.

**Flujo principal**
1. El actor solicita activar el BORRADOR.
2. El sistema verifica permiso, alcance, Implantaciones y Perfiles.
3. El sistema fija los Lotes incluidos, la fecha tentativa y las versiones de Perfil.
4. El sistema pasa Campaña y Ciclos a ACTIVA/ACTIVO.
5. El sistema registra la activación.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; Perfil inválido: `CUL_PERFIL_CICLO_INVALIDO`; transición inválida: `CUL_TRANSICION_CAMPANIA_INVALIDA`.

**Postcondiciones:** Campaña ACTIVA con alcance inicial auditable.

```gherkin
@CUL-UC-006 @AC-01
Escenario: Activar una Campaña válida
  Dado un BORRADOR completo
  Cuando el Administrador lo activa
  Entonces se fijan Lotes y Perfiles y los Ciclos quedan ACTIVOS

@CUL-UC-006 @AC-02
Escenario: Rechazar Ciclo sin Perfil
  Dado un Ciclo sin versión PUBLICADA
  Cuando intenta activar
  Entonces se rechaza con CUL_PERFIL_CICLO_INVALIDO

@CUL-UC-006 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta activar
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```

### CUL-UC-007 — Ampliar una Campaña activa
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Incorporar explícitamente un Lote nuevo.
- **Requerimientos:** `CUL-REQ-007`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-012`, `CUL-BR-013`, `CUL-BR-024`.

**Flujo principal**
1. El actor selecciona Campaña ACTIVA y Lote.
2. El sistema verifica permiso y pertenencia.
3. El actor configura Ciclos y Perfiles aplicables.
4. El sistema incorpora y audita el Lote.
5. El sistema informa el alcance actualizado.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; Cultivo no habilitado para un Ciclo nuevo: `CUL_CULTIVO_NO_HABILITADO`; retiro o cambio inválido: `CUL_ALCANCE_ACTIVO_INMUTABLE`; Lote inválido: `CUL_LOTE_NO_INCLUIDO`.

**Postcondiciones:** alcance ampliado sin alterar la lista histórica anterior.

```gherkin
@CUL-UC-007 @AC-01
Escenario: Agregar un Lote posterior
  Dado un Lote nuevo de la Empresa
  Cuando el Administrador lo incorpora
  Entonces queda incluido y el cambio se audita

@CUL-UC-007 @AC-02
Escenario: Rechazar retiro de alcance activo
  Dado una Campaña ACTIVA
  Cuando intenta retirar un Lote
  Entonces se rechaza con CUL_ALCANCE_ACTIVO_INMUTABLE

@CUL-UC-007 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta ampliar
  Entonces se rechaza con CUL_ACCESO_DENEGADO

@CUL-UC-007 @AC-04
Escenario: Rechazar un Ciclo nuevo para un Cultivo inhabilitado
  Dado un Lote con una Implantación cuyo Cultivo está inhabilitado para la Empresa
  Cuando el Administrador intenta incorporarlo a la Campaña ACTIVA
  Entonces se rechaza con CUL_CULTIVO_NO_HABILITADO
```

### CUL-UC-008 — Finalizar un Ciclo productivo
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Dar por terminado un Ciclo.
- **Requerimientos:** `CUL-REQ-008`.
- **Reglas:** `CUL-BR-021`.

**Flujo principal**
1. El actor selecciona un Ciclo ACTIVO.
2. El sistema verifica permiso y transición.
3. El sistema lo marca FINALIZADO conservando Perfil e historia.
4. El sistema informa el resultado.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; transición inválida: `CUL_TRANSICION_CICLO_INVALIDA`.

**Postcondiciones:** Ciclo FINALIZADO.

```gherkin
@CUL-UC-008 @AC-01
Escenario: Finalizar un Ciclo activo
  Dado un Ciclo ACTIVO
  Cuando el Administrador lo finaliza
  Entonces queda FINALIZADO

@CUL-UC-008 @AC-02
Escenario: Rechazar transición inválida
  Dado un Ciclo ya FINALIZADO
  Cuando intenta finalizarlo nuevamente
  Entonces se rechaza con CUL_TRANSICION_CICLO_INVALIDA

@CUL-UC-008 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta finalizar
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```

### CUL-UC-009 — Cerrar o reabrir una Campaña
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Cerrar una Campaña o reabrirla excepcionalmente.
- **Requerimientos:** `CUL-REQ-009`.
- **Reglas:** `CUL-BR-014`, `CUL-BR-017`, `CUL-BR-018`, `CUL-BR-021`.

**Flujo principal**
1. El actor solicita cerrar una Campaña ACTIVA e informa la fecha real de finalización.
2. El sistema verifica permiso y que todos los Ciclos estén FINALIZADOS.
3. El sistema pasa la Campaña a CERRADA y audita.
4. Para reabrir, el actor solicita la excepción y el sistema vuelve a ACTIVA sin reactivar Ciclos.
5. El sistema informa el resultado.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; Ciclos activos: `CUL_CAMPANIA_CON_CICLOS_ACTIVOS`; transición inválida: `CUL_TRANSICION_CAMPANIA_INVALIDA`.

**Postcondiciones:** estado y fecha coherentes; los Ciclos conservan su estado.

```gherkin
@CUL-UC-009 @AC-01
Escenario: Cerrar con Ciclos finalizados
  Dado todos los Ciclos FINALIZADOS
  Cuando el Administrador cierra informando la fecha real
  Entonces la Campaña queda CERRADA y conserva las fechas tentativa y real

@CUL-UC-009 @AC-02
Escenario: Rechazar cierre prematuro
  Dado un Ciclo ACTIVO
  Cuando intenta cerrar
  Entonces se rechaza con CUL_CAMPANIA_CON_CICLOS_ACTIVOS

@CUL-UC-009 @AC-03
Escenario: Reabrir sin reactivar Ciclos
  Dado una Campaña CERRADA
  Cuando el Administrador la reabre
  Entonces queda ACTIVA y sus Ciclos continúan FINALIZADOS
```

### CUL-UC-010 — Consultar contexto productivo
- **Estado:** Implementado
- **Actor:** Administrador o Capataz.
- **Objetivo:** Consultar contexto vigente o histórico.
- **Requerimientos:** `CUL-REQ-010`.
- **Reglas:** `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-018`, `CUL-BR-022`.

**Flujo principal**
1. El actor solicita contexto con filtros autorizados.
2. El sistema verifica permiso y Empresa.
3. El sistema resuelve Campañas, Ciclos, Implantaciones y Perfiles.
4. El sistema informa datos vigentes o históricos sin mezclar Campañas.

**Excepciones:** sin permiso: `CUL_ACCESO_DENEGADO`; contexto inexistente: `CUL_CONTEXTO_NO_ENCONTRADO`.

**Postcondiciones:** ninguna modificación.

```gherkin
@CUL-UC-010 @AC-01
Escenario: Consultar una Campaña anterior
  Dado una Campaña CERRADA autorizada
  Cuando el actor consulta su contexto
  Entonces obtiene su historia sin datos de Campañas posteriores

@CUL-UC-010 @AC-02
Escenario: Nueva Campaña en cero
  Dado una Campaña nueva
  Cuando consulta sus indicadores
  Entonces no hereda hechos de la anterior

@CUL-UC-010 @AC-03
Escenario: Rechazar actor sin permiso
  Dado un Empleado sin capacidad directa de consulta
  Cuando consulta el contexto
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```

### CUL-UC-011 — Resolver contexto para un módulo operativo
- **Estado:** Implementado
- **Actor:** LAB, OBS, COS, REP o TER.
- **Objetivo:** Obtener o validar el contexto productivo correspondiente.
- **Requerimientos:** `CUL-REQ-011`, `CUL-REQ-012`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-008` a `CUL-BR-010`, `CUL-BR-015`, `CUL-BR-016`, `CUL-BR-018`, `CUL-BR-019`, `CUL-BR-026`, `CUL-BR-027`, `CUL-BR-030`, `CUL-BR-031`.

**Flujo principal**
1. El módulo dueño informa Empresa y el contexto disponible: Ciclo productivo, Implantación, Lote, Chacra u otras referencias productivas admitidas.
2. CUL valida la coherencia y vigencia territorial del contexto.
3. Si se informa Ciclo o Implantación, CUL identifica su Campaña propietaria mediante las relaciones productivas aplicables.
4. Si solo se informa Lote, Chacra o contexto general, CUL resuelve cero, una o varias Campañas ACTIVAS compatibles sin elegir por Empresa.
5. CUL informa las candidatas y las referencias de Ciclo, Implantación y Perfil aplicables, sin copiar el hecho.
6. El módulo dueño decide cómo tratar la cardinalidad y conserva o proyecta su propio dato; LAB aplica `LAB-BR-028`.

**Alternativas**

- **A1 — Consultar Implantación:** CUL entrega la Implantación con las referencias de su Cultivo y Lote, y resuelve mediante `CUL-DEP-002` la referencia de la Chacra a la que pertenece el Lote; la Chacra y el Lote continúan siendo datos de TER.
- **A2 — Validar Estado fenológico:** CUL valida `CUL-BR-027`, `CUL-BR-030` y `CUL-BR-031` según se trate de un registro nuevo o una referencia histórica.
- **A3 — Validar Cultivos habilitados:** CUL valida la lista informada contra `CUL-BR-003` para la Empresa.

**Excepciones:** Lote inactivo: `TER_LOTE_INACTIVO`; intento de registrar sobre una Campaña CERRADA identificada: `CUL_CAMPANIA_CERRADA`; referencias incompatibles o de otra Empresa: `CUL_CONTEXTO_INVALIDO`; Estado fenológico inexistente o incompatible: `CUL_ESTADO_FENOLOGICO_INVALIDO`; Estado fenológico INACTIVO para un registro nuevo: `CUL_ESTADO_FENOLOGICO_INACTIVO`; Cultivo no habilitado: `CUL_CULTIVO_NO_HABILITADO`. Un resultado vacío o con varias Campañas candidatas no es por sí solo una excepción de CUL.

**Postcondiciones:** CUL no incorpora el hecho externo.

```gherkin
@CUL-UC-011 @AC-01
Escenario: Identificar la Campaña propietaria desde un Ciclo
  Dado un Ciclo ACTIVO perteneciente a una Campaña ACTIVA
  Cuando un módulo dueño solicita el contexto informando el Ciclo
  Entonces recibe su Campaña propietaria, Implantación, Perfil y referencias aplicables

@CUL-UC-011 @AC-02
Escenario: Rechazar hecho en Campaña cerrada
  Dado una Campaña CERRADA
  Cuando un módulo intenta registrar un hecho nuevo
  Entonces se rechaza con CUL_CAMPANIA_CERRADA

@CUL-UC-011 @AC-03
Escenario: No copiar el hecho externo
  Dado una Cosecha válida
  Cuando COS la registra con el contexto resuelto
  Entonces CUL conserva solo sus referencias y COS conserva la Cosecha

@CUL-UC-011 @AC-04
Escenario: Entregar varias Campañas compatibles para un Lote
  Dado un Lote compatible con dos Campañas ACTIVAS de la misma Empresa
  Cuando LAB solicita el contexto sin Ciclo ni Implantación
  Entonces CUL entrega ambas candidatas y LAB aplica LAB-BR-028

@CUL-UC-011 @AC-05
Escenario: Entregar cero Campañas compatibles
  Dado un Lote sin Campañas ACTIVAS compatibles
  Cuando LAB solicita el contexto
  Entonces CUL entrega un resultado vacío y LAB aplica LAB-BR-028

@CUL-UC-011 @AC-06
Escenario: No asumir una Campaña única por Empresa
  Dado una Empresa con varias Campañas ACTIVAS compatibles o superpuestas
  Cuando un módulo solicita contexto general
  Entonces CUL conserva la cardinalidad real y no selecciona una Campaña por defecto

@CUL-UC-011 @AC-07
Escenario: Consultar las referencias de una Implantación
  Dado una Implantación de un Lote perteneciente a una Chacra
  Cuando OBS consulta su contexto
  Entonces CUL entrega las referencias de Cultivo y Lote y resuelve la referencia de Chacra mediante CUL-DEP-002

@CUL-UC-011 @AC-08
Escenario: Validar un Estado fenológico activo y compatible
  Dado un Estado fenológico ACTIVO de la Empresa y del Cultivo de la Implantación
  Cuando OBS lo valida para un período nuevo
  Entonces CUL confirma que puede utilizarse

@CUL-UC-011 @AC-09
Escenario: Rechazar un Estado fenológico de otro Cultivo
  Dado un Estado fenológico de un Cultivo diferente al de la Implantación
  Cuando OBS lo valida para un período nuevo
  Entonces se rechaza con CUL_ESTADO_FENOLOGICO_INVALIDO

@CUL-UC-011 @AC-10
Escenario: Conservar la validez histórica de un Estado inactivo
  Dado un período histórico que referencia un Estado fenológico ahora INACTIVO
  Cuando OBS valida esa referencia histórica
  Entonces CUL confirma su identidad y compatibilidad histórica

@CUL-UC-011 @AC-11
Escenario: Rechazar una lista con un Cultivo no habilitado
  Dado una lista que contiene un Cultivo no habilitado para la Empresa
  Cuando OBS solicita validarla
  Entonces se rechaza con CUL_CULTIVO_NO_HABILITADO

@CUL-UC-011 @AC-12
Escenario: Rechazar un Estado inactivo para un período nuevo
  Dado un Estado fenológico INACTIVO compatible con la Empresa y el Cultivo
  Cuando OBS lo valida para un período nuevo
  Entonces se rechaza con CUL_ESTADO_FENOLOGICO_INACTIVO
```

### CUL-UC-012 — Administrar habilitaciones productivas de una Empresa
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Habilitar o inhabilitar Cultivos y Variedades globales para su Empresa.
- **Requerimientos:** `CUL-REQ-013`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-022` a `CUL-BR-024`.

**Precondiciones:** actor autenticado en una Empresa cliente; Cultivo o Variedad existentes en el catálogo global.

**Flujo principal**
1. El actor selecciona un Cultivo global ACTIVO para su Empresa.
2. El sistema verifica permiso, Empresa y estado del Cultivo.
3. El actor solicita habilitarlo.
4. El sistema registra la habilitación para la Empresa sin duplicarla.
5. El sistema informa el resultado.

**Alternativas**

- **A1 — Habilitar Variedad:** el actor selecciona una Variedad global ACTIVA; el sistema verifica que su Cultivo esté habilitado y registra su habilitación para la Empresa.
- **A2 — Inhabilitar Cultivo o Variedad:** el sistema impide usos nuevos desde ese momento y conserva sin cambios los Ciclos ACTIVOS y las referencias históricas.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Sin permiso o Empresa diferente | 2 | Se rechaza sin cambios | `CUL_ACCESO_DENEGADO` |
| Cultivo global INACTIVO o inexistente | 2 | Se rechaza sin cambios | `CUL_CULTIVO_NO_HABILITADO` |
| Variedad global INACTIVA o Cultivo no habilitado | A1 | Se rechaza sin cambios | `CUL_VARIEDAD_NO_HABILITADA` |
| La inhabilitación intenta alterar un Ciclo ACTIVO o historia | A2 | Se rechaza esa alteración y se conserva la inhabilitación sin esos efectos | `CUL_HABILITACION_HISTORICA_INALTERABLE` |

**Postcondiciones:** la habilitación de la Empresa refleja el cambio; no se modifican catálogos globales, Ciclos ACTIVOS ni historia.

```gherkin
@CUL-UC-012 @AC-01
Escenario: Habilitar un Cultivo para la Empresa
  Dado un Cultivo global ACTIVO
  Cuando el Administrador lo habilita para su Empresa
  Entonces queda disponible para usos nuevos de esa Empresa

@CUL-UC-012 @AC-02
Escenario: Habilitar una Variedad de un Cultivo habilitado
  Dado un Cultivo habilitado y una Variedad global ACTIVA que le pertenece
  Cuando el Administrador habilita la Variedad para su Empresa
  Entonces queda disponible para Implantaciones nuevas de esa Empresa

@CUL-UC-012 @AC-03
Escenario: Rechazar una Variedad sin Cultivo habilitado
  Dado un Cultivo no habilitado para la Empresa
  Cuando el Administrador intenta habilitar una de sus Variedades
  Entonces se rechaza con CUL_VARIEDAD_NO_HABILITADA

@CUL-UC-012 @AC-04
Escenario: Inhabilitar sin interrumpir un Ciclo activo
  Dado un Cultivo habilitado con un Ciclo ACTIVO
  Cuando el Administrador inhabilita el Cultivo para su Empresa
  Entonces se impiden usos nuevos y el Ciclo conserva su contexto fijado

@CUL-UC-012 @AC-05
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta administrar habilitaciones productivas
  Entonces se rechaza con CUL_ACCESO_DENEGADO

@CUL-UC-012 @AC-06
Escenario: Rechazar alteración de historia por una inhabilitación
  Dado un Cultivo con referencias históricas
  Cuando se intenta retirar esas referencias como efecto de inhabilitarlo
  Entonces se rechaza la alteración con CUL_HABILITACION_HISTORICA_INALTERABLE
```

### CUL-UC-013 — Administrar Estados fenológicos
- **Estado:** Implementado
- **Actor:** Administrador.
- **Objetivo:** Mantener y consultar el catálogo de Estados fenológicos de los Cultivos de su Empresa.
- **Requerimientos:** `CUL-REQ-014`.
- **Reglas:** `CUL-BR-003`, `CUL-BR-027` a `CUL-BR-031`.

**Precondiciones:** actor autenticado en una Empresa cliente; Cultivo global habilitado para esa Empresa.

**Flujo principal**
1. El actor selecciona un Cultivo habilitado de su Empresa.
2. El actor informa código, nombre, descripción opcional y orden.
3. El sistema valida permiso y `CUL-BR-003`, `CUL-BR-027` a `CUL-BR-029`.
4. El sistema crea el Estado fenológico ACTIVO para esa Empresa y Cultivo.
5. El sistema informa el resultado.

**Alternativas**

- **A1 — Consultar:** el actor consulta los Estados ACTIVOS e INACTIVOS de un Cultivo de su Empresa en su orden vigente.
- **A2 — Modificar o reordenar:** el actor modifica los datos administrables o reordena el catálogo; el sistema valida `CUL-BR-028` y `CUL-BR-029`.
- **A3 — Inactivar:** como única forma de baja, el sistema aplica `CUL-BR-030` y `CUL-BR-031` sin alterar las referencias históricas de OBS.

**Excepciones**

| Condición | Paso | Resultado | Código |
|---|---:|---|---|
| Sin permiso o Empresa diferente | 3 | Se rechaza sin cambios | `CUL_ACCESO_DENEGADO` |
| Cultivo no habilitado para la Empresa | 3 | Se rechaza sin cambios | `CUL_CULTIVO_NO_HABILITADO` |
| Código modificado después de la creación | A2 | Se rechaza sin cambios | `CUL_CODIGO_ESTADO_FENOLOGICO_INALTERABLE` |
| Orden no positivo o repetido en la Empresa y Cultivo | 3 o A2 | Se rechaza sin cambios | `CUL_ORDEN_FENOLOGICO_INVALIDO` |
| Intento de eliminar cualquier Estado | Administración | Se rechaza sin cambios; la única baja admitida es la inactivación | `CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO` |

**Postcondiciones:** el catálogo refleja el cambio aceptado; no se modifican los períodos ni el Historial fenológico conservados por OBS.

```gherkin
@CUL-UC-013 @AC-01
Escenario: Crear un Estado fenológico
  Dado un Cultivo habilitado para la Empresa
  Cuando el Administrador registra un Estado con código, nombre y orden válidos
  Entonces el Estado queda ACTIVO y disponible para registros nuevos de ese Cultivo y Empresa

@CUL-UC-013 @AC-02
Escenario: Reordenar el catálogo sin imponer transiciones
  Dado un catálogo con órdenes únicos
  Cuando el Administrador lo reordena sin repetir posiciones
  Entonces se conserva el nuevo orden y no se modifica el Historial fenológico

@CUL-UC-013 @AC-03
Escenario: Inactivar un Estado utilizado
  Dado un Estado referenciado por períodos fenológicos
  Cuando el Administrador lo inactiva
  Entonces deja de estar disponible para registros nuevos y conserva sus referencias históricas

@CUL-UC-013 @AC-04
Escenario: Rechazar el cambio de código
  Dado un Estado fenológico existente
  Cuando el Administrador intenta cambiar su código
  Entonces se rechaza con CUL_CODIGO_ESTADO_FENOLOGICO_INALTERABLE

@CUL-UC-013 @AC-05
Escenario: Rechazar un orden repetido
  Dado dos Estados de la misma Empresa y Cultivo
  Cuando el Administrador asigna a ambos el mismo orden
  Entonces se rechaza con CUL_ORDEN_FENOLOGICO_INVALIDO

@CUL-UC-013 @AC-06
Escenario: Rechazar cualquier borrado de un Estado fenológico
  Dado un Estado fenológico utilizado o nunca utilizado
  Cuando el Administrador intenta eliminarlo
  Entonces se rechaza con CUL_BORRADO_ESTADO_FENOLOGICO_NO_PERMITIDO

@CUL-UC-013 @AC-07
Escenario: Rechazar actor sin permiso
  Dado un Capataz
  Cuando intenta administrar Estados fenológicos
  Entonces se rechaza con CUL_ACCESO_DENEGADO
```
