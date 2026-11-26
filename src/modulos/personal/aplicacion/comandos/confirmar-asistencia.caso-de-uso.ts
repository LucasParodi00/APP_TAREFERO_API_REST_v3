import { ContextoSolicitud, EjecutorIdempotente, Reloj } from '../../../../comun/aplicacion';
import { FechaHoraUtc, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ErrorAsistenciaNoEncontrada, ErrorTenantInvalido } from '../../dominio/errores';
import { AsistenciaLectura } from '../modelos-lectura';
import { AsistenciaMapeador } from '../mapeadores/asistencia.mapeador';

export interface ConfirmarAsistenciaComando {
    asistenciaId: string;
    claveIdempotencia?: string;
}

export class ConfirmarAsistenciaCasoDeUso {
    constructor(
        private readonly repositorioAsistencias: RepositorioAsistencias,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly reloj: Reloj,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: ConfirmarAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'PATCH',
                ruta: `/asistencias/${comando.asistenciaId}/confirmar`,
                cuerpo: {},
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.confirmar-asistencia',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(comando: ConfirmarAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const asistenciaUuid = new IdentificadorUuid(comando.asistenciaId);

        const asistencia = await this.repositorioAsistencias.buscarPorId(empresaUuid, asistenciaUuid);
        if (!asistencia) {
            throw new ErrorAsistenciaNoEncontrada(comando.asistenciaId);
        }

        const configRem = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, asistencia.empleadoId);

        const ahoraUtc = new FechaHoraUtc(this.reloj.ahora().toISOString());
        asistencia.confirmar(contexto.actorId, ahoraUtc, configRem?.modalidad);

        await this.repositorioAsistencias.guardar(asistencia);

        return AsistenciaMapeador.aLectura(asistencia);
    }
}
