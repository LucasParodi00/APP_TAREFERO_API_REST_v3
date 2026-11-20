import { IsString, IsNotEmpty, MaxLength, IsOptional } from 'class-validator';

export class ModificarLoteDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre!: string;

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
