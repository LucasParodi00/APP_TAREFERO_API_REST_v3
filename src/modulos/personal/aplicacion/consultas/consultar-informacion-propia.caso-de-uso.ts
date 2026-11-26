import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { IdentificadorUuid } from '../../../../comun/dominio';
import { RepositorioEmpleados } from '../../dominio/repositorios/repositorio-empleados';
import { RepositorioRemuneraciones } from '../../dominio/repositorios/repositorio-remuneraciones';
import { RepositorioDevengos } from '../../dominio/repositorios/repositorio-devengos';
import { ConsultaAsistenciasPuerto } from '../puertos/consulta-asistencias.puerto';
import { ErrorAccesoDenegado, ErrorEmpleadoNoEncontrado, ErrorTenantInvalido } from '../../dominio/errores';
import { AsistenciaLectura, ConfiguracionRemuneracionLectura, DevengoBrutoLectura } from '../modelos-lectura';

export interface InformacionPropiaLectura {
    empleado: {
        id: string;
        nombreCompleto: string;
        documento: string;
        estado: string;
    };
    remuneracion: ConfiguracionRemuneracionLectura | null;
    asistenciasRecientes: AsistenciaLectura[];
    devengos: DevengoBrutoLectura[];
}

export class ConsultarInformacionPropiaCasoDeUso {
    constructor(
        private readonly repositorioEmpleados: RepositorioEmpleados,
        private readonly consultaAsistencias: ConsultaAsistenciasPuerto,
        private readonly repositorioRemuneraciones: RepositorioRemuneraciones,
        private readonly repositorioDevengos: RepositorioDevengos,
    ) {}

    async ejecutar(contexto: ContextoSolicitud): Promise<InformacionPropiaLectura> {
        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        if (!contexto.empleadoId) {
            throw new ErrorAccesoDenegado('La cuenta no tiene un empleado vinculado.');
        }

        const empresaUuid = new IdentificadorUuid(contexto.empresaId);
        const empleadoUuid = new IdentificadorUuid(contexto.empleadoId);

        const empleado = await this.repositorioEmpleados.buscarPorId(empresaUuid, empleadoUuid);
        if (!empleado) {
            throw new ErrorEmpleadoNoEncontrado(contexto.empleadoId);
        }

        const asistencias = await this.consultaAsistencias.listar({
            empresaId: contexto.empresaId,
            empleadoId: contexto.empleadoId,
            limite: 30,
        });

        const configRem = await this.repositorioRemuneraciones.buscarConfiguracionPorEmpleado(empresaUuid, empleadoUuid);

        const devengosDominio = await this.repositorioDevengos.listarPorEmpleado(empresaUuid, empleadoUuid);

        const devengosLectura: DevengoBrutoLectura[] = devengosDominio.map((d) => ({
            id: d.id.valor,
            empresaId: d.empresaId.valor,
            empleadoId: d.empleadoId.valor,
            periodo: d.periodo,
            fechaCalculo: d.fechaCalculo.valor,
            estado: d.estado,
            totalBruto: d.totalBruto.aObjeto(),
            componentes: d.componentes.map((c) => ({
                id: c.id,
                tipo: c.tipo,
                descripcion: c.descripcion,
                cantidad: c.cantidad,
                valorUnitario: c.valorUnitario.aObjeto(),
                subtotal: c.subtotal.aObjeto(),
                origen: {
                    modulo: c.origen.modulo,
                    tipoHecho: c.origen.tipoHecho,
                    idHecho: c.origen.idHecho,
                    versionHecho: c.origen.versionHecho,
                },
            })),
        }));

        const nombreCompleto = `${empleado.nombre.valor} ${empleado.apellido.valor}`;
        const documento = `${empleado.documento.tipo} ${empleado.documento.numero}`;

        return {
            empleado: {
                id: empleado.id.valor,
                nombreCompleto,
                documento,
                estado: empleado.estado,
            },
            remuneracion: configRem
                ? {
                      id: configRem.id.valor,
                      empresaId: configRem.empresaId.valor,
                      empleadoId: configRem.empleadoId.valor,
                      modalidad: configRem.modalidad,
                      montoBase: configRem.montoBase ? configRem.montoBase.aObjeto() : null,
                  }
                : null,
            asistenciasRecientes: asistencias,
            devengos: devengosLectura,
        };
    }
}
