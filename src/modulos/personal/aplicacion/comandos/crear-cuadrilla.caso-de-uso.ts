import { ContextoSolicitud, EjecutorIdempotente, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { IdentificadorUuid, FechaHoraUtc, HuellaSolicitud } from '../../../../comun/dominio';
import { CodigoCuadrilla, NombreCuadrilla } from '../../dominio/objetos-valor';
import { Cuadrilla } from '../../dominio/agregados/cuadrilla';
import { RepositorioCuadrillas } from '../../dominio/repositorios/repositorio-cuadrillas';
import { ErrorAccesoDenegado, ErrorTenantInvalido } from '../../dominio/errores';
import { CuadrillaResumenLectura } from '../modelos-lectura/cuadrilla-lectura';

export interface CrearCuadrillaComando {
    nombre: string;
    claveIdempotencia?: string;
}

export class CrearCuadrillaCasoDeUso {
    constructor(
        private readonly repositorio: RepositorioCuadrillas,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly reloj: Reloj,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: CrearCuadrillaComando, contexto: ContextoSolicitud): Promise<CuadrillaResumenLectura> {
        if (!contexto?.permisos?.includes('PER-UC-004') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-004 para crear Cuadrillas.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/cuadrillas',
                cuerpo: { nombre: comando.nombre },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.crear-cuadrilla',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(comando: CrearCuadrillaComando, contexto: ContextoSolicitud): Promise<CuadrillaResumenLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const capatazEmpleadoId = contexto.empleadoId || contexto.actorId;
        const capatazUuid = new IdentificadorUuid(capatazEmpleadoId);

        // Asignación serializada D-02: obtener el ordinal más alto actual y generar el siguiente
        const ultimoOrdinal = await this.repositorio.obtenerUltimoOrdinal(empresaUuid);
        const siguienteOrdinal = ultimoOrdinal + 1;
        const codigoCuadrilla = CodigoCuadrilla.desdeOrdinal(siguienteOrdinal);

        const nombreVo = NombreCuadrilla.crear(comando.nombre);
        const ahoraVo = FechaHoraUtc.desdeDate(this.reloj.ahora());
        const cuadrillaId = new IdentificadorUuid(this.generadorIdentificadores.generar());

        const cuadrilla = Cuadrilla.crearNueva({
            id: cuadrillaId,
            empresaId: empresaUuid,
            codigo: codigoCuadrilla,
            nombre: nombreVo,
            creadorEmpleadoId: capatazUuid,
            ahora: ahoraVo,
        });

        await this.repositorio.guardar(cuadrilla);

        const respVigente = cuadrilla.responsableVigente();

        return {
            id: cuadrilla.id.valor,
            empresaId: cuadrilla.empresaId.valor,
            codigo: cuadrilla.codigo.valor,
            nombre: cuadrilla.nombre.valor,
            estado: cuadrilla.estado,
            creadorEmpleadoId: cuadrilla.creadorEmpleadoId.valor,
            capatazResponsableId: respVigente?.capatazEmpleadoId.valor ?? cuadrilla.creadorEmpleadoId.valor,
            liderActualId: cuadrilla.liderVigente()?.empleadoId.valor,
            cantidadIntegrantesActivos: cuadrilla.integrantesVigentes().length,
            version: cuadrilla.version,
            creadoEn: cuadrilla.creadoEn.valor,
            actualizadoEn: cuadrilla.actualizadoEn.valor,
        };
    }
}
