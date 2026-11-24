import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { randomUUID } from 'crypto';
import {
    RegistrarImplantacionDto,
    FinalizarImplantacionDto,
    PrepararCampanaDto,
    AmpliarAlcanceCampanaDto,
    CerrarCampanaDto,
    ReabrirCampanaDto,
    FinalizarCicloProductivoDto,
    ResolverContextoProductivoDto,
} from '../../presentacion/dtos';

describe('T12 — DTOs con validación class-validator para Implantaciones, Campañas y Ciclos', () => {
    describe('RegistrarImplantacionDto', () => {
        it('valida exitosamente un DTO correcto', async () => {
            const plain = {
                loteId: randomUUID(),
                cultivoId: randomUUID(),
                superficieHectareas: 12.5,
                sector: 'Sector 1',
                fechaImplantacion: '2026-03-01',
            };
            const dto = plainToInstance(RegistrarImplantacionDto, plain);
            const errors = await validate(dto);
            expect(errors).toHaveLength(0);
        });

        it('falla si la superficie es negativa o no numérica', async () => {
            const plain = {
                loteId: randomUUID(),
                cultivoId: randomUUID(),
                superficieHectareas: -5,
                fechaImplantacion: '2026-03-01',
            };
            const dto = plainToInstance(RegistrarImplantacionDto, plain);
            const errors = await validate(dto);
            expect(errors.length).toBeGreaterThan(0);
            expect(errors.some((e) => e.property === 'superficieHectareas')).toBe(true);
        });

        it('falla si la fecha de implantación no cumple formato YYYY-MM-DD', async () => {
            const plain = {
                loteId: randomUUID(),
                cultivoId: randomUUID(),
                superficieHectareas: 10,
                fechaImplantacion: '01/03/2026',
            };
            const dto = plainToInstance(RegistrarImplantacionDto, plain);
            const errors = await validate(dto);
            expect(errors.some((e) => e.property === 'fechaImplantacion')).toBe(true);
        });
    });

    describe('PrepararCampanaDto y Alcances', () => {
        it('valida exitosamente una campaña con alcances iniciales anidados', async () => {
            const plain = {
                nombre: 'Campaña 2026/2027',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
                alcances: [
                    {
                        loteId: randomUUID(),
                        implantacionId: randomUUID(),
                    },
                ],
            };
            const dto = plainToInstance(PrepararCampanaDto, plain);
            const errors = await validate(dto);
            expect(errors).toHaveLength(0);
        });

        it('falla si el nombre es vacío', async () => {
            const plain = {
                nombre: '',
                fechaInicio: '2026-06-01',
                fechaFinTentativa: '2027-05-31',
            };
            const dto = plainToInstance(PrepararCampanaDto, plain);
            const errors = await validate(dto);
            expect(errors.some((e) => e.property === 'nombre')).toBe(true);
        });
    });

    describe('FinalizarCicloProductivoDto y ResolverContextoProductivoDto', () => {
        it('valida finalizar ciclo correctamente', async () => {
            const plain = {
                fechaFin: '2026-11-30',
                motivo: 'Fin de zafra',
            };
            const dto = plainToInstance(FinalizarCicloProductivoDto, plain);
            const errors = await validate(dto);
            expect(errors).toHaveLength(0);
        });

        it('valida resolver contexto con loteId y fecha', async () => {
            const plain = {
                loteId: randomUUID(),
                fecha: '2026-07-01',
                destinoPerfil: 'COSECHA',
            };
            const dto = plainToInstance(ResolverContextoProductivoDto, plain);
            const errors = await validate(dto);
            expect(errors).toHaveLength(0);
        });
    });
});
