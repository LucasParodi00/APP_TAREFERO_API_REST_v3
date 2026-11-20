import { ContextoSolicitud, CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ConsultaEmpleados, FiltrosListadoEmpleados } from '../puertos';
import { ErrorAccesoDenegado, ErrorTenantInvalido } from '../../dominio/errores';
import { EmpleadoResumenLectura } from '../modelos-lectura';

export interface ListarEmpleadosConsulta {
    limite?: number;
    desplazamiento?: number;
    estado?: string;
    terminoBusqueda?: string;
}

export class ListarEmpleadosCasoDeUso {
    constructor(private readonly consultaEmpleados: ConsultaEmpleados) {}

    async ejecutar(
        consulta: ListarEmpleadosConsulta,
        contextoOFiltros?: ContextoSolicitud | FiltrosListadoEmpleados,
        posibleContexto?: ContextoSolicitud,
    ): Promise<ResultadoPaginado<EmpleadoResumenLectura>> {
        const contexto = (posibleContexto ?? contextoOFiltros) as ContextoSolicitud;
        const filtrosExtra = posibleContexto ? (contextoOFiltros as FiltrosListadoEmpleados) : undefined;

        if (!contexto?.permisos?.includes('PER-UC-001') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-001 para listar empleados.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const criterios = CriteriosPaginacion.crear({
            limite: consulta?.limite,
            desplazamiento: consulta?.desplazamiento,
        });

        const filtros: FiltrosListadoEmpleados = {
            estado: consulta?.estado ?? filtrosExtra?.estado,
            terminoBusqueda: consulta?.terminoBusqueda ?? filtrosExtra?.terminoBusqueda,
        };

        return this.consultaEmpleados.listar(contexto.empresaId, criterios, filtros);
    }
}
