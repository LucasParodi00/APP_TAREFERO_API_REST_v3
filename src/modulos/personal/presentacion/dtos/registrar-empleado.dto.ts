import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoDocumento, GrupoSanguineo, FactorSanguineo } from '../../dominio/enumeraciones';

export class ContactoEmergenciaEntradaDto {
    @IsOptional()
    @IsString()
    id?: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    nombre!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    vinculo!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(30)
    telefono!: string;
}

export class LicenciaEmpleadoEntradaDto {
    @IsOptional()
    @IsString()
    id?: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    tipo!: string;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    numero?: string;

    @IsOptional()
    @IsString()
    emitidaEn?: string;

    @IsOptional()
    @IsString()
    venceEn?: string;

    @IsOptional()
    @IsString()
    archivoId?: string;
}

export class RegistrarEmpleadoDto {
    @IsNotEmpty()
    @IsString()
    tipoDocumento!: TipoDocumento;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    detalleTipoDocumento?: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1)
    @MaxLength(50)
    numeroDocumento!: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    nombre!: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    apellido!: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(1)
    @MaxLength(30)
    telefonoContacto!: string;

    @IsNotEmpty()
    @IsString()
    fechaInicioLaboral!: string;

    @IsOptional()
    @IsString()
    fechaNacimiento?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    domicilio?: string;

    @IsOptional()
    @IsString()
    grupoSanguineo?: GrupoSanguineo;

    @IsOptional()
    @IsString()
    factorSanguineo?: FactorSanguineo;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    especialidad?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    notas?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ContactoEmergenciaEntradaDto)
    contactosEmergencia?: ContactoEmergenciaEntradaDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LicenciaEmpleadoEntradaDto)
    licencias?: LicenciaEmpleadoEntradaDto[];
}
