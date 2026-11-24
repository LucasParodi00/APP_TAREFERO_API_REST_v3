import { randomUUID } from 'crypto';
import type { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorAccesoDenegado } from '../../dominio/errores';
import { Campana } from '../../dominio/agregados/campana';
import { NombreCampana, PeriodoCampana } from '../../dominio/objetos-valor';
import type { RepositorioCampanas, RepositorioImplantaciones } from '../../dominio/repositorios';
import type { ServicioLotesTerritorio } from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';

export interface AlcanceInicialDto {
    loteId: string;
    implantacionId?: string | null;
}

export interface PrepararCampanaComando {
    nombre: string;
    fechaInicio: string;
    fechaFinTentativa: string;
    alcances?: AlcanceInicialDto[];
}

export interface CampanaPreparadaResultado {
    id: string;
    empresaId: string;
    nombre: string;
    fechaInicio: string;
    fechaFinTentativa: string;
    estado: string;
    alcances: Array<{
        id: string;
        loteId: string;
        implantacionId: string | null;
        origen: string;
    }>;
    version: number;
}

export class PrepararCampanaCasoDeUso {
    constructor(
        private readonly repoCampanas: RepositorioCampanas,
        private readonly repoImplantaciones: RepositorioImplantaciones,
        private readonly servicioLotes: ServicioLotesTerritorio,
        private readonly generadorId?: GeneradorIdentificadores,
    ) {}

    public async ejecutar(comando: PrepararCampanaComando, contexto: ContextoSolicitud): Promise<CampanaPreparadaResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-005')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-005 para preparar campañas.');
        }

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCampanaInvalida('El contexto de la solicitud no especifica empresaId.');
        }

        const nombreCampana = NombreCampana.crear(comando.nombre);
        const periodo = PeriodoCampana.crear(comando.fechaInicio, comando.fechaFinTentativa);

        // Validar unicidad de nombre en la empresa
        const existeNombre = await this.repoCampanas.existeNombreEnEmpresa(nombreCampana.valor, new IdentificadorUuid(empresaId));
        if (existeNombre) {
            throw new ErrorCampanaInvalida('Ya existe una campaña con el mismo nombre para la empresa.');
        }

        const campanaId = this.generadorId
            ? new IdentificadorUuid(this.generadorId.generar())
            : new IdentificadorUuid(randomUUID());

        const campana = Campana.crear({
            id: campanaId,
            empresaId: new IdentificadorUuid(empresaId),
            nombre: nombreCampana,
            periodo,
        });

        if (comando.alcances && comando.alcances.length > 0) {
            for (const alcanceDto of comando.alcances) {
                // Validar existencia y lote activo
                const lote = await this.servicioLotes.obtenerLote(alcanceDto.loteId, empresaId);
                if (!lote || !lote.activo) {
                    throw new ErrorCampanaInvalida(`El lote ${alcanceDto.loteId} no existe o no está activo para la empresa.`);
                }

                // Si viene implantación, validar que exista, sea de la empresa y del lote
                if (alcanceDto.implantacionId) {
                    const imp = await this.repoImplantaciones.buscarPorIdYEmpresa(
                        new IdentificadorUuid(alcanceDto.implantacionId),
                        new IdentificadorUuid(empresaId),
                    );
                    if (!imp || !imp.estaActiva() || imp.loteId.valor !== alcanceDto.loteId) {
                        throw new ErrorCampanaInvalida(
                            `La implantación ${alcanceDto.implantacionId} no es válida o no está activa en el lote especificado.`,
                        );
                    }
                }

                const alcanceId = this.generadorId
                    ? new IdentificadorUuid(this.generadorId.generar())
                    : new IdentificadorUuid(randomUUID());

                campana.agregarAlcanceInicial({
                    id: alcanceId,
                    loteId: new IdentificadorUuid(alcanceDto.loteId),
                    implantacionId: alcanceDto.implantacionId ? new IdentificadorUuid(alcanceDto.implantacionId) : null,
                });
            }
        }

        await this.repoCampanas.guardar(campana);

        return {
            id: campana.id.valor,
            empresaId: campana.empresaId.valor,
            nombre: campana.nombre.valor,
            fechaInicio: campana.periodo.fechaInicio,
            fechaFinTentativa: campana.periodo.fechaFinTentativa,
            estado: campana.estado,
            alcances: campana.alcances.map((a) => ({
                id: a.id.valor,
                loteId: a.loteId.valor,
                implantacionId: a.implantacionId?.valor ?? null,
                origen: a.origen,
            })),
            version: campana.version,
        };
    }
}
