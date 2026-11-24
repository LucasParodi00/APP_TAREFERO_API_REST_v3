import { randomUUID } from 'crypto';
import type { ContextoSolicitud, GeneradorIdentificadores } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { ErrorCampanaInvalida, ErrorCampanaNoEncontrada, ErrorAccesoDenegado } from '../../dominio/errores';
import type {
    RepositorioCampanas,
    RepositorioImplantaciones,
    RepositorioCiclosProductivos,
} from '../../dominio/repositorios';
import type { ServicioLotesTerritorio } from '../../aplicacion/puertos/servicio-lotes-territorio.puerto';

export interface AmpliarAlcanceCampanaComando {
    campanaId: string;
    loteId: string;
    implantacionId?: string | null;
    fechaAmpliacion?: string;
}

export interface AlcanceAmpliadoResultado {
    campanaId: string;
    alcanceId: string;
    alcancesTotales: number;
    nuevoCicloMaterializado: boolean;
    version: number;
}

export class AmpliarAlcanceCampanaCasoDeUso {
    constructor(
        private readonly repoCampanas: RepositorioCampanas,
        private readonly repoImplantaciones: RepositorioImplantaciones,
        private readonly repoCiclos: RepositorioCiclosProductivos,
        private readonly servicioLotes: ServicioLotesTerritorio,
        private readonly generadorId?: GeneradorIdentificadores,
    ) {}

    public async ejecutar(comando: AmpliarAlcanceCampanaComando, contexto: ContextoSolicitud): Promise<AlcanceAmpliadoResultado> {
        if (!contexto?.permisos?.includes('CUL-UC-007')) {
            throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-007 para ampliar campañas.');
        }

        const empresaId = contexto.empresaId;
        if (!empresaId) {
            throw new ErrorCampanaInvalida('El contexto de la solicitud no especifica empresaId.');
        }

        const campana = await this.repoCampanas.buscarPorIdYEmpresa(
            new IdentificadorUuid(comando.campanaId),
            new IdentificadorUuid(empresaId),
        );
        if (!campana) {
            throw new ErrorCampanaNoEncontrada('La campaña especificada no fue encontrada.');
        }

        // Validar lote activo
        const lote = await this.servicioLotes.obtenerLote(comando.loteId, empresaId);
        if (!lote || !lote.activo) {
            throw new ErrorCampanaInvalida('El lote especificado no existe o no está activo para la empresa.');
        }

        // Si tiene implantación, validar pertenencia y unicidad de ciclo activo
        if (comando.implantacionId) {
            const imp = await this.repoImplantaciones.buscarPorIdYEmpresa(
                new IdentificadorUuid(comando.implantacionId),
                new IdentificadorUuid(empresaId),
            );
            if (!imp || !imp.estaActiva() || imp.loteId.valor !== comando.loteId) {
                throw new ErrorCampanaInvalida('La implantación no existe, no está activa o no pertenece al lote indicado.');
            }

            const cicloActivo = await this.repoCiclos.buscarActivoPorImplantacion(imp.id);
            if (cicloActivo) {
                throw new ErrorCampanaInvalida('La implantación ya posee un ciclo productivo activo.');
            }
        }

        const alcanceId = this.generadorId
            ? new IdentificadorUuid(this.generadorId.generar())
            : new IdentificadorUuid(randomUUID());

        const ciclosAntes = campana.ciclos.length;

        campana.ampliarAlcance({
            id: alcanceId,
            loteId: new IdentificadorUuid(comando.loteId),
            implantacionId: comando.implantacionId ? new IdentificadorUuid(comando.implantacionId) : null,
            fechaAmpliacion: comando.fechaAmpliacion,
        });

        // Si se agregó un nuevo ciclo, guardarlo en el repositorio
        const nuevoCiclo = campana.ciclos.length > ciclosAntes;
        if (nuevoCiclo) {
            const ultimoCiclo = campana.ciclos[campana.ciclos.length - 1];
            await this.repoCiclos.guardar(ultimoCiclo);
        }

        await this.repoCampanas.guardar(campana);

        return {
            campanaId: campana.id.valor,
            alcanceId: alcanceId.valor,
            alcancesTotales: campana.alcances.length,
            nuevoCicloMaterializado: nuevoCiclo,
            version: campana.version,
        };
    }
}
