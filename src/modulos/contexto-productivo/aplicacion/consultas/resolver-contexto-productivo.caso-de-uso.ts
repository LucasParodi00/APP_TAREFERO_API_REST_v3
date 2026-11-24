import { Inject, Injectable, Optional } from '@nestjs/common';
import { ErrorCicloNoEncontrado, ErrorImplantacionNoEncontrada } from '../../dominio/errores';
import {
    ConsultaImplantaciones,
    CONSULTA_IMPLANTACIONES,
    ConsultaCampanas,
    CONSULTA_CAMPANAS,
    ConsultaCiclosProductivos,
    CONSULTA_CICLOS_PRODUCTIVOS,
    ResolvedorContextoProductivoPublico,
    ParametrosResolucionContexto,
    ContextoProductivoPublico,
    CampoPerfilPublico,
    EstadoFenologicoPublico,
    ImplantacionLectura,
    CampanaLectura,
    CicloProductivoLectura,
} from '../../aplicacion/puertos';
import { ConsultaCultivos, TOKEN_CONSULTA_CULTIVOS } from '../../aplicacion/consultas/consulta-cultivos.puerto';
import {
    ConsultaEstadosFenologicos,
    TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
} from '../../aplicacion/consultas/consulta-estados-fenologicos.puerto';
import { ConsultaPerfiles, TOKEN_CONSULTA_PERFILES } from '../../aplicacion/consultas/consulta-perfiles.puerto';

@Injectable()
export class ResolverContextoProductivoCasoDeUso implements ResolvedorContextoProductivoPublico {
    constructor(
        @Inject(CONSULTA_IMPLANTACIONES)
        private readonly consultaImplantaciones: ConsultaImplantaciones,
        @Inject(CONSULTA_CAMPANAS)
        private readonly consultaCampanas: ConsultaCampanas,
        @Inject(CONSULTA_CICLOS_PRODUCTIVOS)
        private readonly consultaCiclos: ConsultaCiclosProductivos,
        @Inject(TOKEN_CONSULTA_CULTIVOS)
        private readonly consultaCultivos: ConsultaCultivos,
        @Inject(TOKEN_CONSULTA_ESTADOS_FENOLOGICOS)
        private readonly consultaEstados: ConsultaEstadosFenologicos,
        @Optional()
        @Inject(TOKEN_CONSULTA_PERFILES)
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
            const paginado = await this.consultaPerfiles.listar(
                { pagina: 1, limite: 1 },
                { cultivoId: implantacion.cultivoId, empresaId },
            );
            if (paginado.datos.length > 0) {
                const perfilDetalle = await this.consultaPerfiles.consultarPorId(paginado.datos[0].id);
                if (perfilDetalle && perfilDetalle.versionPublicada) {
                    const camposCoincidentes = perfilDetalle.versionPublicada.campos.filter(
                        (c: any) => c.destino === params.destinoPerfil,
                    );
                    for (const c of camposCoincidentes) {
                        camposPerfil.push({
                            codigo: c.codigo,
                            nombre: c.nombre,
                            tipo: c.tipo,
                            requerido: c.requerido,
                            opciones: c.opciones,
                        });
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
