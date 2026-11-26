import { Inject, Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import type { GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { HechoProductivo } from '../../dominio/agregados/hecho-productivo';
import { CantidadProductiva } from '../../dominio/objetos-valor/cantidad-productiva.vo';
import { UnidadMedidaSnapshot } from '../../dominio/objetos-valor/unidad-medida-snapshot.vo';
import {
    ErrorAtribucionIndividualInvalidaException,
    ErrorUnidadHechoInvalidaException,
} from '../../dominio/errores/errores-cosechas';
import { REPOSITORIO_HECHO_PRODUCTIVO, VALIDADOR_EMPLEADO_COSECHA, VALIDADOR_UNIDAD_CANONICA } from '../puertos';
import type { RepositorioHechoProductivoPuerto, ValidadorEmpleadoCosechaPuerto, ValidadorUnidadCanonicaPuerto } from '../puertos';
import { HechoProductivoDetalleLectura } from '../modelos-lectura/hecho-productivo.modelos-lectura';
import { HechoProductivoMapeador } from '../mapeadores/hecho-productivo.mapeador';

export interface ParametrosRegistrarHechoComando {
    id?: string;
    empresaId: string;
    empleadoId: string;
    origenCosechaProduccionId: string;
    cantidad: number;
    unidadId: string;
}

@Injectable()
export class RegistrarHechoProductivoCasoUso {
    constructor(
        @Inject(REPOSITORIO_HECHO_PRODUCTIVO)
        private readonly repositorio: RepositorioHechoProductivoPuerto,
        @Inject(VALIDADOR_EMPLEADO_COSECHA)
        private readonly validadorEmpleado: ValidadorEmpleadoCosechaPuerto,
        @Inject(VALIDADOR_UNIDAD_CANONICA)
        private readonly validadorUnidad: ValidadorUnidadCanonicaPuerto,
        @Optional()
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorIdentificadores?: GeneradorIdentificadores,
        @Optional()
        @Inject(RELOJ)
        private readonly reloj?: Reloj,
    ) {}

    async ejecutar(cmd: ParametrosRegistrarHechoComando): Promise<HechoProductivoDetalleLectura> {
        // 1. Validar que el empleado pertenezca a la empresa y esté activo (COS-BR-001, COS-BR-002)
        const empleadoActivo = await this.validadorEmpleado.verificarEmpleadoActivo(cmd.empresaId, cmd.empleadoId);
        if (!empleadoActivo) {
            throw new ErrorAtribucionIndividualInvalidaException(
                `El empleado con ID "${cmd.empleadoId}" no existe, no pertenece a la empresa o no se encuentra activo.`,
            );
        }

        // 2. Validar que la unidad sea canónica y activa (COS-BR-003)
        const unidadInfo = await this.validadorUnidad.obtenerPorId(cmd.unidadId);
        if (!unidadInfo || !unidadInfo.activa) {
            throw new ErrorUnidadHechoInvalidaException(
                `La unidad con ID "${cmd.unidadId}" no es canónica, se encuentra inactiva o es inválida.`,
            );
        }

        const id = cmd.id || (this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID());
        const versionInicialId = this.generadorIdentificadores ? this.generadorIdentificadores.generar() : randomUUID();
        const ahora = this.reloj ? this.reloj.ahora() : new Date();

        const cantidad = new CantidadProductiva(cmd.cantidad);
        const unidadSnapshot = new UnidadMedidaSnapshot(
            unidadInfo.id,
            unidadInfo.codigo,
            unidadInfo.simbolo,
            unidadInfo.magnitud,
        );

        // 3. Crear el agregado
        const hecho = HechoProductivo.registrar({
            id,
            empresaId: cmd.empresaId,
            origenCosechaProduccionId: cmd.origenCosechaProduccionId,
            empleadoId: cmd.empleadoId,
            cantidad,
            unidad: unidadSnapshot,
            creadoEn: ahora,
            versionInicialId,
        });

        // 4. Persistir
        await this.repositorio.guardar(hecho);

        return HechoProductivoMapeador.aDetalleLectura(hecho);
    }
}
