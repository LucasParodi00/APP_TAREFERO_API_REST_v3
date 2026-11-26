import { Inject, Injectable } from '@nestjs/common';
import type { ContextoSolicitud, GeneradorIdentificadores, Reloj } from '../../../../comun/aplicacion';
import { GENERADOR_IDENTIFICADORES, RELOJ } from '../../../../comun/aplicacion';
import {
    PeriodoFenologico,
    EvaluacionFenologica,
    ErrorAccesoDenegado,
    ErrorEstadoFenologicoInvalido,
    ErrorTransicionInvalida,
    ErrorEmpresaInconsistente,
} from '../../dominio';
import type { RepositorioPeriodosFenologicos } from '../../dominio';
import type { ProveedorContextoProductivoPuerto } from '../puertos';
import { TOKEN_REPOSITORIO_PERIODOS_FENOLOGICOS, TOKEN_PROVEEDOR_CONTEXTO_PRODUCTIVO } from '../puertos';
import type { PeriodoFenologicoLectura } from '../modelos-lectura';

export interface ComandoRegistrarTransicionFenologica {
    implantacionId: string;
    nuevoEstadoFenologicoId: string;
    fechaTransicion: string;
    nota?: string | null;
    evaluacion?: EvaluacionFenologica | null;
}

@Injectable()
export class RegistrarTransicionFenologicaCasoDeUso {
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

    async ejecutar(
        comando: ComandoRegistrarTransicionFenologica,
        contexto: ContextoSolicitud,
    ): Promise<PeriodoFenologicoLectura> {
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
            comando.nuevoEstadoFenologicoId,
            comando.implantacionId,
        );
        if (!validacionEstado.valido) {
            throw new ErrorEstadoFenologicoInvalido(
                'El estado fenológico no es compatible con el cultivo de la implantación o no pertenece a la empresa.',
            );
        }

        const periodoVigente = await this.repositorioPeriodos.buscarVigentePorImplantacion(empresaId, comando.implantacionId);
        if (!periodoVigente) {
            throw new ErrorTransicionInvalida('No existe un período fenológico vigente para registrar la transición.');
        }

        const momento = this.reloj.ahora();

        // OBS-BR-003: Finaliza el período anterior en la fecha informada
        periodoVigente.finalizar(comando.fechaTransicion, momento);
        await this.repositorioPeriodos.guardar(periodoVigente);

        // Inicia el nuevo período vigente
        const nuevoId = this.generadorId.generar();
        const nuevoPeriodo = PeriodoFenologico.iniciar({
            id: nuevoId,
            empresaId,
            implantacionId: comando.implantacionId,
            estadoFenologicoId: comando.nuevoEstadoFenologicoId,
            fechaInicio: comando.fechaTransicion,
            nota: comando.nota,
            evaluacion: comando.evaluacion,
            creadoEn: momento,
        });

        await this.repositorioPeriodos.guardar(nuevoPeriodo);

        return {
            id: nuevoPeriodo.id,
            implantacionId: nuevoPeriodo.implantacionId,
            estadoFenologicoId: nuevoPeriodo.estadoFenologicoId,
            estadoFenologicoNombre: validacionEstado.nombre,
            fechaInicio: nuevoPeriodo.fechaInicio,
            fechaFin: nuevoPeriodo.fechaFin,
            nota: nuevoPeriodo.nota,
            evaluacion: nuevoPeriodo.evaluacion,
            version: nuevoPeriodo.version,
            esVigente: nuevoPeriodo.esVigente(),
            creadoEn: nuevoPeriodo.creadoEn,
        };
    }

    private verificarPermiso(contexto: ContextoSolicitud): void {
        const tienePermiso =
            contexto?.permisos?.includes('OBS-UC-003') ||
            contexto?.roles?.includes('ADMINISTRADOR') ||
            contexto?.roles?.includes('CAPATAZ');
        if (!tienePermiso) {
            throw new ErrorAccesoDenegado('No posee permisos para registrar la transición fenológica (OBS-UC-003).');
        }
        if (!contexto?.empresaId) {
            throw new ErrorAccesoDenegado('Se requiere contexto de empresa cliente para operar.');
        }
    }
}
