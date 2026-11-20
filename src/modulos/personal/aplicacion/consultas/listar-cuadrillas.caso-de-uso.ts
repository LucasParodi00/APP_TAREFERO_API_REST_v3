import { ContextoSolicitud, CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { ConsultaCuadrillas, FiltrosListadoCuadrillas } from '../puertos/consulta-cuadrillas.puerto';
import { ErrorAccesoDenegado, ErrorTenantInvalido } from '../../dominio/errores';
import { CuadrillaResumenLectura } from '../modelos-lectura/cuadrilla-lectura';

export interface ListarCuadrillasConsulta {
    limite?: number;
    desplazamiento?: number;
    estado?: string;
    capatazId?: string;
    terminoBusqueda?: string;
}

export class ListarCuadrillasCasoDeUso {
    constructor(private readonly consultaCuadrillas: ConsultaCuadrillas) {}

    async ejecutar(
        consulta: ListarCuadrillasConsulta,
        contexto: ContextoSolicitud,
    ): Promise<ResultadoPaginado<CuadrillaResumenLectura>> {
        if (!contexto?.permisos?.includes('PER-UC-007') && !contexto?.roles?.includes('ADMIN')) {
            throw new ErrorAccesoDenegado('No posee permiso PER-UC-007 para listar cuadrillas.');
        }

        if (!contexto?.empresaId) {
            throw new ErrorTenantInvalido('Contexto inválido: empresa no identificada.');
        }

        const criterios = CriteriosPaginacion.crear({
            limite: consulta?.limite,
            desplazamiento: consulta?.desplazamiento,
        });

        // PER-BR-011: Si no es ADMIN, se acota exclusivamente a cuadrillas donde es responsable vigente
        let capatazIdFiltro = consulta?.capatazId;
        if (!contexto.roles?.includes('ADMIN')) {
            capatazIdFiltro = contexto.empleadoId || contexto.actorId;
        }

        const filtros: FiltrosListadoCuadrillas = {
            estado: consulta?.estado,
            capatazId: capatazIdFiltro,
            terminoBusqueda: consulta?.terminoBusqueda,
        };

        return this.consultaCuadrillas.listar(contexto.empresaId, criterios, filtros);
    }
}
