import { ArrayMaxSize, IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { EvolucionSanitaria } from '../../dominio/enumeraciones';

export class SolicitudVincularSeguimientoSanitarioDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    evaluacion!: string;

    @IsEnum(EvolucionSanitaria)
    evolucion!: EvolucionSanitaria;

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(10)
    @IsUUID('all', { each: true })
    archivoIds?: string[];
}
