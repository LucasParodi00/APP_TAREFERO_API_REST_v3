import { ContextoSolicitud, EjecutorIdempotente, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { FechaCivil, FechaHoraUtc, HuellaSolicitud, IdentificadorUuid } from '../../../../comun/dominio';
import { ResultadoAsistencia } from '../../dominio/enumeraciones';
import { Asistencia } from '../../dominio/agregados/asistencia';
import { IntervaloAsistencia } from '../../dominio/entidades/intervalo-asistencia';
import { IntervaloHorario } from '../../dominio/objetos-valor/intervalo-horario.vo';
import { RepositorioAsistencias } from '../../dominio/repositorios/repositorio-asistencias';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import {
    ErrorAsistenciaDuplicada,
    ErrorEmpleadoNoEncontrado,
    ErrorFechaAsistenciaFutura,
    ErrorTenantInvalido,
} from '../../dominio/errores';
import { AsistenciaLectura } from '../modelos-lectura';
import { AsistenciaMapeador } from '../mapeadores/asistencia.mapeador';

export interface RegistrarAsistenciaComando {
    empleadoId: string;
    fecha: string;
    resultado: ResultadoAsistencia;
    intervalos?: Array<{ ingreso: string; egreso: string }>;
    confirmar?: boolean;
    claveIdempotencia?: string;
}

export class RegistrarAsistenciaCasoDeUso {
    constructor(
        private readonly repositorioAsistencias: RepositorioAsistencias,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly repositorioEmpleados: RepositorioEmpleados,
        private readonly generadorIdentificadores: GeneradorIdentificadores,
        private readonly reloj: Reloj,
        private readonly ejecutorIdempotente?: EjecutorIdempotente,
    ) {}

    async ejecutar(comando: RegistrarAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (this.ejecutorIdempotente && comando.claveIdempotencia) {
            const huella = HuellaSolicitud.calcular({
                metodo: 'POST',
                ruta: '/asistencias',
                cuerpo: {
                    empleadoId: comando.empleadoId,
                    fecha: comando.fecha,
                    resultado: comando.resultado,
                    intervalos: comando.intervalos,
                    confirmar: comando.confirmar,
                },
            });

            const resultado = await this.ejecutorIdempotente.ejecutar({
                clave: comando.claveIdempotencia,
                huella,
                operacionEstable: 'personal.registrar-asistencia',
                actorId: contexto.actorId,
                empresaId: contexto.empresaId,
                operacion: () => this.ejecutarInterno(comando, contexto),
            });

            return resultado.datos;
        }

        return this.ejecutarInterno(comando, contexto);
    }

    private async ejecutarInterno(comando: RegistrarAsistenciaComando, contexto: ContextoSolicitud): Promise<AsistenciaLectura> {
        const empresaUuid = new IdentificadorUuid(contexto.empresaId!);
        const empleadoUuid = new IdentificadorUuid(comando.empleadoId);
        const fechaCivil = new FechaCivil(comando.fecha);

        // Validar que la fecha no sea futura respecto al día de hoy del reloj
        const fechaHoyStr = this.reloj.ahora().toISOString().split('T')[0];
        if (fechaCivil.valor > fechaHoyStr) {
            throw new ErrorFechaAsistenciaFutura();
        }

        // Verificar que el empleado existe
        const empleado = await this.repositorioEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(comando.empleadoId);
        }

        // PER-BR-015: Verificar unicidad diaria
        const duplicado = await this.repositorioAsistencias.buscarPorEmpleadoYFecha(empresaUuid, empleadoUuid, fechaCivil);
        if (duplicado) {
            throw new ErrorAsistenciaDuplicada(comando.empleadoId, comando.fecha);
        }

        const asistenciaId = new IdentificadorUuid(this.generadorIdentificadores.generar());
        const asistencia = Asistencia.crearBorrador({
            id: asistenciaId,
            empresaId: empresaUuid,
            empleadoId: empleadoUuid,
            fecha: fechaCivil,
            resultado: comando.resultado,
        });

        if (comando.intervalos && comando.intervalos.length > 0) {
            for (const item of comando.intervalos) {
                const vo = IntervaloHorario.crear(item.ingreso, item.egreso);
                asistencia.agregarIntervalo(IntervaloAsistencia.crear(vo));
            }
        }

        if (comando.confirmar) {
            const configRem = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, empleadoUuid);
            const ahoraUtc = new FechaHoraUtc(this.reloj.ahora().toISOString());
            asistencia.confirmar(contexto.actorId, ahoraUtc, configRem?.modalidad);
        }

        await this.repositorioAsistencias.guardar(asistencia);

        return AsistenciaMapeador.aLectura(asistencia);
    }
}
