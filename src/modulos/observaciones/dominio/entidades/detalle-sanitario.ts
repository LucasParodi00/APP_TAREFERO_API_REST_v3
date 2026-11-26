import { SeveridadSanitaria, NivelCertezaSanitaria } from '../enumeraciones';
import {
    ErrorProblemaSanitarioInvalido,
    ErrorSeveridadInvalida,
    ErrorCertezaSanitariaInvalida,
    ErrorConfirmacionSanitariaNoAutorizada,
} from '../errores/errores-observaciones';

export interface CrearDetalleSanitarioProps {
    sintomas: string;
    problemaSanitarioId?: string | null;
    severidad?: SeveridadSanitaria | null;
    nivelCerteza: NivelCertezaSanitaria;
    cantidadPlantasAfectadas?: number | null;
    porcentajeAfectado?: number | null;
    superficieAfectadaHectareas?: number | null;
    confirmadoPorCuentaId?: string | null;
    confirmadoEn?: Date | null;
}

export class DetalleSanitario {
    private readonly _sintomas: string;
    private readonly _problemaSanitarioId: string | null;
    private readonly _severidad: SeveridadSanitaria | null;
    private readonly _nivelCerteza: NivelCertezaSanitaria;
    private readonly _cantidadPlantasAfectadas: number | null;
    private readonly _porcentajeAfectado: number | null;
    private readonly _superficieAfectadaHectareas: number | null;
    private readonly _confirmadoPorCuentaId: string | null;
    private readonly _confirmadoEn: Date | null;

    private constructor(props: CrearDetalleSanitarioProps) {
        this._sintomas = props.sintomas;
        this._problemaSanitarioId = props.problemaSanitarioId ?? null;
        this._severidad = props.severidad ?? null;
        this._nivelCerteza = props.nivelCerteza;
        this._cantidadPlantasAfectadas = props.cantidadPlantasAfectadas ?? null;
        this._porcentajeAfectado = props.porcentajeAfectado ?? null;
        this._superficieAfectadaHectareas = props.superficieAfectadaHectareas ?? null;
        this._confirmadoPorCuentaId = props.confirmadoPorCuentaId ?? null;
        this._confirmadoEn = props.confirmadoEn ?? null;
    }

    public static crear(props: CrearDetalleSanitarioProps): DetalleSanitario {
        if (!props.sintomas || props.sintomas.trim().length < 3) {
            throw new ErrorProblemaSanitarioInvalido('La descripción de síntomas debe tener al menos 3 caracteres.');
        }

        if (props.severidad && !Object.values(SeveridadSanitaria).includes(props.severidad)) {
            throw new ErrorSeveridadInvalida();
        }

        if (!props.nivelCerteza || !Object.values(NivelCertezaSanitaria).includes(props.nivelCerteza)) {
            throw new ErrorCertezaSanitariaInvalida();
        }

        // OBS-BR-016 y OBS-BR-017: Confirmar causa exige autor y momento de confirmación
        if (props.nivelCerteza === NivelCertezaSanitaria.CAUSA_CONFIRMADA) {
            if (!props.confirmadoPorCuentaId) {
                throw new ErrorConfirmacionSanitariaNoAutorizada(
                    'La confirmación de la causa sanitaria requiere identificar al autor autorizado.',
                );
            }
        }

        return new DetalleSanitario({
            sintomas: props.sintomas.trim(),
            problemaSanitarioId: props.problemaSanitarioId?.trim() || null,
            severidad: props.severidad || null,
            nivelCerteza: props.nivelCerteza,
            cantidadPlantasAfectadas: props.cantidadPlantasAfectadas ?? null,
            porcentajeAfectado: props.porcentajeAfectado ?? null,
            superficieAfectadaHectareas: props.superficieAfectadaHectareas ?? null,
            confirmadoPorCuentaId: props.confirmadoPorCuentaId || null,
            confirmadoEn: props.confirmadoPorCuentaId ? (props.confirmadoEn ?? new Date()) : null,
        });
    }

    public get sintomas(): string {
        return this._sintomas;
    }

    public get problemaSanitarioId(): string | null {
        return this._problemaSanitarioId;
    }

    public get severidad(): SeveridadSanitaria | null {
        return this._severidad;
    }

    public get nivelCerteza(): NivelCertezaSanitaria {
        return this._nivelCerteza;
    }

    public get cantidadPlantasAfectadas(): number | null {
        return this._cantidadPlantasAfectadas;
    }

    public get porcentajeAfectado(): number | null {
        return this._porcentajeAfectado;
    }

    public get superficieAfectadaHectareas(): number | null {
        return this._superficieAfectadaHectareas;
    }

    public get confirmadoPorCuentaId(): string | null {
        return this._confirmadoPorCuentaId;
    }

    public get confirmadoEn(): Date | null {
        return this._confirmadoEn;
    }

    public esCausaConfirmada(): boolean {
        return this._nivelCerteza === NivelCertezaSanitaria.CAUSA_CONFIRMADA;
    }
}
