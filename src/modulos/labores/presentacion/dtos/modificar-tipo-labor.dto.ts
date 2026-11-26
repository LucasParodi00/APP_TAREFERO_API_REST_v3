import { IsNotEmpty, IsString, MaxLength, IsOptional, IsArray, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoContextoRequerido } from '../../dominio/enumeraciones';
import { SolicitudMagnitudTipoLaborHttpDto } from './crear-tipo-labor.dto';

export class SolicitudModificarTipoLaborHttpDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string | null;

    @IsArray()
    @IsEnum(TipoContextoRequerido, { each: true })
    contextosRequeridos!: TipoContextoRequerido[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SolicitudMagnitudTipoLaborHttpDto)
    magnitudes!: SolicitudMagnitudTipoLaborHttpDto[];
}
