import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, Matches } from 'class-validator';

export class FinalizarCicloProductivoDto {
    @IsNotEmpty()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha de finalización debe tener formato YYYY-MM-DD.',
    })
    fechaFin!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    motivo?: string;
}

export class ResolverContextoProductivoDto {
    @IsOptional()
    @IsUUID()
    loteId?: string;

    @IsOptional()
    @IsUUID()
    implantacionId?: string;

    @IsOptional()
    @IsUUID()
    cicloId?: string;

    @IsOptional()
    @IsString()
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'La fecha debe tener formato YYYY-MM-DD.',
    })
    fecha?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    destinoPerfil?: string;
}
