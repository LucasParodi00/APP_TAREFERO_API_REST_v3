import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsUUID,
    IsInt,
    Min,
    MaxLength,
    Matches,
    IsEnum,
    IsArray,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoCampana } from '../../dominio/enumeraciones';

export class AlcanceInicialDto {
    @IsNotEmpty()
    @IsUUID()
    loteId!: string;

    @IsOptional()
    @IsUUID()
    implantacionId?: string;
}

export class PrepararCampanaDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    nombre!: string;

    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de inicio debe tener formato YYYY-MM-DD.',
    })
    fechaInicio!: string;

    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de finalización tentativa debe tener formato YYYY-MM-DD.',
    })
    fechaFinTentativa!: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AlcanceInicialDto)
    alcances?: AlcanceInicialDto[];
}

export class AmpliarAlcanceCampanaDto {
    @IsNotEmpty()
    @IsUUID()
    loteId!: string;

    @IsOptional()
    @IsUUID()
    implantacionId?: string;

    @IsOptional()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de ampliación debe tener formato YYYY-MM-DD.',
    })
    fechaAmpliacion?: string;
}

export class CerrarCampanaDto {
    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de cierre debe tener formato YYYY-MM-DD.',
    })
    fechaCierre!: string;
}

export class ReabrirCampanaDto {
    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    motivo!: string;
}

export class ListarCampanasDto {
    @IsOptional()
    @IsEnum(EstadoCampana)
    estado?: EstadoCampana;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1900)
    anio?: number;
}
