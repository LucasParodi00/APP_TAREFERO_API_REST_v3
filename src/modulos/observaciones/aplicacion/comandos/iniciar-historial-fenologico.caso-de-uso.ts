import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    PeriodoFenologico,
    EvaluacionFenologica,
    ErrorAccesoDenegado,
    ErrorEstadoFenologicoInvalido,
    ErrorPeriodoFenologicoSuperpuesto,
    ErrorEmpresaInconsistente,
} from '../../dominio';
import type { RepositorioPeriodosFenologicos } from '../../dominio';
import type { ProveedorContextoProductivoPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS, TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO } from '../puertos';
import type { PeriodoFenologicoLectura } from '../modelos-lectura';

export interface ComandoIniciarHistorialFenologico {
    implantacionId: string;
    estadoFenologicoId: string;
    fechaInicio: string;
    nota?: string | null;
    evaluacion?: EvaluacionFenologica | null;
}

@Injectable()
export class IniciarHistorialFenologicoCasoDeUso {
    constructor(
        @Inject(TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS)
        private readonly repositorioPeriodos: RepositorioPeriodosFenologicos,
        @Inject(TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO)
        private readonly proveedorContextoProductivo: ProveedorContextoProductivoPuerto,
        @Inject(GENERADOR_IDENTIFICADORES)
        private readonly generadorId: GeneradorIdentificadores,
        @Inject(RELOJ)
        private readonly reloj: Reloj,
    ) {}

    async ejecutar(comando: ComandoIniciarHistorialFenologico, contexto: ContextoSolicitud): Promise<PeriodoFenologicoLectura> {
        this.verificarPermiso(contexto);
        const empresaId = contexto.empresaId!;

        const implantacionValida = await this.proveedorContextoProductivo.validarImplantacionPerteneceAEmpresa(
            empresaId,
            comando.implantacionId,
        );
        if (!implantacionValida) {
            throw new ErrorEmpresaInconsistente('La implantación indicada no existe o no pertenece a la empresa cliente.');
        }

        const validacionEstado = await this.proveedorContextoProductivo.validarEstadoFenologico(
            empresaId,
            comando.estadoFenologicoId,
            comando.implantacionId,
        );
        if (!validacionEstado.valido) {
            throw new ErrorEstadoFenologicoInvalido(
                'El estado fenológico no es compatible con el cultivo de la implantación o no pertenece a la empresa.',
            );
        }

        const periodoVigente = await this.repositorioPeriodos.buscarVigentePorImplantacion(empresaId, comando.implantacionId);
        if (periodoVigente) {
            throw new ErrorPeriodoFenologicoSuperpuesto(
                'La implantación ya cuenta con un período fenológico vigente sin fecha de finalización.',
            );
        }

        const nuevoId = this.generadorId.generar();
        const momento = this.reloj.ahora();

        const periodo = PeriodoFenologico.iniciar({
            id: nuevoId,
            empresaId,
            implantacionId: comando.implantacionId,
            estadoFenologicoId: comando.estadoFenologicoId,
            fechaInicio: comando.fechaInicio,
            nota: comando.nota,
            evaluacion: comando.evaluacion,
            creadoEn: momento,
        });

        await this.repositorioPeriodos.guardar(periodo);

        return {
            id: periodo.id,
            implantacionId: periodo.implantacionId,
            estadoFenologicoId: periodo.estadoFenologicoId,
            estadoFenologicoNombre: validacionEstado.nombre,
            fechaInicio: periodo.fechaInicio,
            fechaFin: periodo.fechaFin,
            nota: periodo.nota,
            evaluacion: periodo.evaluacion,
            version: periodo.version,
            esVigente: periodo.esVigente(),
            creadoEn: periodo.creadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-002') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para iniciar el historial fenológico (OBS-UC-002).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
