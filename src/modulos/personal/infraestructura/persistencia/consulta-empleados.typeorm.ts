import { Repository } from 'typeorm';
import { CriteriosPaginacion, ResultadoPaginado } from '../../../../comun/aplicacion';
import { PaginadorTypeOrm } from '../../../../comun/infraestructura';
import { ConsultaEmpleados, FiltrosListadoEmpleados } from '../../aplicacion/puertos';
import { EmpleadoResumenLectura, EmpleadoDetalleLectura } from '../../aplicacion/modelos-lectura';
import { EmpleadoTypeOrmEntity } from './empleado.typeorm-entity';

export class ConsultaEmpleadosTypeOrm implements ConsultaEmpleados {
    constructor(private readonly repo: Repository<EmpleadoTypeOrmEntity>) {}

    async listar(
        empresaId: string,
        criterios: CriteriosPaginacion,
        filtros?: FiltrosListadoEmpleados,
    ): Promise<ResultadoPaginado<EmpleadoResumenLectura>> {
        const qb = this.repo.createQueryBuilder('e');
        qb.where('e.empresaId = :empresaId', { empresaId });

        if (filtros?.estado) {
            qb.andWhere('e.estado = :estado', { estado: filtros.estado });
        }

        if (filtros?.terminoBusqueda) {
            qb.andWhere('(e.nombre ILIKE :termino OR e.apellido ILIKE :termino OR e.numeroDocumento ILIKE :termino)', {
                termino: `%${filtros.terminoBusqueda}%`,
            });
        }

        const resultadoPaginado = await PaginadorTypeOrm.paginar<EmpleadoTypeOrmEntity>(qb, criterios, {
            orden: [
                { campo: 'e.apellido', direccion: 'ASC' },
                { campo: 'e.nombre', direccion: 'ASC' },
            ],
            campoDesempate: 'e.id',
            direccionDesempate: 'ASC',
        });

        const datosMapeados: EmpleadoResumenLectura[] = resultadoPaginado.datos.map((entity) => this.mapearAResumen(entity));

        return ResultadoPaginado.crear(datosMapeados, resultadoPaginado.paginacion.total, criterios);
    }

    async buscarDetallePorId(empresaId: string, id: string): Promise<EmpleadoDetalleLectura | null> {
        const entity = await this.repo.findOne({
            where: { id, empresaId },
            relations: { periodosLaborales: true, contactosEmergencia: true, licencias: true },
        });

        if (!entity) {
            return null;
        }

        return this.mapearADetalle(entity);
    }

    private mapearAResumen(entity: EmpleadoTypeOrmEntity): EmpleadoResumenLectura {
        const primerPeriodo = entity.periodosLaborales?.[0];
        return {
            id: entity.id,
            empresaId: entity.empresaId,
            tipoDocumento: entity.tipoDocumento,
            detalleTipoDocumento: entity.detalleTipoDocumento ?? undefined,
            numeroDocumento: entity.numeroDocumento,
            nombre: entity.nombre,
            apellido: entity.apellido,
            telefonoContacto: entity.telefonoContacto,
            estado: entity.estado,
            especialidad: entity.especialidad ?? undefined,
            fechaInicioLaboral: primerPeriodo ? primerPeriodo.inicio : undefined,
            version: entity.version,
            creadoEn: entity.creadoEn instanceof Date ? entity.creadoEn.toISOString() : String(entity.creadoEn),
            actualizadoEn:
                entity.actualizadoEn instanceof Date ? entity.actualizadoEn.toISOString() : String(entity.actualizadoEn),
        };
    }

    private mapearADetalle(entity: EmpleadoTypeOrmEntity): EmpleadoDetalleLectura {
        const resumen = this.mapearAResumen(entity);
        return {
            ...resumen,
            fechaNacimiento: entity.fechaNacimiento ?? undefined,
            domicilio: entity.domicilio ?? undefined,
            grupoSanguineo: entity.grupoSanguineo ?? undefined,
            factorSanguineo: entity.factorSanguineo ?? undefined,
            notas: entity.notas ?? undefined,
            periodosLaborales: (entity.periodosLaborales || []).map((p) => ({
                id: p.id,
                inicio: p.inicio,
                fin: p.fin ?? undefined,
                motivoFin: p.motivoFin ?? undefined,
            })),
            contactosEmergencia: (entity.contactosEmergencia || []).map((c) => ({
                id: c.id,
                nombre: c.nombre,
                vinculo: c.vinculo,
                telefono: c.telefono,
            })),
            licencias: (entity.licencias || []).map((l) => ({
                id: l.id,
                tipo: l.tipo,
                numero: l.numero ?? undefined,
                emitidaEn: l.emitidaEn ?? undefined,
                venceEn: l.venceEn ?? undefined,
                archivoId: l.archivoId ?? undefined,
            })),
        };
    }
}
