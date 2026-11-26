import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { EvaluacionFenologica } from '../../dominio/enumeraciones';

export class SolicitudCorregirPeriodoFenologicoDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    motivo!: string;

    @IsOptional()
    @IsUUID()
    estadoFenologicoId?: string;

    @IsOptional()
    @IsDateString()
    fechaInicio?: string;

    @IsOptional()
    @IsDateString()
    fechaFin?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    nota?: string;

    @IsOptional()
    @IsEnum(EvaluacionFenologica)
    evaluacion?: EvaluacionFenologica;

    @IsOptional()
    @IsNumber()
    versionEsperada?: number;
}
