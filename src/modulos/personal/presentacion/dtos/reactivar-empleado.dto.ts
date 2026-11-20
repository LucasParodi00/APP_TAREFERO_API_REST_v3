import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class ReactivarEmpleadoDto {
    @IsNotEmpty()
    @IsString()
    fechaReingreso!: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    motivo?: string;
}
