import { ContextoSolicitud, EjecutorIdempotente, Reloj } from '../../../../comun/aplicacion';
import { FechaHoraUtc, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { ResultadoAsistencia } from '../../dominio/enumeraciones';
import { IntervaloAsistencia } from '../../dominio/entidades/intervalo-asistencia';
import { IntervaloHorario } from '../../dominio/objetos-valor/intervalo-horario.vo';
import { MotivoCorreccionAsistencia } from '../../dominio/objetos-valor/motivo-correccion-asistencia.vo';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { ErrorAsistenciaNoEncontrada, ErrorTenantInvalido } from '../../dominio/errores';
import { AsistenciaLectura } from '../modelos-lectura';
import { AsistenciaMapeador } from '../mapeadores/asistencia.mapeador';

export interface CorregirAsistenciaComando {
    asistenciaId: string;
    nuevoResultado: ResultadoAsistencia;
    nuevosIntervalos: Array<{ ingreso: string; egreso: string }>;
    motivo: string;
    claveIdempotencia?: string;
}

export class CorregirAsistenciaCasoDeUso {
    constructor(
        private readonly repositorioAsistencias: RepositorioAsistencias,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly reloj: Reloj,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: CorregirAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'PUT',
                ruta: `/asistencias/${comando.asistenciaId}/corregir`,
                cuerpo: {
                    nuevoResultado: comando.nuevoResultado,
                    nuevosIntervalos: comando.nuevosIntervalos,
                    motivo: comando.motivo,
                },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.corregir-asistencia',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(comando: CorregirAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const asistenciaUuid = new IdentificadorUuid(comando.asistenciaId);

        const asistencia = await this.repositorioAsistencias.buscarPorId(empresaUuid, asistenciaUuid);
        if (!asistencia) {
            throw new ErrorAsistenciaNoEncontrada(comando.asistenciaId);
        }

        const motivoVo = MotivoCorreccionAsistencia.crear(comando.motivo);

        const nuevosIntervalosVo = (comando.nuevosIntervalos ?? []).map((i) =>
            IntervaloAsistencia.crear(IntervaloHorario.crear(i.ingreso, i.egreso)),
        );

        const configRem = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, asistencia.empleadoId);

        const ahoraUtc = new FechaHoraUtc(this.reloj.ahora().toISOString());

        asistencia.corregir({
            nuevoResultado: comando.nuevoResultado,
            nuevosIntervalos: nuevosIntervalosVo,
            motivo: motivoVo,
            modificadoPorCuentaId: contexto.actorId,
            fechaHoraUtc: ahoraUtc,
            modalidadRemuneracion: configRem?.modalidad,
        });

        await this.repositorioAsistencias.guardar(asistencia);

        return AsistenciaMapeador.aLectura(asistencia);
    }
}
