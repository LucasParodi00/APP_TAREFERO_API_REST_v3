import { ContextoSolicitud } from '../../../../comun/aplicacion';
import {
    CrearTipoLaborCasoUso,
    ModificarTipoLaborCasoUso,
    InactivarTipoLaborCasoUso,
    ListarTiposLaborCasoUso,
} from '../../aplicacion/casos-uso';
import {
    TipoLaborRepositorioPuerto,
    FiltroListarTiposLabor,
    ResultadoPaginadoTiposLabor,
} from '../../aplicacion/puertos/tipo-labor-repositorio.puerto';
import { ProveedorUnidadesPuerto, InfoUnidadCanonica } from '../../aplicacion/puertos/proveedor-unidades.puerto';
import {
    ResolvedorEmpresaPublico,
    EmpresaPublicaLectura,
} from '../../../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { TipoLabor } from '../../dominio/entidades/tipo-labor.entidad';
import { EstadoTipoLabor, TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado, ErrorTipoLaborInvalido } from '../../dominio/errores/errores-labores';

class RepositorioTiposLaborEnMemoria implements TipoLaborRepositorioPuerto {
    public tipos = new Map<string, TipoLabor>();

    guardar(tipo: TipoLabor): Promise<void> {
        this.tipos.set(tipo.id, tipo);
        return Promise.resolve();
    }

    obtenerPorId(empresaId: string, id: string): Promise<TipoLabor | null> {
        const t = this.tipos.get(id);
        if (t && t.empresaId === empresaId) {
            return Promise.resolve(t);
        }
        return Promise.resolve(null);
    }

    buscarPorCodigo(empresaId: string, codigo: string): Promise<TipoLabor | null> {
        for (const t of this.tipos.values()) {
            if (t.empresaId === empresaId && t.codigo.valor.toUpperCase() === codigo.trim().toUpperCase()) {
                return Promise.resolve(t);
            }
        }
        return Promise.resolve(null);
    }

    buscarPorNombre(empresaId: string, nombre: string): Promise<TipoLabor | null> {
        for (const t of this.tipos.values()) {
            if (t.empresaId === empresaId && t.nombre.valor.toLowerCase() === nombre.trim().toLowerCase()) {
                return Promise.resolve(t);
            }
        }
        return Promise.resolve(null);
    }

    listar(empresaId: string, filtro?: FiltroListarTiposLabor): Promise<ResultadoPaginadoTiposLabor> {
        let items = Array.from(this.tipos.values()).filter((t) => t.empresaId === empresaId);
        if (filtro?.estado) {
            items = items.filter((t) => t.estado === filtro.estado);
        }
        const limite = filtro?.limite ?? 20;
        const desplazamiento = filtro?.desplazamiento ?? 0;
        const paginados = items.slice(desplazamiento, desplazamiento + limite);

        return Promise.resolve({
            elementos: paginados,
            total: items.length,
            limite,
            desplazamiento,
        });
    }
}

class ProveedorUnidadesSimulado implements ProveedorUnidadesPuerto {
    obtenerPorId(id: string): Promise<InfoUnidadCanonica | null> {
        if (id === '01a20d79-0207-729e-9f80-f4164702bb85') {
            return Promise.resolve({
                id,
                codigo: 'HECTAREA',
                simbolo: 'ha',
                magnitud: 'SUPERFICIE',
                activa: true,
            });
        }
        return Promise.resolve(null);
    }
}

class ResolvedorEmpresaSimulado implements ResolvedorEmpresaPublico {
    resolverPorId(id: string): Promise<EmpresaPublicaLectura | null> {
        return Promise.resolve({
            id,
            alias: 'empresa-yerbatera',
            estado: 'ACTIVA',
        });
    }

    resolverPorAlias(): Promise<EmpresaPublicaLectura | null> {
        return Promise.resolve(null);
    }
}

describe('T09 - Pruebas de aceptación: LAB-UC-001 (Administrar Tipos de Labor)', () => {
    let repo: RepositorioTiposLaborEnMemoria;
    let unidades: ProveedorUnidadesSimulado;
    let empresas: ResolvedorEmpresaSimulado;

    let crearCasoUso: CrearTipoLaborCasoUso;
    let modificarCasoUso: ModificarTipoLaborCasoUso;
    let inactivarCasoUso: InactivarTipoLaborCasoUso;
    let listarCasoUso: ListarTiposLaborCasoUso;

    const empresaId = '018f3a2b-8c6e-7000-8000-000000000001';
    const hectareaId = '01a20d79-0207-729e-9f80-f4164702bb85';

    const contextoAdmin: ContextoSolicitud = {
        solicitudId: 'sol-admin',
        actorId: 'usr-admin',
        empresaId,
        roles: ['ADMINISTRADOR'],
        permisos: ['LAB-UC-001'],
    };

    const contextoCapataz: ContextoSolicitud = {
        solicitudId: 'sol-capataz',
        actorId: 'usr-capataz',
        empresaId,
        roles: ['CAPATAZ'],
        permisos: [],
    };

    beforeEach(() => {
        repo = new RepositorioTiposLaborEnMemoria();
        unidades = new ProveedorUnidadesSimulado();
        empresas = new ResolvedorEmpresaSimulado();

        crearCasoUso = new CrearTipoLaborCasoUso(repo, unidades, empresas);
        modificarCasoUso = new ModificarTipoLaborCasoUso(repo, unidades, empresas);
        inactivarCasoUso = new InactivarTipoLaborCasoUso(repo, empresas);
        listarCasoUso = new ListarTiposLaborCasoUso(repo, empresas);
    });

    /**
     * @LAB-UC-001 @AC-01
     * Escenario: Crear un Tipo de Labor reutilizable
     *   Dado un Administrador de una Empresa
     *   Cuando crea el Tipo de Labor COSECHA que exige superficie
     *   Entonces queda ACTIVO y disponible para las Campañas de esa Empresa
     */
    it('@LAB-UC-001 @AC-01 Escenario: Crear un Tipo de Labor reutilizable', async () => {
        const resultado = await crearCasoUso.ejecutar(
            {
                codigo: 'COSECHA',
                nombre: 'Cosecha de Yerba Mate',
                descripcion: 'Cosecha tradicional de ramas maduras',
                contextosRequeridos: [TipoContextoRequerido.LOTE, TipoContextoRequerido.IMPLANTACION],
                magnitudes: [
                    {
                        tipoMagnitud: TipoMagnitud.SUPERFICIE,
                        unidadId: hectareaId,
                        requeridaParaConfirmar: true,
                        permiteAtribucionIndividual: false,
                    },
                ],
            },
            contextoAdmin,
        );

        expect(resultado.codigo).toBe('COSECHA');
        expect(resultado.nombre).toBe('Cosecha de Yerba Mate');
        expect(resultado.estado).toBe(EstadoTipoLabor.ACTIVO);
        expect(resultado.magnitudes).toHaveLength(1);
        expect(resultado.magnitudes[0].magnitud).toBe(TipoMagnitud.SUPERFICIE);
        expect(resultado.magnitudes[0].requeridaParaConfirmar).toBe(true);

        const listado = await listarCasoUso.ejecutar({}, contextoAdmin);
        expect(listado.elementos.some((e) => e.codigo === 'COSECHA' && e.estado === EstadoTipoLabor.ACTIVO)).toBe(true);
    });

    /**
     * @LAB-UC-001 @AC-02
     * Escenario: Inactivar sin perder historia
     *   Dado un Tipo de Labor utilizado en ejecuciones anteriores
     *   Cuando el Administrador lo inactiva
     *   Entonces no se usa en nuevas Órdenes y sus ejecuciones siguen consultables
     */
    it('@LAB-UC-001 @AC-02 Escenario: Inactivar sin perder historia', async () => {
        const creado = await crearCasoUso.ejecutar(
            {
                codigo: 'DESMALEZADO',
                nombre: 'Desmalezado',
                contextosRequeridos: [TipoContextoRequerido.CHACRA],
                magnitudes: [],
            },
            contextoAdmin,
        );

        const inactivado = await inactivarCasoUso.ejecutar(creado.id, contextoAdmin);
        expect(inactivado.estado).toBe(EstadoTipoLabor.INACTIVO);
        expect(inactivado.version).toBe(2);

        // Permanece en el repositorio para consulta histórica (LAB-BR-002, LAB-BR-003)
        const consultado = await repo.obtenerPorId(empresaId, creado.id);
        expect(consultado).not.toBeNull();
        expect(consultado?.estado).toBe(EstadoTipoLabor.INACTIVO);

        const listadoHistorico = await listarCasoUso.ejecutar({}, contextoAdmin);
        expect(listadoHistorico.elementos.some((e) => e.id === creado.id)).toBe(true);
    });

    /**
     * @LAB-UC-001 @AC-03
     * Escenario: Rechazar un código repetido
     *   Dado un Tipo de Labor con código PODA en la Empresa
     *   Cuando el Administrador intenta crear otro con el mismo código
     *   Entonces se rechaza con LAB_TIPO_LABOR_INVALIDO
     */
    it('@LAB-UC-001 @AC-03 Escenario: Rechazar un código repetido', async () => {
        await crearCasoUso.ejecutar(
            {
                codigo: 'PODA',
                nombre: 'Poda de Formación',
                contextosRequeridos: [],
                magnitudes: [],
            },
            contextoAdmin,
        );

        await expect(
            crearCasoUso.ejecutar(
                {
                    codigo: 'poda', // Case-insensitive dentro de la misma Empresa
                    nombre: 'Otra Poda Distinta',
                    contextosRequeridos: [],
                    magnitudes: [],
                },
                contextoAdmin,
            ),
        ).rejects.toThrow(ErrorTipoLaborInvalido);
    });

    /**
     * @LAB-UC-001 @AC-04
     * Escenario: Denegar la administración al Capataz
     *   Dado un Capataz autenticado
     *   Cuando intenta modificar un Tipo de Labor
     *   Entonces se rechaza con LAB_ACCESO_DENEGADO
     */
    it('@LAB-UC-001 @AC-04 Escenario: Denegar la administración al Capataz', async () => {
        const creado = await crearCasoUso.ejecutar(
            {
                codigo: 'RASTREADO',
                nombre: 'Rastreado de suelo',
                contextosRequeridos: [],
                magnitudes: [],
            },
            contextoAdmin,
        );

        await expect(
            modificarCasoUso.ejecutar(
                creado.id,
                {
                    nombre: 'Rastreado Pesado',
                    contextosRequeridos: [],
                    magnitudes: [],
                },
                contextoCapataz,
            ),
        ).rejects.toThrow(ErrorAccesoDenegado);
    });
});
