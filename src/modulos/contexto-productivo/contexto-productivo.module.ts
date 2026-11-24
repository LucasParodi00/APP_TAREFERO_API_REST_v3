import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UNIDAD_TRANSACCIONAL, EJECUTOR_IDEMPOTENTE } from '../../comun/aplicacion';
import type { UnidadTransaccional, EjecutorIdempotente } from '../../comun/aplicacion';
import { GeneradorUuidV7 } from '../../comun/infraestructura';
import {
    RESOLVEDOR_EMPRESA_PUBLICO,
    ResolvedorEmpresaPublico,
} from '../empresas/aplicacion/puertos/resolvedor-empresa-publico.puerto';
import { TOKEN_RESOLVEDOR_LOTE_PUBLICO, ResolvedorLotePublico } from '../territorio/aplicacion/puertos';

// Controladores
import {
    ControladorCultivos,
    ControladorVariedades,
    ControladorHabilitaciones,
    ControladorPerfiles,
    ControladorEstadosFenologicos,
} from './presentacion/controladores';

// Comandos
import {
    CrearCultivoCasoDeUso,
    ModificarCultivoCasoDeUso,
    InactivarCultivoCasoDeUso,
    CrearVariedadCasoDeUso,
    ModificarVariedadCasoDeUso,
    InactivarVariedadCasoDeUso,
    HabilitarCultivoEmpresaCasoDeUso,
    InhabilitarCultivoEmpresaCasoDeUso,
    HabilitarVariedadEmpresaCasoDeUso,
    InhabilitarVariedadEmpresaCasoDeUso,
    CrearPerfilCultivoCasoDeUso,
    CrearVersionPerfilCasoDeUso,
    ModificarBorradorPerfilCasoDeUso,
    PublicarVersionPerfilCasoDeUso,
    InactivarVersionPerfilCasoDeUso,
    CrearEstadoFenologicoCasoDeUso,
    ModificarEstadoFenologicoCasoDeUso,
    ReordenarEstadosFenologicosCasoDeUso,
    InactivarEstadoFenologicoCasoDeUso,
} from './aplicacion/comandos';

// Consultas
import {
    ListarHabilitacionesProductivasCasoDeUso,
    ConsultarPerfilCasoDeUso,
    ListarPerfilesCasoDeUso,
    ListarEstadosFenologicosCasoDeUso,
    TOKEN_CONSULTA_CULTIVOS,
    TOKEN_CONSULTA_VARIEDADES,
    TOKEN_CONSULTA_PERFILES,
    TOKEN_CONSULTA_HABILITACIONES,
    TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
    ConsultaCultivos,
    ConsultaVariedades,
    ConsultaPerfiles,
    ConsultaHabilitaciones,
    ConsultaEstadosFenologicos,
} from './aplicacion/consultas';

// Servicios / Coordinadores
import { CoordinadorEscriturasContextoProductivo } from './aplicacion/servicios/coordinador-escrituras-contexto-productivo';

// Puertos y Repositorios de Dominio
import {
    TOKEN_REPOSITORIO_CULTIVOS,
    TOKEN_REPOSITORIO_VARIEDADES,
    TOKEN_REPOSITORIO_PERFILES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
    TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
    TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
    RepositorioCultivos,
    RepositorioVariedades,
    RepositorioPerfilesCultivo,
    RepositorioHabilitacionesCultivo,
    RepositorioHabilitacionesVariedad,
    RepositorioEstadosFenologicos,
} from './dominio/repositorios';

import {
    TOKEN_VERIFICADOR_EMPRESA,
    TOKEN_VERIFICADOR_LOTE,
    TOKEN_RESOLVEDOR_UNIDAD,
    VerificadorEmpresa,
    VerificadorLote,
    ResolvedorUnidad,
} from './aplicacion/puertos';

// Adaptadores e Infraestructura
import { AdaptadorVerificadorEmpresa, AdaptadorVerificadorLote, AdaptadorResolvedorUnidad } from './infraestructura/adaptadores';

import {
    CultivoTypeOrmEntity,
    VariedadTypeOrmEntity,
    PerfilCultivoTypeOrmEntity,
    VersionPerfilCultivoTypeOrmEntity,
    CampoPerfilTypeOrmEntity,
    HabilitacionCultivoEmpresaTypeOrmEntity,
    HabilitacionVariedadEmpresaTypeOrmEntity,
    EstadoFenologicoTypeOrmEntity,
    RepositorioCultivosTypeOrm,
    ConsultaCultivosTypeOrm,
    RepositorioVariedadesTypeOrm,
    ConsultaVariedadesTypeOrm,
    RepositorioPerfilesCultivoTypeOrm,
    ConsultaPerfilesTypeOrm,
    RepositorioHabilitacionesCultivoTypeOrm,
    ConsultaHabilitacionesTypeOrm,
    RepositorioHabilitacionesVariedadTypeOrm,
    RepositorioEstadosFenologicosTypeOrm,
    ConsultaEstadosFenologicosTypeOrm,
} from './infraestructura/persistencia';

@Module({
    imports: [],
    controllers: [
        ControladorCultivos,
        ControladorVariedades,
        ControladorHabilitaciones,
        ControladorPerfiles,
        ControladorEstadosFenologicos,
    ],
    providers: [
        GeneradorUuidV7,

        // Repositorios TypeORM
        {
            provide: TOKEN_REPOSITORIO_CULTIVOS,
            useFactory: (dataSource: DataSource): RepositorioCultivos =>
                new RepositorioCultivosTypeOrm(dataSource.getRepository(CultivoTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_REPOSITORIO_VARIEDADES,
            useFactory: (dataSource: DataSource): RepositorioVariedades =>
                new RepositorioVariedadesTypeOrm(dataSource.getRepository(VariedadTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_REPOSITORIO_PERFILES_CULTIVO,
            useFactory: (dataSource: DataSource): RepositorioPerfilesCultivo =>
                new RepositorioPerfilesCultivoTypeOrm(
                    dataSource.getRepository(PerfilCultivoTypeOrmEntity),
                    dataSource.getRepository(VersionPerfilCultivoTypeOrmEntity),
                    dataSource.getRepository(CampoPerfilTypeOrmEntity),
                ),
            inject: [DataSource],
        },
        {
            provide: TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
            useFactory: (dataSource: DataSource): RepositorioHabilitacionesCultivo =>
                new RepositorioHabilitacionesCultivoTypeOrm(dataSource.getRepository(HabilitacionCultivoEmpresaTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
            useFactory: (dataSource: DataSource): RepositorioHabilitacionesVariedad =>
                new RepositorioHabilitacionesVariedadTypeOrm(dataSource.getRepository(HabilitacionVariedadEmpresaTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
            useFactory: (dataSource: DataSource): RepositorioEstadosFenologicos =>
                new RepositorioEstadosFenologicosTypeOrm(dataSource.getRepository(EstadoFenologicoTypeOrmEntity)),
            inject: [DataSource],
        },

        // Consultas TypeORM
        {
            provide: TOKEN_CONSULTA_CULTIVOS,
            useFactory: (dataSource: DataSource): ConsultaCultivos =>
                new ConsultaCultivosTypeOrm(dataSource.getRepository(CultivoTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_CONSULTA_VARIEDADES,
            useFactory: (dataSource: DataSource): ConsultaVariedades =>
                new ConsultaVariedadesTypeOrm(dataSource.getRepository(VariedadTypeOrmEntity)),
            inject: [DataSource],
        },
        {
            provide: TOKEN_CONSULTA_PERFILES,
            useFactory: (dataSource: DataSource): ConsultaPerfiles =>
                new ConsultaPerfilesTypeOrm(
                    dataSource.getRepository(PerfilCultivoTypeOrmEntity),
                    dataSource.getRepository(VersionPerfilCultivoTypeOrmEntity),
                ),
            inject: [DataSource],
        },
        {
            provide: TOKEN_CONSULTA_HABILITACIONES,
            useFactory: (dataSource: DataSource): ConsultaHabilitaciones =>
                new ConsultaHabilitacionesTypeOrm(
                    dataSource.getRepository(HabilitacionCultivoEmpresaTypeOrmEntity),
                    dataSource.getRepository(HabilitacionVariedadEmpresaTypeOrmEntity),
                ),
            inject: [DataSource],
        },
        {
            provide: TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
            useFactory: (dataSource: DataSource): ConsultaEstadosFenologicos =>
                new ConsultaEstadosFenologicosTypeOrm(dataSource.getRepository(EstadoFenologicoTypeOrmEntity)),
            inject: [DataSource],
        },

        // Adaptadores
        {
            provide: TOKEN_VERIFICADOR_EMPRESA,
            useFactory: (resolvedorEmpresa: ResolvedorEmpresaPublico): VerificadorEmpresa =>
                new AdaptadorVerificadorEmpresa(resolvedorEmpresa),
            inject: [RESOLVEDOR_EMPRESA_PUBLICO],
        },
        {
            provide: TOKEN_VERIFICADOR_LOTE,
            useFactory: (resolvedorLote: ResolvedorLotePublico): VerificadorLote => new AdaptadorVerificadorLote(resolvedorLote),
            inject: [TOKEN_RESOLVEDOR_LOTE_PUBLICO],
        },
        {
            provide: TOKEN_RESOLVEDOR_UNIDAD,
            useClass: AdaptadorResolvedorUnidad,
        },

        // Casos de Uso Comandos Cultivos & Variedades
        {
            provide: CrearCultivoCasoDeUso,
            useFactory: (repo: RepositorioCultivos, gen: GeneradorUuidV7): CrearCultivoCasoDeUso =>
                new CrearCultivoCasoDeUso(repo, gen),
            inject: [TOKEN_REPOSITORIO_CULTIVOS, GeneradorUuidV7],
        },
        {
            provide: ModificarCultivoCasoDeUso,
            useFactory: (repo: RepositorioCultivos): ModificarCultivoCasoDeUso => new ModificarCultivoCasoDeUso(repo),
            inject: [TOKEN_REPOSITORIO_CULTIVOS],
        },
        {
            provide: InactivarCultivoCasoDeUso,
            useFactory: (repo: RepositorioCultivos): InactivarCultivoCasoDeUso => new InactivarCultivoCasoDeUso(repo),
            inject: [TOKEN_REPOSITORIO_CULTIVOS],
        },
        {
            provide: CrearVariedadCasoDeUso,
            useFactory: (
                repoCult: RepositorioCultivos,
                repoVar: RepositorioVariedades,
                gen: GeneradorUuidV7,
            ): CrearVariedadCasoDeUso => new CrearVariedadCasoDeUso(repoCult, repoVar, gen),
            inject: [TOKEN_REPOSITORIO_CULTIVOS, TOKEN_REPOSITORIO_VARIEDADES, GeneradorUuidV7],
        },
        {
            provide: ModificarVariedadCasoDeUso,
            useFactory: (repoVar: RepositorioVariedades): ModificarVariedadCasoDeUso => new ModificarVariedadCasoDeUso(repoVar),
            inject: [TOKEN_REPOSITORIO_VARIEDADES],
        },
        {
            provide: InactivarVariedadCasoDeUso,
            useFactory: (repoVar: RepositorioVariedades): InactivarVariedadCasoDeUso => new InactivarVariedadCasoDeUso(repoVar),
            inject: [TOKEN_REPOSITORIO_VARIEDADES],
        },

        // Casos de Uso Habilitaciones
        {
            provide: HabilitarCultivoEmpresaCasoDeUso,
            useFactory: (
                repoCult: RepositorioCultivos,
                repoHab: RepositorioHabilitacionesCultivo,
                verifEmp: VerificadorEmpresa,
                gen: GeneradorUuidV7,
            ): HabilitarCultivoEmpresaCasoDeUso => new HabilitarCultivoEmpresaCasoDeUso(repoCult, repoHab, verifEmp, gen),
            inject: [
                TOKEN_REPOSITORIO_CULTIVOS,
                TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
                TOKEN_VERIFICADOR_EMPRESA,
                GeneradorUuidV7,
            ],
        },
        {
            provide: InhabilitarCultivoEmpresaCasoDeUso,
            useFactory: (
                repoHab: RepositorioHabilitacionesCultivo,
                verifEmp: VerificadorEmpresa,
                repoCult: RepositorioCultivos,
            ): InhabilitarCultivoEmpresaCasoDeUso => new InhabilitarCultivoEmpresaCasoDeUso(repoHab, verifEmp, repoCult),
            inject: [TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO, TOKEN_VERIFICADOR_EMPRESA, TOKEN_REPOSITORIO_CULTIVOS],
        },
        {
            provide: HabilitarVariedadEmpresaCasoDeUso,
            useFactory: (
                repoCult: RepositorioCultivos,
                repoVar: RepositorioVariedades,
                repoHabCult: RepositorioHabilitacionesCultivo,
                repoHabVar: RepositorioHabilitacionesVariedad,
                verifEmp: VerificadorEmpresa,
                gen: GeneradorUuidV7,
            ): HabilitarVariedadEmpresaCasoDeUso =>
                new HabilitarVariedadEmpresaCasoDeUso(repoCult, repoVar, repoHabCult, repoHabVar, verifEmp, gen),
            inject: [
                TOKEN_REPOSITORIO_CULTIVOS,
                TOKEN_REPOSITORIO_VARIEDADES,
                TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
                TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
                TOKEN_VERIFICADOR_EMPRESA,
                GeneradorUuidV7,
            ],
        },
        {
            provide: InhabilitarVariedadEmpresaCasoDeUso,
            useFactory: (
                repoHabVar: RepositorioHabilitacionesVariedad,
                verifEmp: VerificadorEmpresa,
                repoVar: RepositorioVariedades,
            ): InhabilitarVariedadEmpresaCasoDeUso => new InhabilitarVariedadEmpresaCasoDeUso(repoHabVar, verifEmp, repoVar),
            inject: [TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD, TOKEN_VERIFICADOR_EMPRESA, TOKEN_REPOSITORIO_VARIEDADES],
        },
        {
            provide: ListarHabilitacionesProductivasCasoDeUso,
            useFactory: (consHab: ConsultaHabilitaciones): ListarHabilitacionesProductivasCasoDeUso =>
                new ListarHabilitacionesProductivasCasoDeUso(consHab),
            inject: [TOKEN_CONSULTA_HABILITACIONES],
        },

        // Casos de Uso Perfiles
        {
            provide: CrearPerfilCultivoCasoDeUso,
            useFactory: (
                repoCult: RepositorioCultivos,
                repoHab: RepositorioHabilitacionesCultivo,
                repoPerfil: RepositorioPerfilesCultivo,
                verifEmp: VerificadorEmpresa,
                verifLote: VerificadorLote,
                gen: GeneradorUuidV7,
            ): CrearPerfilCultivoCasoDeUso =>
                new CrearPerfilCultivoCasoDeUso(repoCult, repoHab, repoPerfil, verifEmp, verifLote, gen),
            inject: [
                TOKEN_REPOSITORIO_CULTIVOS,
                TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
                TOKEN_REPOSITORIO_PERFILES_CULTIVO,
                TOKEN_VERIFICADOR_EMPRESA,
                TOKEN_VERIFICADOR_LOTE,
                GeneradorUuidV7,
            ],
        },
        {
            provide: CrearVersionPerfilCasoDeUso,
            useFactory: (repoPerfil: RepositorioPerfilesCultivo, gen: GeneradorUuidV7): CrearVersionPerfilCasoDeUso =>
                new CrearVersionPerfilCasoDeUso(repoPerfil, gen),
            inject: [TOKEN_REPOSITORIO_PERFILES_CULTIVO, GeneradorUuidV7],
        },
        {
            provide: ModificarBorradorPerfilCasoDeUso,
            useFactory: (
                repoPerfil: RepositorioPerfilesCultivo,
                resolUnidad: ResolvedorUnidad,
                gen: GeneradorUuidV7,
            ): ModificarBorradorPerfilCasoDeUso => new ModificarBorradorPerfilCasoDeUso(repoPerfil, resolUnidad, gen),
            inject: [TOKEN_REPOSITORIO_PERFILES_CULTIVO, TOKEN_RESOLVEDOR_UNIDAD, GeneradorUuidV7],
        },
        {
            provide: PublicarVersionPerfilCasoDeUso,
            useFactory: (repoPerfil: RepositorioPerfilesCultivo): PublicarVersionPerfilCasoDeUso =>
                new PublicarVersionPerfilCasoDeUso(repoPerfil),
            inject: [TOKEN_REPOSITORIO_PERFILES_CULTIVO],
        },
        {
            provide: InactivarVersionPerfilCasoDeUso,
            useFactory: (repoPerfil: RepositorioPerfilesCultivo): InactivarVersionPerfilCasoDeUso =>
                new InactivarVersionPerfilCasoDeUso(repoPerfil),
            inject: [TOKEN_REPOSITORIO_PERFILES_CULTIVO],
        },
        {
            provide: ConsultarPerfilCasoDeUso,
            useFactory: (consPerfil: ConsultaPerfiles): ConsultarPerfilCasoDeUso => new ConsultarPerfilCasoDeUso(consPerfil),
            inject: [TOKEN_CONSULTA_PERFILES],
        },
        {
            provide: ListarPerfilesCasoDeUso,
            useFactory: (consPerfil: ConsultaPerfiles): ListarPerfilesCasoDeUso => new ListarPerfilesCasoDeUso(consPerfil),
            inject: [TOKEN_CONSULTA_PERFILES],
        },

        // Casos de Uso Estados Fenológicos
        {
            provide: CrearEstadoFenologicoCasoDeUso,
            useFactory: (
                repoHabCult: RepositorioHabilitacionesCultivo,
                repoEst: RepositorioEstadosFenologicos,
                verifEmp: VerificadorEmpresa,
                gen: GeneradorUuidV7,
            ): CrearEstadoFenologicoCasoDeUso => new CrearEstadoFenologicoCasoDeUso(repoHabCult, repoEst, verifEmp, gen),
            inject: [
                TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
                TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
                TOKEN_VERIFICADOR_EMPRESA,
                GeneradorUuidV7,
            ],
        },
        {
            provide: ModificarEstadoFenologicoCasoDeUso,
            useFactory: (repoEst: RepositorioEstadosFenologicos): ModificarEstadoFenologicoCasoDeUso =>
                new ModificarEstadoFenologicoCasoDeUso(repoEst),
            inject: [TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS],
        },
        {
            provide: ReordenarEstadosFenologicosCasoDeUso,
            useFactory: (repoEst: RepositorioEstadosFenologicos): ReordenarEstadosFenologicosCasoDeUso =>
                new ReordenarEstadosFenologicosCasoDeUso(repoEst),
            inject: [TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS],
        },
        {
            provide: InactivarEstadoFenologicoCasoDeUso,
            useFactory: (repoEst: RepositorioEstadosFenologicos): InactivarEstadoFenologicoCasoDeUso =>
                new InactivarEstadoFenologicoCasoDeUso(repoEst),
            inject: [TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS],
        },
        {
            provide: ListarEstadosFenologicosCasoDeUso,
            useFactory: (consEst: ConsultaEstadosFenologicos): ListarEstadosFenologicosCasoDeUso =>
                new ListarEstadosFenologicosCasoDeUso(consEst),
            inject: [TOKEN_CONSULTA_ESTADOS_FENOLOGICOS],
        },

        // Coordinador de Escrituras
        {
            provide: CoordinadorEscriturasContextoProductivo,
            useFactory: (
                ejecutorIdempotente: EjecutorIdempotente,
                unidadTransaccional: UnidadTransaccional,
                casoUsoCrearCultivo: CrearCultivoCasoDeUso,
                casoUsoModificarCultivo: ModificarCultivoCasoDeUso,
                casoUsoInactivarCultivo: InactivarCultivoCasoDeUso,
                casoUsoCrearVariedad: CrearVariedadCasoDeUso,
                casoUsoModificarVariedad: ModificarVariedadCasoDeUso,
                casoUsoInactivarVariedad: InactivarVariedadCasoDeUso,
                casoUsoHabilitarCultivo: HabilitarCultivoEmpresaCasoDeUso,
                casoUsoInhabilitarCultivo: InhabilitarCultivoEmpresaCasoDeUso,
                casoUsoHabilitarVariedad: HabilitarVariedadEmpresaCasoDeUso,
                casoUsoInhabilitarVariedad: InhabilitarVariedadEmpresaCasoDeUso,
                casoUsoCrearPerfil: CrearPerfilCultivoCasoDeUso,
                casoUsoCrearVersion: CrearVersionPerfilCasoDeUso,
                casoUsoModificarBorrador: ModificarBorradorPerfilCasoDeUso,
                casoUsoPublicarVersion: PublicarVersionPerfilCasoDeUso,
                casoUsoInactivarVersion: InactivarVersionPerfilCasoDeUso,
                casoUsoCrearEstado: CrearEstadoFenologicoCasoDeUso,
                casoUsoModificarEstado: ModificarEstadoFenologicoCasoDeUso,
                casoUsoReordenarEstados: ReordenarEstadosFenologicosCasoDeUso,
                casoUsoInactivarEstado: InactivarEstadoFenologicoCasoDeUso,
            ): CoordinadorEscriturasContextoProductivo =>
                new CoordinadorEscriturasContextoProductivo({
                    ejecutorIdempotente,
                    unidadTransaccional,
                    casoUsoCrearCultivo,
                    casoUsoModificarCultivo,
                    casoUsoInactivarCultivo,
                    casoUsoCrearVariedad,
                    casoUsoModificarVariedad,
                    casoUsoInactivarVariedad,
                    casoUsoHabilitarCultivo,
                    casoUsoInhabilitarCultivo,
                    casoUsoHabilitarVariedad,
                    casoUsoInhabilitarVariedad,
                    casoUsoCrearPerfil,
                    casoUsoCrearVersion,
                    casoUsoModificarBorrador,
                    casoUsoPublicarVersion,
                    casoUsoInactivarVersion,
                    casoUsoCrearEstado,
                    casoUsoModificarEstado,
                    casoUsoReordenarEstados,
                    casoUsoInactivarEstado,
                }),
            inject: [
                EJECUTOR_IDEMPOTENTE,
                UNIDAD_TRANSACCIONAL,
                CrearCultivoCasoDeUso,
                ModificarCultivoCasoDeUso,
                InactivarCultivoCasoDeUso,
                CrearVariedadCasoDeUso,
                ModificarVariedadCasoDeUso,
                InactivarVariedadCasoDeUso,
                HabilitarCultivoEmpresaCasoDeUso,
                InhabilitarCultivoEmpresaCasoDeUso,
                HabilitarVariedadEmpresaCasoDeUso,
                InhabilitarVariedadEmpresaCasoDeUso,
                CrearPerfilCultivoCasoDeUso,
                CrearVersionPerfilCasoDeUso,
                ModificarBorradorPerfilCasoDeUso,
                PublicarVersionPerfilCasoDeUso,
                InactivarVersionPerfilCasoDeUso,
                CrearEstadoFenologicoCasoDeUso,
                ModificarEstadoFenologicoCasoDeUso,
                ReordenarEstadosFenologicosCasoDeUso,
                InactivarEstadoFenologicoCasoDeUso,
            ],
        },
    ],
    exports: [
        TOKEN_REPOSITORIO_CULTIVOS,
        TOKEN_REPOSITORIO_VARIEDADES,
        TOKEN_REPOSITORIO_PERFILES_CULTIVO,
        TOKEN_REPOSITORIO_HABILITACIONES_CULTIVO,
        TOKEN_REPOSITORIO_HABILITACIONES_VARIEDAD,
        TOKEN_REPOSITORIO_ESTADOS_FENOLOGICOS,
        TOKEN_CONSULTA_CULTIVOS,
        TOKEN_CONSULTA_VARIEDADES,
        TOKEN_CONSULTA_PERFILES,
        TOKEN_CONSULTA_HABILITACIONES,
        TOKEN_CONSULTA_ESTADOS_FENOLOGICOS,
        TOKEN_VERIFICADOR_EMPRESA,
        TOKEN_VERIFICADOR_LOTE,
        TOKEN_RESOLVEDOR_UNIDAD,
        CoordinadorEscriturasContextoProductivo,
    ],
})
export class ContextoProductivoModule {}
