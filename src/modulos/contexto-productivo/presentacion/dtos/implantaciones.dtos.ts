import { IsNotEmpty, IsOptional, IsString, IsUUID, IsNumber, IsPositive, Max, MaxLength, Matches, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoImplantacion } from '../../dominio/enumeraciones';

export class RegistrarImplantacionDto {
    @IsNotEmpty()
    @IsUUID()
    loteId!: string;

    @IsNotEmpty()
    @IsUUID()
    cultivoId!: string;

    @IsOptional()
    @IsUUID()
    variedadId?: string;

    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    @Max(1000000)
    superficieHectareas!: number;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    sector?: string;

    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de implantación debe tener formato YYYY-MM-DD.',
    })
    fechaImplantacion!: string;
}

export class FinalizarImplantacionDto {
    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de finalización debe tener formato YYYY-MM-DD.',
    })
    fechaFinalizacion!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    motivo?: string;
}

export class ListarImplantacionesDto {
    @IsOptional()
    @IsUUID()
    loteId?: string;

    @IsOptional()
    @IsUUID()
    cultivoId?: string;

    @IsOptional()
    @IsEnum(EstadoImplantacion)
    estado?: EstadoImplantacion;
}
