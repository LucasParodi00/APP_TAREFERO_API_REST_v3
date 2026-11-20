import { Repository, In } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { PaginadorTypeOrm } from '../../../../comun/infraestructura';
import { ConsultaCuadrillas, FiltrosListadoCuadrillas } from '../../aplicacion/puertos/consulta-cuadrillas.puerto';
import {
    CuadrillaResumenLectura,
    CuadrillaDetalleLectura,
    ComposicionCuadrillaLectura,
    ResponsabilidadCuadrillaLectura,
    IntegranteCuadrillaLectura,
} from '../../aplicacion/modelos-lectura/cuadrilla-lectura';
import { CuadrillaTypeOrmEntity } from './cuadrilla.typeorm-entity';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';

export class ConsultaCuadrillasTypeOrm implements ConsultaCuadrillas {
    constructor(
        private readonly repoCuadrillas: Repository<CuadrillaTypeOrmEntity>,
        private readonly repoEmpleados?: Repository<EmpleadoTypeOrmEntity>,
    ) {}

    async listar(
        empresaId: string,
        criterios: CriteriosPaginacion,
        filtros?: FiltrosListadoCuadrillas,
    ): Promise<ResultadoPaginado<CuadrillaResumenLectura>> {
        const qb = this.repoCuadrillas.createQueryBuilder('c');
        qb.leftJoinAndSelect('c.responsabilidades', 'r')
            .leftJoinAndSelect('c.membresias', 'm')
            .leftJoinAndSelect('c.liderazgos', 'l')
            .where('c.empresaId = :empresaId', { empresaId });

        if (filtros?.estado) {
            qb.andWhere('c.estado = :estado', { estado: filtros.estado });
        }

        if (filtros?.capatazId) {
            qb.andWhere('r.capatazEmpleadoId = :capatazId AND r.fin IS NULL', {
                capatazId: filtros.capatazId,
            });
        }

        if (filtros?.terminoBusqueda) {
            qb.andWhere('(c.nombre ILIKE :termino OR c.codigo ILIKE :termino)', {
                termino: `%${filtros.terminoBusqueda}%`,
            });
        }

        const resultadoPaginado = await PaginadorTypeOrm.paginar<CuadrillaTypeOrmEntity>(qb, criterios, {
            orden: [{ campo: 'c.codigo', direccion: 'ASC' }],
            campoDesempate: 'c.id',
            direccionDesempate: 'ASC',
        });

        const datosMapeados: CuadrillaResumenLectura[] = resultadoPaginado.datos.map((entity) => this.mapearAResumen(entity));

        return ResultadoPaginado.crear(datosMapeados, resultadoPaginado.paginacion.total, criterios);
    }

    async buscarDetallePorId(empresaId: string, id: string): Promise<CuadrillaDetalleLectura | null> {
        const entity = await this.repoCuadrillas.findOne({
            where: { id, empresaId },
            relations: { responsabilidades: true, membresias: true, liderazgos: true },
        });

        if (!entity) {
            return null;
        }

        const resumen = this.mapearAResumen(entity);
        const empleadosMap = await this.cargarEmpleadosMap(empresaId, [
            ...entity.responsabilidades.map((r) => r.capatazEmpleadoId),
            ...entity.membresias.map((m) => m.empleadoId),
        ]);

        const liderActual = entity.liderazgos.find((l) => l.fin === null);

        const integrantes: IntegranteCuadrillaLectura[] = entity.membresias.map((m) => {
            const emp = empleadosMap.get(m.empleadoId);
            return {
                id: m.id,
                empleadoId: m.empleadoId,
                nombre: emp?.nombre ?? '',
                apellido: emp?.apellido ?? '',
                documento: emp?.numeroDocumento ?? '',
                telefono: emp?.telefonoContacto ?? undefined,
                inicio: m.inicio,
                fin: m.fin ?? undefined,
                esLider: liderActual?.empleadoId === m.empleadoId,
                activo: m.fin === null,
            };
        });

        const responsabilidades: ResponsabilidadCuadrillaLectura[] = entity.responsabilidades.map((r) => {
            const emp = empleadosMap.get(r.capatazEmpleadoId);
            return {
                id: r.id,
                capatazEmpleadoId: r.capatazEmpleadoId,
                capatazNombre: emp?.nombre,
                capatazApellido: emp?.apellido,
                inicio: r.inicio.toISOString(),
                fin: r.fin ? r.fin.toISOString() : undefined,
                asignadaPorCuentaId: r.asignadaPorCuentaId,
                esVigente: r.fin === null,
            };
        });

        return {
            ...resumen,
            integrantes,
            responsabilidades,
        };
    }

    async obtenerComposicion(empresaId: string, id: string): Promise<ComposicionCuadrillaLectura | null> {
        const entity = await this.repoCuadrillas.findOne({
            where: { id, empresaId },
            relations: { responsabilidades: true, membresias: true, liderazgos: true },
        });

        if (!entity) {
            return null;
        }

        const membresiasVigentes = entity.membresias.filter((m) => m.fin === null);
        const liderActual = entity.liderazgos.find((l) => l.fin === null);
        const respActual = entity.responsabilidades.find((r) => r.fin === null);

        const empleadosMap = await this.cargarEmpleadosMap(
            empresaId,
            membresiasVigentes.map((m) => m.empleadoId),
        );

        const integrantes: IntegranteCuadrillaLectura[] = membresiasVigentes.map((m) => {
            const emp = empleadosMap.get(m.empleadoId);
            return {
                id: m.id,
                empleadoId: m.empleadoId,
                nombre: emp?.nombre ?? '',
                apellido: emp?.apellido ?? '',
                documento: emp?.numeroDocumento ?? '',
                telefono: emp?.telefonoContacto ?? undefined,
                inicio: m.inicio,
                fin: undefined,
                esLider: liderActual?.empleadoId === m.empleadoId,
                activo: true,
            };
        });

        return {
            cuadrillaId: entity.id,
            codigo: entity.codigo,
            nombre: entity.nombre,
            capatazResponsableId: respActual?.capatazEmpleadoId ?? entity.creadorEmpleadoId,
            liderActualId: liderActual?.empleadoId,
            integrantes,
        };
    }

    async listarHistoriaResponsables(empresaId: string, cuadrillaId: string): Promise<ResponsabilidadCuadrillaLectura[]> {
        const entity = await this.repoCuadrillas.findOne({
            where: { id: cuadrillaId, empresaId },
            relations: { responsabilidades: true },
        });

        if (!entity) {
            return [];
        }

        const empleadosMap = await this.cargarEmpleadosMap(
            empresaId,
            entity.responsabilidades.map((r) => r.capatazEmpleadoId),
        );

        return entity.responsabilidades.map((r) => {
            const emp = empleadosMap.get(r.capatazEmpleadoId);
            return {
                id: r.id,
                capatazEmpleadoId: r.capatazEmpleadoId,
                capatazNombre: emp?.nombre,
                capatazApellido: emp?.apellido,
                inicio: r.inicio.toISOString(),
                fin: r.fin ? r.fin.toISOString() : undefined,
                asignadaPorCuentaId: r.asignadaPorCuentaId,
                esVigente: r.fin === null,
            };
        });
    }

    private mapearAResumen(entity: CuadrillaTypeOrmEntity): CuadrillaResumenLectura {
        const respVigente = entity.responsabilidades?.find((r) => r.fin === null);
        const liderVigente = entity.liderazgos?.find((l) => l.fin === null);
        const cantActivos = entity.membresias?.filter((m) => m.fin === null).length ?? 0;

        return {
            id: entity.id,
            empresaId: entity.empresaId,
            codigo: entity.codigo,
            nombre: entity.nombre,
            estado: entity.estado,
            creadorEmpleadoId: entity.creadorEmpleadoId,
            capatazResponsableId: respVigente?.capatazEmpleadoId ?? entity.creadorEmpleadoId,
            liderActualId: liderVigente?.empleadoId,
            cantidadIntegrantesActivos: cantActivos,
            version: entity.version,
            creadoEn: entity.creadoEn.toISOString(),
            actualizadoEn: entity.actualizadoEn.toISOString(),
        };
    }

    private async cargarEmpleadosMap(empresaId: string, empleadosIds: string[]): Promise<Map<string, EmpleadoTypeOrmEntity>> {
        const map = new Map<string, EmpleadoTypeOrmEntity>();
        if (!this.repoEmpleados || empleadosIds.length === 0) {
            return map;
        }

        const idsUnicos = [...new Set(empleadosIds)];
        const empleados = await this.repoEmpleados.find({
            where: { empresaId, id: In(idsUnicos) },
        });

        for (const emp of empleados) {
            map.set(emp.id, emp);
        }

        return map;
    }
}
