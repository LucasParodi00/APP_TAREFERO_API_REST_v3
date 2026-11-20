import { IsString, IsNotEmpty, MaxLength, IsObject } from 'class-validator';

export class DelimitarLoteDto {
    @IsObject()
    @IsNotEmpty()
    delimitacion!: unknown;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    motivo!: string;
}
