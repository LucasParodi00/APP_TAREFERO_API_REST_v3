import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class InactivarEmpleadoDto {
    @IsNotEmpty()
    @IsString()
    fechaFin!: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(1000)
    motivoFin!: string;
}
