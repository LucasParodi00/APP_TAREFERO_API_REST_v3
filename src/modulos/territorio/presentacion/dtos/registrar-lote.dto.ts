import { IsString, IsNotEmpty, MaxLength, IsOptional, IsObject } from 'class-validator';

export class RegistrarLoteDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    codigo!: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre!: string;

    @IsOptional()
    @IsObject()
    delimitacion?: unknown;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    motivoDelimitacion?: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    tipoSuelo?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    sistemaRiego?: string | null;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    notas?: string | null;
}
