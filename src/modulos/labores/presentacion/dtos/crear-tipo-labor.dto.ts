import { IsNotEmpty, IsString, MaxLength, IsOptional, IsArray, IsEnum, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoContextoRequerido, TipoMagnitud } from '../../dominio/enumeraciones';

export class SolicitudMagnitudTipoLaborHttpDto {
    @IsNotEmpty()
    @IsEnum(TipoMagnitud)
    magnitud!: TipoMagnitud;

    @IsOptional()
    @IsString()
    unidadId?: string | null;

    @IsBoolean()
    requeridaParaConfirmar!: boolean;

    @IsBoolean()
    permiteAtribucionIndividual!: boolean;
}

export class SolicitudCrearTipoLaborHttpDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(50)
    codigo!: string;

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
