import { IsOptional, IsString, MaxLength, MinLength, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { TipoDocumento, GrupoSanguineo, FactorSanguineo } from '../../dominio/enumeraciones';
import { ContactoEmergenciaEntradaDto, LicenciaEmpleadoEntradaDto } from './registrar-empleado.dto';

export class ModificarEmpleadoDto {
    @IsOptional()
    @IsString()
    tipoDocumento?: TipoDocumento;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    detalleTipoDocumento?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(50)
    numeroDocumento?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(150)
    apellido?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(30)
    telefonoContacto?: string;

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
