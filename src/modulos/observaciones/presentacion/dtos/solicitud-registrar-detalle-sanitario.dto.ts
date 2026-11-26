import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { SeveridadSanitaria, NivelCertezaSanitaria } from '../../dominio/enumeraciones';

export class SolicitudRegistrarDetalleSanitarioDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    sintomas!: string;

    @IsOptional()
    @IsUUID()
    problemaSanitarioId?: string;

    @IsOptional()
    @IsEnum(SeveridadSanitaria)
    severidad?: SeveridadSanitaria;

    @IsEnum(NivelCertezaSanitaria)
    nivelCerteza!: NivelCertezaSanitaria;

    @IsOptional()
    @IsNumber()
    @Min(0)
    cantidadPlantasAfectadas?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    porcentajeAfectado?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    superficieAfectadaHectareas?: number;
}
