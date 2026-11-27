import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    IsEnum,
    IsBoolean,
    IsArray,
    ValidateNested,
    MaxLength,
    Matches,
    IsInt,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AlcancePerfil, DestinoCampoPerfil, TipoCampoPerfil } from '../../dominio/enumeraciones';

export class CampoPerfilEntradaDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(50)
    @Matches(/^[A-Z0-9_]+$/, {
        message: 'El código del campo debe contener solo mayúsculas, números y guiones bajos.',
    })
    codigo!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;

    @IsNotEmpty()
    @IsEnum(DestinoCampoPerfil)
    destino!: DestinoCampoPerfil;

    @IsNotEmpty()
    @IsEnum(TipoCampoPerfil)
    tipo!: TipoCampoPerfil;

    @IsNotEmpty()
    @IsBoolean()
    requerido!: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    orden?: number;

    @IsOptional()
    @IsUUID()
    unidadId?: string;

    @IsOptional()
    validaciones?: unknown;
}

export class CrearPerfilDto {
    @IsNotEmpty()
    @IsUUID()
    cultivoId!: string;

    @IsNotEmpty()
    @IsEnum(AlcancePerfil)
    alcance!: AlcancePerfil;

    @IsOptional()
    @IsUUID()
    empresaId?: string;

    @IsOptional()
    @IsUUID()
    loteId?: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    nombre!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    descripcion?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CampoPerfilEntradaDto)
    campos?: CampoPerfilEntradaDto[];
}

export class CrearVersionPerfilDto {
    @IsOptional()
    @IsUUID()
    versionPadreId?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CampoPerfilEntradaDto)
    campos?: CampoPerfilEntradaDto[];
}

export class ModificarBorradorDto {
    @IsNotEmpty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CampoPerfilEntradaDto)
    campos!: CampoPerfilEntradaDto[];
}

export class ListarPerfilesDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limite?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    desplazamiento?: number;

    @IsOptional()
    @IsUUID()
    cultivoId?: string;

    @IsOptional()
    @IsEnum(AlcancePerfil)
    alcance?: AlcancePerfil;

    @IsOptional()
    @IsUUID()
    empresaId?: string;

    @IsOptional()
    @IsUUID()
    loteId?: string;
}
