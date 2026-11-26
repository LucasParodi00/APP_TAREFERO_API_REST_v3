import { IsDateString, IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { EvaluacionFenologica } from '../../dominio/enumeraciones';

export class SolicitudIniciarHistorialFenologicoDto {
    @IsUUID()
    estadoFenologicoId!: string;

    @IsDateString()
    fechaInicio!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    nota?: string;

    @IsOptional()
    @IsEnum(EvaluacionFenologica)
    evaluacion?: EvaluacionFenologica;
}
