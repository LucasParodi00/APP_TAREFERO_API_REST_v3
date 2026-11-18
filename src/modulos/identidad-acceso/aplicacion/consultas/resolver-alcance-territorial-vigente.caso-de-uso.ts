import { RepositorioCuentasEmpresa } from '../../dominio/repositorios/repositorio-cuentas-empresa';
import {
    ConsultaAsignacionesTerritoriales,
    AlcanceTerritorialCapataz,
} from '../puertos/consulta-asignaciones-territoriales.puerto';
import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';
import { AccesoDenegado } from '../errores/errores-aplicacion';
import { AlcanceTerritorialInvalido } from '../../dominio/errores/errores-identidad-acceso';

export class ResolverAlcanceTerritorialVigente {
    constructor(
        private readonly repoCuentas: RepositorioCuentasEmpresa,
        private readonly consultaAsignaciones: ConsultaAsignacionesTerritoriales,
    ) {}

    async ejecutar(empresaId: string, cuentaEmpresaId: string): Promise<AlcanceTerritorialCapataz> {
        // 1. Validar Cuenta (ACC-BR-028, ACC-UC-017 @AC-05)
        const cuenta = await this.repoCuentas.buscarPorId(cuentaEmpresaId, empresaId);
        if (!cuenta || !cuenta.estaActiva() || !cuenta.roles.includes(RolCodigo.CAPATAZ)) {
            throw new AccesoDenegado('La Cuenta no existe, no está ACTIVA o no posee el rol Capataz para resolver alcance.');
        }

        // 2. Obtener Chacras activas asignadas
        const chacras = await this.consultaAsignaciones.resolverChacrasActivas(empresaId, cuentaEmpresaId);

        if (!Array.isArray(chacras)) {
            throw new AlcanceTerritorialInvalido('El listado de chacras devuelto no es válido.');
        }

        // 3. Salida determinista y estable ordenada por chacraId (D-02)
        const chacrasOrdenadas = [...new Set(chacras)].sort();

        return {
            chacras: chacrasOrdenadas,
        };
    }
}
