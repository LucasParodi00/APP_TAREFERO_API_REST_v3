import { ContextoSolicitud } from '../../../../comun/aplicacion';
import { AlcancePerfil } from '../../dominio/enumeraciones';
import { ErrorAccesoDenegado, ErrorPerfilNoEncontrado } from '../../dominio/errores';
import { ConsultaPerfiles } from './consulta-perfiles.puerto';
import { PerfilDetalleLectura } from '../modelos-lectura/perfil.lectura';

export interface ParametrosConsultarPerfil {
    contexto: ContextoSolicitud;
    id: string;
}

export class ConsultarPerfilCasoDeUso {
    constructor(private readonly consultaPerfiles: ConsultaPerfiles) {}

    public async ejecutar(params: ParametrosConsultarPerfil): Promise<PerfilDetalleLectura> {
        const { contexto, id } = params;

        const perfil = await this.consultaPerfiles.consultarPorId(id);
        if (!perfil) {
            throw new ErrorPerfilNoEncontrado(`No se encontró el perfil con id "${id}".`);
        }

        const esSuperAdmin = contexto?.roles?.includes('SUPER_ADMINISTRADOR');

        if (perfil.alcance !== AlcancePerfil.BASE) {
            if (!esSuperAdmin && !contexto?.permisos?.includes('CUL-UC-002')) {
                throw new ErrorAccesoDenegado('El actor no posee permiso CUL-UC-002.');
            }
            if (!esSuperAdmin && perfil.empresaId && contexto?.empresaId !== perfil.empresaId) {
                throw new ErrorAccesoDenegado('No se permite consultar perfiles de otra empresa.');
            }
        }

        return perfil;
    }
}
