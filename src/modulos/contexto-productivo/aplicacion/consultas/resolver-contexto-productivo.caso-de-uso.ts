import { CriteriosPaginacion } from '../../../../comun/aplicacion';
import { EstadoVersionPerfil } from '../../dominio/enumeraciones';
import { ErrorCicloNoEncontrado, ErrorImplantacionNoEncontrada } from '../../dominio/errores';
import type {
    ConsultaImplantaciones,
    ConsultaCampanas,
    ConsultaCiclosProductivos,
    ResolvedorContextoProductivoPublico,
    ParametrosResolucionContexto,
    ContextoProductivoPublico,
    CampoPerfilPublico,
    EstadoFenologicoPublico,
    ImplantacionLectura,
    CampanaLectura,
    CicloProductivoLectura,
} from '../../aplicacion/puertos';
import type { ConsultaCultivos } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import type { ConsultaEstadosFenologicos } from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import type { ConsultaPerfiles } from '../../aplicacion/consultas/consulta-perfiles.puerto';

interface ValidacionesOpciones {
    opciones?: unknown;
    opcionesPermitidas?: unknown;
}

function esObjetoNoNulo(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null;
}

function extraerOpcionesPerfil(validaciones: unknown): string[] | undefined {
    if (!esObjetoNoNulo(validaciones)) {
        return undefined;
    }
    const val = validaciones as ValidacionesOpciones;
    const lista = val.opciones ?? val.opcionesPermitidas;
    if (Array.isArray(lista) && lista.every((item): item is string => typeof item === 'string')) {
        return lista;
    }
    return undefined;
}

export class ResolverContextoProductivoCasoDeUso implements ResolvedorContextoProductivoPublico {
    constructor(
        private readonly consultaImplantaciones: ConsultaImplantaciones,
        private readonly consultaCampanas: ConsultaCampanas,
        private readonly consultaCiclos: ConsultaCiclosProductivos,
        private readonly consultaCultivos: ConsultaCultivos,
        private readonly consultaEstados: ConsultaEstadosFenologicos,
        private readonly consultaPerfiles?: ConsultaPerfiles,
    ) {}

    public async resolverContexto(params: ParametrosResolucionContexto): Promise<ContextoProductivoPublico> {
        const { empresaId } = params;

        let implantacion: ImplantacionLectura | null = null;
        let ciclo: CicloProductivoLectura | null = null;
        let campana: CampanaLectura | null = null;

        // 1. Si viene cicloId
        if (params.cicloId) {
            ciclo = await this.consultaCiclos.obtenerPorId(params.cicloId);
            if (!ciclo) {
                throw new ErrorCicloNoEncontrado('El ciclo productivo especificado no fue encontrado.');
            }

            campana = await this.consultaCampanas.obtenerPorId(ciclo.campanaId, empresaId);
            if (!campana) {
                throw new ErrorCicloNoEncontrado(
                    'La campaña del ciclo productivo no fue encontrada o no pertenece a la empresa.',
                );
            }

            implantacion = await this.consultaImplantaciones.obtenerPorId(ciclo.implantacionId, empresaId);
            if (!implantacion) {
                throw new ErrorImplantacionNoEncontrada('La implantación del ciclo no fue encontrada.');
            }
        } else if (params.implantacionId) {
            // 2. Si viene implantacionId
            implantacion = await this.consultaImplantaciones.obtenerPorId(params.implantacionId, empresaId);
            if (!implantacion) {
                throw new ErrorImplantacionNoEncontrada('La implantación especificada no fue encontrada.');
            }

            ciclo = await this.consultaCiclos.obtenerCicloActivoDeImplantacion(implantacion.id);
            if (ciclo) {
                campana = await this.consultaCampanas.obtenerPorId(ciclo.campanaId, empresaId);
            }
        } else if (params.loteId) {
            // 3. Si viene loteId
            const activas = await this.consultaImplantaciones.listar({
                empresaId,
                loteId: params.loteId,
                estado: 'ACTIVA',
            });

            if (activas.length === 0) {
                throw new ErrorImplantacionNoEncontrada('No se encontraron implantaciones activas en el lote indicado.');
            }

            implantacion = activas[0];
            ciclo = await this.consultaCiclos.obtenerCicloActivoDeImplantacion(implantacion.id);
            if (ciclo) {
                campana = await this.consultaCampanas.obtenerPorId(ciclo.campanaId, empresaId);
            }
        } else {
            throw new ErrorImplantacionNoEncontrada(
                'Debe especificar al menos loteId, implantacionId o cicloId para resolver el contexto productivo.',
            );
        }

        const cultivo = await this.consultaCultivos.consultarPorId(implantacion.cultivoId);
        const cultivoNombre = cultivo?.nombre ?? implantacion.cultivoNombre ?? 'Cultivo';

        // Obtener estados fenológicos activos del cultivo
        const estadosListados = await this.consultaEstados.listarPorCultivo({
            empresaId,
            cultivoId: implantacion.cultivoId,
        });

        const estadosFenologicos: EstadoFenologicoPublico[] = estadosListados.map((e) => ({
            id: e.id,
            codigo: e.codigo,
            nombre: e.nombre,
            orden: e.orden,
        }));

        // Obtener campos de perfil configurados si el destinoPerfil fue solicitado
        const camposPerfil: CampoPerfilPublico[] = [];
        if (params.destinoPerfil && this.consultaPerfiles) {
            // Buscar perfil publicado del cultivo para la empresa
            const paginado = await this.consultaPerfiles.listar(CriteriosPaginacion.crear({ limite: 1, desplazamiento: 0 }), {
                cultivoId: implantacion.cultivoId,
                empresaId,
            });
            if (paginado.datos.length > 0) {
                const perfilDetalle = await this.consultaPerfiles.consultarPorId(paginado.datos[0].id);
                if (perfilDetalle && perfilDetalle.versiones) {
                    const versionPublicada = perfilDetalle.versiones.find((v) => v.estado === EstadoVersionPerfil.PUBLICADA);
                    if (versionPublicada) {
                        const camposCoincidentes = versionPublicada.campos.filter((c) => c.destino === params.destinoPerfil);
                        for (const c of camposCoincidentes) {
                            camposPerfil.push({
                                codigo: c.codigo,
                                nombre: c.nombre,
                                tipo: c.tipo,
                                requerido: c.obligatorio,
                                opciones: extraerOpcionesPerfil(c.validaciones),
                            });
                        }
                    }
                }
            }
        }

        return {
            loteId: implantacion.loteId,
            cultivoId: implantacion.cultivoId,
            cultivoNombre,
            variedadId: implantacion.variedadId,
            variedadNombre: implantacion.variedadNombre ?? null,
            implantacionId: implantacion.id,
            implantacionSector: implantacion.sector,
            superficieImplantacionHectareas: implantacion.superficieHectareas,
            campanaId: campana?.id ?? null,
            campanaNombre: campana?.nombre ?? null,
            cicloId: ciclo?.id ?? null,
            cicloFechaInicio: ciclo?.fechaInicio ?? null,
            camposPerfil,
            estadosFenologicos,
        };
    }
}
