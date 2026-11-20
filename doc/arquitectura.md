---
type: architecture
status: Aprobado
owner: "Ingeniero"
---

# Arquitectura

<!-- Qué define este archivo: doc/proceso/reglas-documentacion.md §3.
Las decisiones no obvias se justifican en doc/adr/. Los nombres siguen nomenclatura.md. -->

## 1. Sistema y alcance técnico

Tarefero API REST es el backend de un SaaS B2B multiempresa y multicultivo que centraliza y valida la operación agrícola, personal, inventario, producción y gestión económica, con trazabilidad y soporte para clientes web y Android offline. Los conceptos canónicos que separan la relación comercial de la relación de acceso son `Suscripción de Empresa` y `Cuenta de Empresa`, definidos en `glosario.md`.

Este repositorio contiene la API y sus procesos de apoyo. La aplicación web y la aplicación Android son clientes externos: sus necesidades condicionan contratos y casos de uso, pero su código no vive en este repositorio.

## 2. Stack

| Componente | Elección | Estado | ADR |
|---|---|---|---|
| Lenguaje | TypeScript estricto; versión exacta compatible fijada al inicializar | Aceptado | `ADR-0001`, `ADR-0005` |
| Runtime | Node.js LTS mantenido; versión exacta fijada al inicializar | Aceptado | `ADR-0001`, `ADR-0005` |
| Gestor de paquetes | Yarn 1 o superior (compatible con Yarn 1.22.x y lockfile versionado) | Aceptado | `ADR-0005` |
| Framework API | NestJS; versión exacta compatible fijada al inicializar | Aceptado | `ADR-0001` |
| Estilo | Monolito modular con arquitectura hexagonal, estructura interna simplificada y núcleo común | Aceptado | `ADR-0002`, `ADR-0009`, `ADR-0012` |
| Persistencia | PostgreSQL con PostGIS; versiones pendientes de verificar | Aceptado | `ADR-0003` |
| ORM | TypeORM | Aceptado | `ADR-0003` |
| Controlador PostgreSQL | `pg` | Aceptado | `ADR-0003` |
| Contratos HTTP | OpenAPI 3.1 contract-first por módulo, visualizado con Swagger UI y validado con Spectral | Aceptado | `ADR-0005` |
| Autenticación | JWT asimétrico con Sesión persistente, renovación rotativa y autorización actual por Cuenta de Empresa | Aceptado | `ADR-0008`, `ADR-0006` |
| Pruebas | Jest, Supertest y Testcontainers | Aceptado | `ADR-0005` |
| Pruebas de arquitectura | Dependency Cruiser | Aceptado; configuración pendiente de la inicialización | `ADR-0005` |
| Archivos | Directorio privado persistente del servidor detrás de un puerto | Aceptado | `ADR-0007` |
| Despliegue | Docker en infraestructura propia; topología pendiente | Dirección confirmada en la visión | ADR pendiente |

No se fijan versiones por memoria. Antes de crear el proyecto se verifican versiones compatibles y mantenidas de Node.js, NestJS, TypeORM, `pg`, PostgreSQL y PostGIS.

## 3. Estilo y límites

- **Despliegue inicial:** un monolito modular.
- **Interno de cada módulo:** cuatro capas: Dominio, Aplicación, Infraestructura y Presentación.
- **Regla central:** las dependencias de código apuntan hacia Dominio; Dominio no conoce NestJS, TypeORM, HTTP, PostgreSQL ni otros módulos.
- **Módulo funcional:** límite de responsabilidad y propiedad de datos. No equivale a una tabla, entidad, agregado ni módulo NestJS.
- **Agregados:** un módulo puede contener varias raíces de agregado relacionadas.
- **Módulos NestJS internos:** pueden organizar el cableado, pero no crean por sí mismos un nuevo módulo funcional.
- **Punto de composición:** el archivo `*.module.ts` conecta casos de uso, implementaciones y controladores; no contiene negocio.

NestJS se limita a Presentación, adaptadores de Infraestructura y punto de composición. Dominio y Aplicación se implementan en TypeScript puro, sin `@Injectable()`, `@Inject()` ni otros decoradores del framework.

## 4. Módulos funcionales candidatos

<!-- Registro aprobado por el Ingeniero. Los módulos con estado Futuro se contemplan arquitectónicamente, pero no se especifican hasta que el Ingeniero los active. -->

| Prefijo | Módulo | Carpeta | Responsabilidad | Datos propios principales | Estado |
|---|---|---|---|---|---|
| `EMP` | Empresas | `doc/modulos/empresas/` · `src/modulos/empresas/` | Datos, estado, ubicación y configuraciones generales de cada Empresa cliente | Empresa, Ubicación de empresa, Configuración de empresa | Aprobado |
| `ACC` | Identidad y acceso | `doc/modulos/identidad-acceso/` · `src/modulos/identidad-acceso/` | Identidad, autenticación, Cuentas de Empresa, autorización, sesiones y dispositivos | Usuario, Cuenta de Empresa, Rol, Permiso, Sesión, Dispositivo | Aprobado |
| `TER` | Territorio | `doc/modulos/territorio/` · `src/modulos/territorio/` | Chacras, lotes, geometrías y superficies | Chacra, Lote, Versión de geometría | Aprobado |
| `CUL` | Contexto productivo | `doc/modulos/contexto-productivo/` · `src/modulos/contexto-productivo/` | Cultivos, variedades, implantaciones, perfiles, campañas y ciclos | Cultivo, Implantación, Campaña, Ciclo productivo | Aprobado |
| `PER` | Personal | `doc/modulos/personal/` · `src/modulos/personal/` | Empleados, cuadrillas, asistencia y tarifas | Empleado, Cuadrilla, Asistencia, Tarifa | Aprobado |
| `LAB` | Labores | `doc/modulos/labores/` · `src/modulos/labores/` | Planificación y ejecución de trabajos y recursos declarados | Tipo de labor, Orden, Registro de labor | Aprobado |
| `INV` | Inventario | `doc/modulos/inventario/` · `src/modulos/inventario/` | Artículos, unidades, partidas, almacenes y movimientos | Artículo, Unidad, Almacén, Movimiento, Transferencia | Aprobado |
| `TCE` | Terceros | `doc/modulos/terceros/` · `src/modulos/terceros/` | Identidad de proveedores, compradores y destinos | Tercero, Proveedor, Cliente, Destino | Aprobado |
| `COM` | Compras | `doc/modulos/compras/` · `src/modulos/compras/` | Compras, recepciones y devoluciones | Compra, Recepción, Devolución | Aprobado |
| `OBS` | Observaciones | `doc/modulos/observaciones/` · `src/modulos/observaciones/` | Seguimiento general, fenológico y sanitario | Observación y sus detalles | Aprobado |
| `COS` | Cosechas | `doc/modulos/cosechas/` · `src/modulos/cosechas/` | Cosechas, pesajes, partidas productivas y entregas | Cosecha, Pesaje, Entrega | Aprobado |
| `ECO` | Economía | `doc/modulos/economia/` · `src/modulos/economia/` | Obligaciones, movimientos de dinero, gastos, ingresos y costos | Obligación, Pago/cobro, Gasto, Ingreso | Aprobado |
| `ARC` | Archivos | `doc/modulos/archivos/` · `src/modulos/archivos/` | Binarios privados, metadatos y relaciones de adjuntos | Archivo | Aprobado |
| `SIN` | Sincronización | `doc/modulos/sincronizacion/` · `src/modulos/sincronizacion/` | Idempotencia, comandos móviles y descarga incremental | Operación de sincronización, cursor | Aprobado |
| `REP` | Reportes | `doc/modulos/reportes/` · `src/modulos/reportes/` | Consultas, proyecciones e indicadores | Proyecciones reconstruibles | Aprobado |
| `SUS` | Suscripciones | `doc/modulos/suscripciones/` · `src/modulos/suscripciones/` | Planes comerciales, Suscripciones de Empresa, límites y vigencias | Plan de suscripción, Suscripción de Empresa, Límite comercial | Futuro |
| `MAQ` | Maquinaria | `doc/modulos/maquinaria/` · `src/modulos/maquinaria/` | Equipos, lecturas y mantenimiento | Maquinaria, Lectura, Mantenimiento | Futuro |

La auditoría técnica es transversal y el historial funcional pertenece al módulo que produce el hecho. No se crea un módulo genérico que replique el negocio bajo el nombre de trazabilidad.

## 5. Comunicación entre módulos

- Cada dato tiene un solo módulo dueño, único autorizado a escribirlo.
- Un módulo consume otro mediante casos de uso o puertos públicos de Aplicación.
- Prohibido importar Dominio, repositorios concretos, entidades TypeORM o Infraestructura de otro módulo.
- Prohibido leer o escribir directamente tablas de otro módulo.
- No se crean claves foráneas físicas entre módulos sin una decisión explícita; la identidad externa se conserva y valida mediante el contrato del módulo dueño.
- Las dependencias funcionales no forman ciclos.
- Un proceso que coordina módulos no reimplementa sus reglas: invoca sus contratos públicos.
- La extracción futura a otro despliegue no es un objetivo inmediato, pero los contratos deben evitar acoplamiento accidental.

## 6. Estructura de un módulo

Ejemplo para `EMP`; los nombres concretos se ajustan a `nomenclatura.md`:

```text
src/modulos/empresas/
├── dominio/
│   ├── agregados/
│   ├── entidades/
│   ├── objetos-valor/
│   ├── enumeraciones/
│   ├── politicas/
│   ├── eventos/
│   ├── repositorios/
│   └── errores/
├── aplicacion/
│   ├── comandos/
│   ├── consultas/
│   ├── puertos/
│   ├── modelos-lectura/
│   ├── mapeadores/
│   └── errores/
├── infraestructura/
│   ├── persistencia/
│   └── adaptadores/
├── presentacion/
│   ├── controladores/
│   ├── dtos/
│   ├── decoradores/
│   ├── guardias/
│   └── filtros/
├── pruebas/
│   ├── dominio/
│   ├── aplicacion/
│   ├── integracion/
│   ├── contrato/
│   ├── presentacion/
│   └── aceptacion/
└── empresas.module.ts

migraciones/empresas/
```

`pruebas` y el punto de composición no son capas adicionales. El primero verifica el módulo y el segundo conecta sus adaptadores.

La estructura es una guía de ubicación, no una obligación de crear carpetas vacías. Cada carpeta interna se crea cuando el módulo contiene al menos un artefacto de esa categoría. Se agrega otro nivel únicamente cuando conviven varias tecnologías o transportes, o cuando la cantidad de archivos perjudica la navegación; por ejemplo, `presentacion/http/` si aparece otro transporte, o `persistencia/typeorm/` si se incorpora otra tecnología de persistencia en el mismo módulo.

### 6.1 Núcleo técnico transversal (`src/comun/`)

Decisiones: `ADR-0012`, `ADR-0013`. Los componentes técnicos y utilidades transversales que se repiten entre módulos no constituyen un módulo funcional de negocio ni replican agregados. Se agrupan bajo `src/comun/` respetando de forma estricta las cuatro capas hexagonales:

```text
src/comun/
├── dominio/
│   ├── errores/          # ErrorDominioBase
│   └── objetos-valor/    # Objetos de valor transversales (ej. IdentificadorUuid, Dinero)
├── aplicacion/
│   ├── errores/          # ErrorAplicacionBase
│   ├── modelos-lectura/  # CriteriosPaginacion, ResultadoPaginado<T>
│   └── puertos/          # ContextoSolicitud canónico
├── infraestructura/
│   ├── persistencia/     # PaginadorTypeOrm (helper para SelectQueryBuilder con LIMIT/OFFSET)
│   └── adaptadores/      # Adaptadores técnicos compartidos
└── presentacion/
    ├── dtos/             # ConsultaPaginadaDto, RespuestaPaginadaDto<T>
    ├── decoradores/      # @Contexto(), @IfMatch(), @IdempotencyKey()
    ├── filtros/          # FiltroExcepcionesRfc9457 reutilizable
    └── pipes/            # Pipes de validación o transformación transversal
```

#### Consulta obligatoria antes de crear

Antes de diseñar o implementar cualquier componente técnico, el agente o desarrollador debe buscar primero en la API pública de la capa correspondiente de `src/comun/`. Si la capacidad existe, el módulo funcional la reutiliza; está prohibido crear una copia, variante local o envoltorio equivalente salvo que un plan aprobado demuestre una incompatibilidad concreta.

Catálogo canónico inicial:

| Necesidad técnica | Ubicación canónica | Fuente del comportamiento |
|---|---|---|
| Identificadores y generación UUID v7 | `src/comun/dominio/objetos-valor` · `src/comun/aplicacion/puertos` · `src/comun/infraestructura/adaptadores` | `convenciones.md` §2 |
| Fecha civil, fecha-hora UTC y reloj | `src/comun/dominio/objetos-valor` · `src/comun/aplicacion/puertos` · `src/comun/infraestructura/adaptadores` | `convenciones.md` §2 · `arquitectura.md` §9 |
| Dinero y código de moneda | `src/comun/dominio/objetos-valor` | `convenciones.md` §2 |
| Criterios, resultado, DTO y ejecución de paginación | `src/comun/aplicacion/modelos-lectura` · `src/comun/infraestructura/persistencia` · `src/comun/presentacion/dtos` | `convenciones.md` §3.2–§3.3 |
| Contratos base y traducción de errores | `src/comun/dominio/errores` · `src/comun/aplicacion/errores` · `src/comun/presentacion/filtros` | `convenciones.md` §4 · `arquitectura.md` §12 |
| Contexto autenticado de solicitud | `src/comun/aplicacion/puertos` · `src/comun/presentacion/decoradores` | `arquitectura.md` §13.3 |
| Decoradores y transformaciones HTTP transversales | `src/comun/presentacion` | `convenciones.md` §3 |

La tabla define dónde buscar y ubicar cada capacidad; `convenciones.md` continúa siendo dueño de su comportamiento y formato. Los índices públicos de cada capa de `src/comun/` son el inventario ejecutable: los módulos no importan rutas internas que no estén exportadas allí.

#### Criterio de ingreso a `src/comun/`

Una capacidad nueva pertenece a `src/comun/` únicamente cuando cumple **todas** estas condiciones:

1. Es técnica y no expresa reglas, vocabulario, permisos, estados ni propiedad de datos de un módulo funcional.
2. Su contrato puede permanecer estable sin importar archivos de `src/modulos/` ni conocer un módulo consumidor.
3. Puede ubicarse en una capa común concreta sin invertir las dependencias hexagonales.

Además, debe cumplir **al menos una** de estas evidencias:

- la necesitan dos o más módulos actuales;
- implementa una convención global o una decisión arquitectónica aprobada;
- existe una necesidad futura explícitamente aprobada y trazable en una tarea, plan o ADR.

La posibilidad hipotética de reutilización futura no es evidencia suficiente. Si la capacidad solo resuelve una necesidad actual de un módulo y no implementa un estándar global, permanece en ese módulo hasta que aparezca evidencia de transversalidad.

#### Flujo de creación y promoción

1. Buscar la capacidad en los índices públicos de `src/comun/` y en este catálogo.
2. Si existe, reutilizarla desde la misma capa o una capa más interna.
3. Si no existe, aplicar el criterio de ingreso anterior.
4. Si califica como transversal, crear una tarea `CMN` y un plan aprobado; el plan del módulo consumidor declara esa dependencia y no implementa una copia provisional.
5. Si no califica, implementarla dentro del módulo dueño.
6. Si una capacidad local adquiere después uso transversal, promoverla mediante una tarea `CMN` y migrar cada consumidor con su propia tarea y plan; no se mueve ni se generaliza silenciosamente durante otra entrega.

Ejemplos de límite:

- Generar UUID v7, representar Dinero, obtener la hora mediante `Reloj` o paginar con TypeORM son capacidades comunes.
- Calcular una remuneración, convertir monedas con una cotización, decidir el vencimiento de una Sesión o validar las fechas de una Campaña permanecen en sus módulos dueños.

Reglas estrictas de `src/comun/`:
- `src/comun/` no contiene entidades de negocio, tablas ni casos de uso funcionales.
- `src/comun/` **nunca** importa archivos de `src/modulos/`.
- Los módulos no duplican una capacidad publicada por `src/comun/`; cualquier excepción exige justificación y aprobación en el plan.
- Los módulos consumen únicamente los índices públicos de la capa común correspondiente; no dependen de rutas internas.
- Un módulo funcional solo puede importar de `src/comun/` elementos de su **misma capa o de capas más internas**:
  - `src/modulos/<m>/dominio` solo puede usar `src/comun/dominio` (TypeScript puro, sin NestJS ni TypeORM).
  - `src/modulos/<m>/aplicacion` puede usar `src/comun/aplicacion` y `src/comun/dominio` (TypeScript puro).
  - `src/modulos/<m>/infraestructura` puede usar `src/comun/infraestructura`, `src/comun/aplicacion` y `src/comun/dominio`.
  - `src/modulos/<m>/presentacion` puede usar `src/comun/presentacion`, `src/comun/aplicacion` y `src/comun/dominio`.

### 6.2 Catálogos de referencia transitorios (`recursos/catalogos/`)

Decisión: `ADR-0015`. `recursos/catalogos/` es una ubicación excepcional, fuera de `src/modulos/` y de `src/comun/`, reservada para datos de referencia transitorios, inmutables y versionados cuya existencia esté autorizada expresamente por ese ADR. No constituye un módulo funcional, una capa común ni una superficie pública entre módulos.

El recurso autorizado es `recursos/catalogos/unidades.v1.json`: la versión 1 del catálogo semilla de Unidades que utilizarán temporalmente CUL y LAB hasta que INV provea el catálogo definitivo. La propiedad funcional permanece en INV; la ubicación física transitoria no transfiere esa propiedad a CUL, LAB ni `src/comun/`.

Reglas de consumo y evolución:

- CUL y LAB definen cada uno su propio puerto consumidor en su capa de Aplicación y su propio adaptador en su Infraestructura. Esos adaptadores locales pueden leer `recursos/catalogos/unidades.v1.json`; Dominio y Aplicación no acceden directamente al archivo.
- No se crea en `src/comun/` un puerto ni un adaptador para este catálogo, ni se crea una entidad, tabla o caso de uso de administración de Unidades en CUL o LAB. El único artefacto compartido durante la transición es el archivo de datos.
- Una versión publicada no se sobrescribe ni cambia de contenido. Cualquier cambio del conjunto de identificadores, códigos, símbolos o magnitudes requiere un archivo con una versión nueva y una actualización explícita de `ADR-0015`; el cambio de versión de cada consumidor es deliberado y no admite fallback silencioso.
- INV deberá adoptar los mismos identificadores reservados por el catálogo transitorio antes de reemplazar los adaptadores locales. El reemplazo cambia la composición hacia el contrato público de INV, sin migrar ni reinterpretar las referencias ya persistidas por CUL o LAB.
- Agregar otro catálogo a `recursos/catalogos/`, retirar una versión o alterar estas reglas requiere una decisión explícita en `ADR-0015`; la reutilización potencial no autoriza nuevas excepciones.

## 7. Capas y dependencias permitidas

| Capa | Contiene | Puede usar | No puede usar |
|---|---|---|---|
| Dominio | Agregados, entidades, objetos de valor, invariantes, políticas, eventos, repositorios de agregados y errores de negocio | Solo Dominio del módulo, `src/comun/dominio` y librería estándar | Aplicación, Infraestructura, Presentación, NestJS, TypeORM, HTTP, base de datos y otros módulos |
| Aplicación | Casos de uso, comandos, consultas, autorización contextual, transacciones, modelos de lectura y puertos | Dominio del módulo, `src/comun/aplicacion` y `src/comun/dominio` | Implementaciones de Infraestructura, Presentación, NestJS, TypeORM y HTTP |
| Infraestructura | Implementaciones de repositorios de Dominio y puertos de Aplicación, TypeORM, PostgreSQL, JWT, archivos, mensajería e integraciones | Aplicación y Dominio del módulo, `src/comun` (infraestructura, aplicación y dominio) | Presentación y reglas de negocio nuevas |
| Presentación | Controllers, DTO, guards, pipes, filtros y traducción HTTP | Puertos/casos de uso de Aplicación y modelos de respuesta del módulo, `src/comun` (presentación, aplicación y dominio) | Persistencia concreta, TypeORM y acceso directo al Dominio para ejecutar negocio |

La dirección general es:

```text
HTTP → Presentación → Aplicación → Dominio
                        ↑            ↑
Infraestructura ── implementa puertos y repositorios
```

## 8. Dominio

- TypeScript puro.
- Una entidad protege su estado; no es una representación automática de una fila.
- Los objetos de valor validan conceptos como Correo electrónico, CUIT, Dinero o Identificador.
- Los errores de Dominio tienen código estable, datos seguros y mensaje predeterminado en español; no conocen códigos HTTP.
- Una política contiene una decisión de negocio que no pertenece naturalmente a una sola entidad.
- Un repositorio de Dominio representa una colección de agregados y su contrato usa exclusivamente agregados, entidades, objetos de valor e identificadores del Dominio.
- Un repositorio de Dominio no expone DTO, modelos de lectura, paginación HTTP, SQL, TypeORM ni detalles del almacenamiento.
- Las interfaces que expresan necesidades de orquestación, consultas optimizadas o tecnología se definen como puertos de Aplicación.
- Un módulo puede tener varias raíces de agregado; no se crea un módulo por entidad.

## 9. Aplicación: comandos, consultas y puertos

- Un caso de uso es el orquestador de una intención del actor.
- Un comando modifica estado y normalmente carga y guarda agregados mediante repositorios definidos por Dominio.
- Una consulta no modifica estado y usa un puerto de Aplicación que puede devolver una proyección optimizada sin reconstruir agregados completos.
- La separación comando/consulta no obliga a incorporar `@nestjs/cqrs`; la biblioteca se agrega solo si aporta una necesidad concreta.
- Los puertos de consulta se nombran por el recurso leído: `ConsultaEmpresas`, `ConsultaUsuarios`.
- Los demás puertos de Aplicación se nombran por capacidad: `GeneradorTokens`, `UnidadTrabajo`, `Reloj` o `VerificadorPlanSuscripcion`.
- Los puertos se ubican directamente en `aplicacion/puertos/`; no se crean subdivisiones `entrada` y `salida` mientras no exista una necesidad concreta de distinguirlas.
- El caso de uso conoce el contrato, nunca la implementación TypeORM ni el mapper.
- El caso de uso establece el límite transaccional cuando una operación produce varios efectos atómicos.
- La autorización que depende del recurso o de datos del negocio se realiza en Aplicación o mediante una política de Dominio, no exclusivamente en un guard HTTP.

## 10. Infraestructura: persistencia y mapeo

- Las entidades TypeORM representan el esquema físico y viven únicamente en Infraestructura.
- Los repositorios TypeORM implementan repositorios definidos por Dominio.
- Los adaptadores de consulta implementan puertos definidos por Aplicación y pueden usar SQL o TypeORM para devolver modelos de lectura sin reconstruir agregados.
- El mapper convierte entidad TypeORM a agregado de Dominio y viceversa dentro del repositorio; el caso de uso no llama al mapper.
- Las migraciones son la única fuente del esquema físico.
- Repositorios, entidades persistentes y mapeadores se ubican directamente en `infraestructura/persistencia/`; sus nombres identifican la tecnología concreta cuando corresponda.
- Las restricciones de base de datos son una defensa adicional, no la única ubicación de reglas del negocio.
- No se utiliza carga diferida que produzca consultas invisibles fuera del límite del repositorio.

Flujo de escritura:

```text
Base de datos
  → Entidad TypeORM
  → Mapeador a Dominio
  → Caso de uso y agregado
  → Mapeador a persistencia
  → Entidad TypeORM
  → Base de datos
```

## 11. Presentación y ciclo HTTP

Orden general de una petición NestJS:

```text
Petición
  → Middleware
  → Guards
  → Interceptors de entrada
  → Pipes y validación de DTO
  → Controller
  → Caso de uso
  → Interceptors de salida
  → Respuesta
```

- Middleware: correlación, contexto técnico, logging y medición; sin negocio.
- Guards: autenticación y permiso general de ruta.
- `ValidationPipe` con `class-validator`: forma, tipos, formatos, límites y campos admitidos.
- Controller: traduce la solicitud a un comando/consulta y delega.
- Filtro de errores: traduce errores de Dominio y Aplicación a la respuesta HTTP definida por contrato.
- Interceptors: comportamiento transversal de transporte; no reglas de negocio.
- DTO y entidades TypeORM nunca se entregan como entidades de Dominio.

La validación del DTO no reemplaza las invariantes: Dominio vuelve a proteger todo dato que determine un estado válido.

## 12. Errores por capa

| Origen | Ejemplo | Traducción |
|---|---|---|
| Presentación | UUID o cuerpo con formato inválido | Respuesta HTTP de formato inválido |
| Aplicación | Empresa no encontrada, acceso denegado | Código estable de aplicación y HTTP correspondiente |
| Dominio | Límite de accesos alcanzado, transición inválida | Código estable de negocio; Presentación decide HTTP |
| Infraestructura | Conexión o restricción técnica inesperada | Error técnico controlado, sin filtrar SQL ni detalles internos |

No se usan `HttpException` de NestJS dentro de Dominio o Aplicación.

## 13. Modelo SaaS, autenticación, Sesión y contexto de Empresa

Decisiones: `ADR-0008`, que reemplaza `ADR-0004`, y `ADR-0010` para la relación entre Cuenta de Empresa y Empleado. La protección de credenciales y tokens sigue `ADR-0006`.

### 13.1 Alta y administración del cliente SaaS

1. El dueño de una Empresa contrata Tarefero para esa Empresa; una persona no contrata ni traslada una suscripción individual.
2. Un SuperAdministrador crea la Empresa cliente, registra la asignación comercial prevista para su Suscripción de Empresa y crea la Cuenta de Empresa del Administrador inicial.
3. Desde entonces, el Administrador gestiona los Empleados y las Cuentas de Empresa internas de su propia Empresa dentro de los límites contratados, sin intervención ordinaria del SuperAdministrador.
4. Un Empleado no necesita una Cuenta de Empresa. Los cupos de acceso no limitan la cantidad de Empleados salvo que el Plan de suscripción defina expresamente otro límite de recurso.
5. `SUS` es dueño del Plan de suscripción, la Suscripción de Empresa, sus vigencias y límites. Mientras `SUS` siga futuro, el contrato provisional de asignación comercial debe especificarse antes de implementar el alta de Empresas.

### 13.2 Inicio o renovación de sesión

1. Presentación valida el formato de credenciales.
2. Aplicación resuelve la Cuenta de Empresa según el contrato de inicio de sesión que apruebe `ACC`; la Empresa nunca se deduce de un dato ambiguo.
3. Se valida la Cuenta de Empresa; no existe una identidad global de Usuario adicional. Cuando la operación lo requiera, el vínculo laboral opcional se resuelve mediante `empleadoId` conforme a `ADR-0010`.
4. Se comprueba que la Empresa esté habilitada y que su Suscripción de Empresa permita el acceso.
5. Se obtienen roles, permisos y alcance vigentes de la Cuenta de Empresa.
6. Se crea o renueva una Sesión persistente.
7. Se emite un JWT que identifica, como mínimo, Cuenta de Empresa, Empresa y Sesión; no se confían permisos permanentes incluidos en el token.
8. Se registra el resultado de autenticación para auditoría sin guardar credenciales ni tokens en claro.

Los algoritmos, duraciones, renovación y almacenamiento seguro siguen `ADR-0006` y `convenciones.md` §7.

Una operación móvil creada antes de revocar la Sesión, Cuenta de Empresa, Empresa o Dispositivo puede aceptarse al sincronizar si cumple `convenciones.md` §7.2. El módulo `SIN` debe especificar el mecanismo verificable que distingue una operación anterior de otra creada después de la revocación.

### 13.3 Cada petición autenticada

1. El middleware asigna un identificador de solicitud/correlación.
2. El guard valida firma, formato y vencimiento del JWT.
3. Se consulta la persistencia para comprobar que Sesión, Cuenta de Empresa y Empresa continúan activas.
4. Se cargan roles, permisos y alcances actuales.
5. Se construye un `ContextoSolicitud` con `solicitudId`, `cuentaEmpresaId`, `empresaId`, `sesionId`, roles, permisos y alcance; puede incluir `empleadoId` cuando la Cuenta de Empresa esté vinculada con una ficha laboral.
6. El guard comprueba el permiso general de la operación.
7. Los pipes validan el DTO.
8. El Controller ejecuta el caso de uso pasando el contexto, no el objeto HTTP.
9. El caso de uso verifica las condiciones de autorización que dependan del recurso.
10. El resultado y los fallos relevantes quedan vinculados al contexto para auditoría.

La consulta directa a persistencia es la política inicial. Una caché futura solo puede incorporarse con invalidación inmediata ante cambios de Sesión, Cuenta de Empresa, Empresa, Rol, Permiso, Suscripción de Empresa o alcance.

### 13.4 Aislamiento multiempresa

- `empresaId` se obtiene del `ContextoSolicitud`; nunca se acepta desde el cuerpo, query o parámetro como autoridad para una escritura tenant-scoped.
- Los DTO rechazan campos de empresa que el cliente no deba controlar.
- Todo repositorio tenant-scoped recibe el contexto o un identificador de Empresa ya validado por Aplicación y filtra obligatoriamente por él.
- Toda referencia entre datos tenant-scoped comprueba que pertenezca a la misma Empresa.
- Un ID válido no concede permiso.
- SuperAdministrador y catálogos globales son excepciones explícitas; no desactivan el filtro de Empresa para datos de negocio.
- El SuperAdministrador no obtiene acceso implícito a los datos de una Empresa. Cualquier acceso de soporte futuro requiere caso de uso, autorización y auditoría propios.

### 13.5 Crear o habilitar una Cuenta de Empresa

1. El actor autenticado debe tener permiso para administrar accesos.
2. La Empresa destino se toma del `ContextoSolicitud`; solo el flujo explícito de plataforma del SuperAdministrador selecciona otra Empresa y exige motivo auditable.
3. Se consulta la Suscripción de Empresa antes de activar otra Cuenta de Empresa o consumir cualquier otro recurso limitado.
4. Se crea la Cuenta de Empresa sin identidad global adicional. `empleadoId` es opcional para el Administrador y obligatorio para una Cuenta con rol Capataz o Empleado; el vínculo siempre pertenece a la misma Empresa.
5. Se crea o habilita la Cuenta de Empresa y se asignan únicamente roles autorizados para esa Empresa.
6. Cuenta de Empresa, vínculo laboral opcional, roles e historial se guardan dentro del límite transaccional definido.
7. La auditoría conserva actor, Cuenta de Empresa del actor, Sesión, solicitud y Empresa.

La misma persona puede operar en más de una Empresa solo mediante una Cuenta de Empresa propia de cada una. Sus credenciales, roles, permisos, estado y límites no se trasladan. No existe una identidad global compartida entre esas cuentas.

## 14. Historial y auditoría

- La Sesión se crea al autenticar o renovar; no se crea una Sesión nueva por petición.
- Cada petición tiene un identificador de solicitud único.
- El historial funcional pertenece al módulo dueño: transiciones, anulaciones, compensaciones y correcciones.
- La auditoría técnica registra actor, Cuenta de Empresa, Empresa, Sesión, solicitud, origen, acción y resultado.
- No es obligatorio copiar `sesionId` en cada entidad de negocio: los hechos conservan actor y el registro de auditoría aporta el contexto técnico.
- Auditoría no reemplaza movimientos, historial de estados ni eventos del negocio.
- No se guardan contraseñas, JWT, secretos ni copias indiscriminadas de datos personales en auditoría.

## 15. Eliminación, corrección y concurrencia

- Datos que explican historia se inactivan, anulan o compensan; no se eliminan físicamente como si nunca hubieran existido.
- Para una operación con reglas: repositorio busca agregado → Dominio aplica transición → repositorio guarda.
- Una eliminación técnica simple puede usar `eliminarPorId` y devolver si existía, únicamente cuando el dato no conserva historia ni dependencias.
- Un `buscarPorId` seguido de escritura debe ejecutarse con estrategia de concurrencia y transacción apropiada.
- Maestros editables usan versión optimista; stock, dinero y límites concurrentes requieren bloqueo o estrategia equivalente.

## 16. De la especificación al código

| Especificación | Ubicación | Verificación |
|---|---|---|
| Regla invariante o transición | Dominio: agregado, objeto de valor o política | Prueba unitaria con ejemplos de la regla |
| Permiso general de ruta | Presentación: guard | Prueba permitida y denegada |
| Autorización dependiente del recurso | Aplicación o política de Dominio | Prueba de caso de uso |
| Caso de uso | Aplicación: comando/consulta y orquestador | Prueba con dobles de repositorios y puertos |
| Repositorio de agregados | Contrato en Dominio; implementación en Infraestructura | Prueba de integración |
| Consulta o proyección | Puerto y modelo de lectura en Aplicación; implementación en Infraestructura | Prueba de integración |
| Entidad TypeORM y mapper | Infraestructura | Integración y round-trip de mapeo |
| Operación OpenAPI | Presentación: Controller y DTO | Prueba de contrato |
| Escenario Gherkin | Pruebas de aceptación | Prueba con los mismos tags |
| Dependencia con otro módulo | Puerto público de Aplicación | Contrato entre módulos |

## 17. Reglas arquitectónicas a automatizar

| Regla | Estado |
|---|---|
| Dominio no depende de NestJS, TypeORM, HTTP ni otras capas | Dependency Cruiser; pendiente de configurar al inicializar |
| Aplicación no depende de Infraestructura ni Presentación | Dependency Cruiser; pendiente de configurar al inicializar |
| Infraestructura no depende de Presentación | Dependency Cruiser; pendiente de configurar al inicializar |
| Presentación no usa repositorios TypeORM | Dependency Cruiser; pendiente de configurar al inicializar |
| Un módulo no importa internos de otro | Dependency Cruiser; pendiente de configurar al inicializar |
| No existen ciclos entre módulos | Dependency Cruiser; pendiente de configurar al inicializar |
| `src/comun` no depende de ningún módulo funcional (`src/modulos`) | Dependency Cruiser; pendiente de configurar |
| Dominio funcional o común no depende de NestJS ni TypeORM | Dependency Cruiser; pendiente de configurar |
| Un módulo funcional solo importa de `src/comun` de su misma capa o capas más internas | Dependency Cruiser; pendiente de configurar |

La herramienta y los comandos están definidos en `convenciones.md` §9. La fase 0 no puede demostrar todavía una violación intencional porque el proyecto NestJS no fue inicializado y esta fase no permite escribir código o configuración del proyecto.

## 18. Reglas revisadas manualmente

- Los controladores no contienen condicionales de negocio.
- Los casos de uso no importan mappers ni entidades TypeORM.
- Los repositorios concretos no devuelven entidades TypeORM fuera de Infraestructura.
- Los DTO no se reutilizan como entidades de Dominio.
- El contexto de Empresa no proviene de datos controlados por el cliente.
- Una consulta optimizada no modifica estado.
- Un caso de uso modifica una sola raíz de agregado por transacción salvo decisión explícita.

## 19. Decisiones todavía pendientes

- Contrato provisional de asignación comercial hasta implementar `SUS` (`EMP-Q-008`).
- Modelo de identidad y credenciales por Empresa, materialización de la Cuenta de Empresa sin acceso, identificación de Empresa al iniciar sesión, canales habilitados y contraseña temporal (`ACC-Q-001`, `ACC-Q-004`, `ACC-Q-010`, `ACC-Q-012`, `ACC-Q-013`).
- Contrato del módulo futuro de Suscripciones, nombres de sus tres Planes de suscripción y límites concretos de cada uno.
- Versiones exactas compatibles del stack, que se verificarán y fijarán durante la inicialización.
- Configuración ejecutable de calidad, arquitectura y CI, que requiere inicializar el proyecto.
- Mecanismo verificable del módulo `SIN` para aceptar operaciones offline creadas antes de una revocación.
- Topología final de producción y mecanismo externo de secretos.
