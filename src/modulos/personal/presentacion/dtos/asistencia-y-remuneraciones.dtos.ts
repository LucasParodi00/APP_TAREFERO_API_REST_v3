import {
    IsUUID,
    IsDateString,
    IsEnum,
    IsOptional,
    IsBoolean,
    IsArray,
    ValidateNested,
    IsString,
    MinLength,
    MaxLength,
    Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ModalidadRemuneracion, ResultadoAsistencia, TipoComponenteDevengo } from '../../dominio/enumeraciones';

export class IntervaloDto {
    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    ingreso!: string;

    @IsString()
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    egreso!: string;
}

export class DineroDto {
    @IsString()
    monto!: string;

    @IsString()
    @MinLength(3)
    @MaxLength(3)
    moneda!: string;
}

export class RegistrarAsistenciaDto {
    @IsUUID()
    empleadoId!: string;

    @IsDateString()
    fecha!: string;

    @IsEnum(ResultadoAsistencia)
    resultado!: ResultadoAsistencia;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => IntervaloDto)
    intervalos?: IntervaloDto[];

    @IsOptional()
    @IsBoolean()
    confirmar?: boolean;
}

export class CorregirAsistenciaDto {
    @IsEnum(ResultadoAsistencia)
    nuevoResultado!: ResultadoAsistencia;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => IntervaloDto)
    nuevosIntervalos!: IntervaloDto[];

    @IsString()
    @MinLength(1)
    @MaxLength(1000)
    motivo!: string;
}

export class ConfigurarModalidadBaseDto {
    @IsEnum(ModalidadRemuneracion)
    modalidad!: ModalidadRemuneracion;

    @IsOptional()
    @ValidateNested()
    @Type(() => DineroDto)
    montoBase?: DineroDto | null;
}

export class ConfigurarTarifaVariableDto {
    @IsOptional()
    @IsUUID()
    tarifaId?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(200)
    concepto?: string;

    @IsOptional()
    @IsEnum(TipoComponenteDevengo)
    tipoComponente?: TipoComponenteDevengo;

    @IsOptional()
    @ValidateNested()
    @Type(() => DineroDto)
    valorUnitario?: DineroDto;

    @IsOptional()
    @IsString()
    unidadMedida?: string;

    @IsOptional()
    @IsDateString()
    vigenteDesde?: string;

    @IsOptional()
    @IsDateString()
    vigenteHasta?: string;

    @IsOptional()
    @IsBoolean()
    desactivar?: boolean;
}

export class CalcularDevengoBrutoDto {
    @IsString()
    @Matches(/^\d{4}-\d{2}$/)
    periodo!: string;
}
