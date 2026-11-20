import { IsArray, IsBoolean, IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class HabilitarAccesoEmpleadoDto {
    @IsNotEmpty()
    @IsEmail()
    @MaxLength(254)
    correoAcceso!: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(8)
    @MaxLength(128)
    contrasenia!: string;

    @IsBoolean()
    accesoWeb!: boolean;

    @IsBoolean()
    accesoMovil!: boolean;

    @IsArray()
    @IsString({ each: true })
    roles!: string[];
}
