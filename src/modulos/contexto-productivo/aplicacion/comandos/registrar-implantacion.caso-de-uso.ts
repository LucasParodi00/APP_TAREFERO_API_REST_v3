import { randomUUID } from 'crypto';
import { Inject, Injectable, Optional } from '@nestjs/common';
import {
    CasoDeUsoComando,
    ContextoSolicitud,
    GeneradorIdentificadores,
    TOKEN_GENERADOR_IDENTIFICADORES,
} from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import {
    ErrorCultivoNoHabilitado,
    ErrorVariedadNoHabilitada,
    ErrorSuperficieExcedida,
    ErrorSectorDuplicado,
    ErrorImplantacionInvalida,
} from '../../dominio/errores';
import { Implantacion } from '../../dominio/agregados/implantacion';
import { SuperficieHectareas, SectorLote, FechaImplantacion } from '../../dominio/objetos-valor';
import {
    RepositorioImplantaciones,
    REPOSITORIO_IMPLANTACIONES,
    RepositorioHabilitacionesCultivo,
    REPOSITORIO_HABILITACIONES_CULTIVO,
    RepositorioHabilitacionesVariedad,
    REPOSITORIO_HABILITACIONES_VARIEDAD,
} from '../../dominio/repositorios';
import {
    ServicioLotesTerritorio,
    TOKEN_SERVICIO_LOTES_TERRITORIO,
} from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';

export interface RegistrarImplantacionComando {
    loteId: string;
    cultivoId: string;
    variedadId?: string | null;
    superficieHectareas: number;
    sector?: string | null;
    fechaImplantacion: string;
}

export interface ImplantacionRegistradaResultado {
    id: string;
    empresaId: string;
    loteId: string;
    cultivoId: string;
    variedadId: string | null;
    superficieHectareas: number;
    sector: string | null;
    fechaImplantacion: string;
    estado: string;
    version: number;
}

@Injectable()
export class RegistrarImplantacionCasoDeUso implements CasoDeUsoComando<
    RegistrarImplantacionComando,
    ImplantacionRegistradaResultado
> {
    constructor(
        @Inject(REPOSITORIO_IMPLANTACIONES)
        private readonly repoImplantaciones: RepositorioImplantaciones,
        @Inject(REPOSITORIO_HABILITACIONES_CULTIVO)
        private readonly repoHabCultivos: RepositorioHabilitacionesCultivo,
        @Inject(REPOSITORIO_HABILITACIONES_VARIEDAD)
        private readonly repoHabVariedades: RepositorioHabilitacionesVariedad,
        @Inject(TOKEN_SERVICIO_LOTES_TERRITORIO)
        private readonly servicioLotes: ServicioLotesTerritorio,
        @Optional()
        @Inject(TOKEN_GENERADOR_IDENTIFICADORES)
        private readonly generadorId?: GeneradorIdentificadores,
    ) {}

    public async ejecutar(
        comando: RegistrarImplantacionComando,
        contexto: ContextoSolicitud,
    ): Promise<ImplantacionRegistradaResultado> {
        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorImplantacionInvalida('El contexto de la solicitud no especifica empresaId.');
        }

        const superficie = SuperficieHectareas.crear(comando.superficieHectareas);
        const sector = comando.sector ? SectorLote.crear(comando.sector) : null;
        const fechaImp = FechaImplantacion.crear(comando.fechaImplantacion);

        // 1. Validar existencia y estado del lote en territorio (TER-DEP-003)
        const lote = await this.servicioLotes.obtenerLote(comando.loteId, empresaId);
        if (!lote || !lote.activo) {
            throw new ErrorImplantacionInvalida('El lote especificado no existe o no se encuentra activo para la empresa.');
        }

        // 2. Validar superficie del lote y no superación de remanente (CUL-BR-008)
        if (lote.superficieOficialHectareas !== null) {
            if (superficie.valor > lote.superficieOficialHectareas) {
                throw new ErrorSuperficieExcedida('La superficie de la implantación supera la superficie total del lote.');
            }

            const implantacionesActivas = await this.repoImplantaciones.listarActivasPorLote(
                new IdentificadorUuid(comando.loteId),
                new IdentificadorUuid(empresaId),
            );

            const sumaOcupada = implantacionesActivas.reduce((total, imp) => total + imp.superficieHectareas.valor, 0);

            if (sumaOcupada + superficie.valor > lote.superficieOficialHectareas) {
                throw new ErrorSuperficieExcedida('La superficie solicitada supera la superficie disponible en el lote.');
            }
        }

        // 3. Validar habilitación del cultivo para la empresa (CUL-BR-003, CUL-BR-024)
        const habCultivo = await this.repoHabCultivos.buscarPorCultivoYEmpresa(
            new IdentificadorUuid(comando.cultivoId),
            new IdentificadorUuid(empresaId),
        );
        if (!habCultivo || !habCultivo.estaHabilitada()) {
            throw new ErrorCultivoNoHabilitado('El cultivo especificado no se encuentra habilitado para la empresa.');
        }

        // 4. Validar habilitación de variedad si fue provista (CUL-BR-024)
        if (comando.variedadId) {
            const habVariedad = await this.repoHabVariedades.buscarPorVariedadYEmpresa(
                new IdentificadorUuid(comando.variedadId),
                new IdentificadorUuid(empresaId),
            );
            if (!habVariedad || !habVariedad.estaHabilitada()) {
                throw new ErrorVariedadNoHabilitada('La variedad especificada no se encuentra habilitada para la empresa.');
            }
        }

        // 5. Validar unicidad de sector activo en el lote si tiene sector (CUL-BR-009)
        if (sector) {
            const existenteSector = await this.repoImplantaciones.buscarActivaPorSector(
                new IdentificadorUuid(comando.loteId),
                sector.normalizado,
                new IdentificadorUuid(empresaId),
            );
            if (existenteSector) {
                throw new ErrorSectorDuplicado('Ya existe una implantación activa en el sector especificado para este lote.');
            }
        }

        // 6. Crear y persistir implantación
        const idNuevo = this.generadorId
            ? new IdentificadorUuid(this.generadorId.generar())
            : new IdentificadorUuid(randomUUID());

        const implantacion = Implantacion.registrar({
            id: idNuevo,
            empresaId: new IdentificadorUuid(empresaId),
            loteId: new IdentificadorUuid(comando.loteId),
            cultivoId: new IdentificadorUuid(comando.cultivoId),
            variedadId: comando.variedadId ? new IdentificadorUuid(comando.variedadId) : null,
            superficieHectareas: superficie,
            sector,
            fechaImplantacion: fechaImp,
        });

        await this.repoImplantaciones.guardar(implantacion);

        return {
            id: implantacion.id.valor,
            empresaId: implantacion.empresaId.valor,
            loteId: implantacion.loteId.valor,
            cultivoId: implantacion.cultivoId.valor,
            variedadId: implantacion.variedadId?.valor ?? null,
            superficieHectareas: implantacion.superficieHectareas.valor,
            sector: implantacion.sector?.valor ?? null,
            fechaImplantacion: implantacion.fechaImplantacion.valor,
            estado: implantacion.estado,
            version: implantacion.version,
        };
    }
}
