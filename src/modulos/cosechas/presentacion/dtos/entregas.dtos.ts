import {
    IsNotEmpty,
    IsUUID,
    IsDateString,
    IsNumber,
    Min,
    IsOptional,
    IsString,
    IsArray,
    ValidateNested,
    ArrayMinSize,
    IsEnum,
    IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EstadoEntrega } from '../../dominio/enumeraciones/estado-entrega.enum';

export class SolicitudAlmacenarLineaDto {
    @IsNotEmpty()
    @IsString()
    almacenId!: string;

    @IsNumber()
    @Min(0.0001)
    cantidad!: number;

    @IsOptional()
    @IsDateString()
    fecha?: string;
}

export class SolicitudCrearLineaEntregaDto {
    @IsNotEmpty()
    @IsUUID()
    lineaCosechaId!: string;

    @IsNumber()
    @Min(0.0001)
    cantidadDespachada!: number;
}

export class SolicitudRegistrarEntregaDto {
    @IsNotEmpty()
    @IsString()
    numeroRemito!: string;

    @IsNotEmpty()
    @IsString()
    destinoTerceroId!: string;

    @IsNotEmpty()
    @IsDateString()
    fechaSalida!: string;

    @IsOptional()
    @IsString()
    choferNombre?: string;

    @IsOptional()
    @IsString()
    vehiculoPatente?: string;

    @IsOptional()
    @IsString()
    transportistaTerceroId?: string;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => SolicitudCrearLineaEntregaDto)
    lineas!: SolicitudCrearLineaEntregaDto[];
}

export class SolicitudRecepcionConciliacionDto {
    @IsNotEmpty()
    @IsDateString()
    fechaRecepcion!: string;

    @IsNumber()
    @Min(0)
    cantidadAceptada!: number;

    @IsOptional()
    @IsString()
    motivoDiferencia?: string;

    @IsOptional()
    @IsString()
    ticketDestinoArchivoId?: string;
}

export class ConsultaListarEntregasDto {
    @IsOptional()
    @IsString()
    destinoTerceroId?: string;

    @IsOptional()
    @IsEnum(EstadoEntrega)
    estado?: EstadoEntrega;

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
}
