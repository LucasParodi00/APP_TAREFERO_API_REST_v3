import { Test, TestingModule } from '@nestjs/testing';
import { Module, Global } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UNIDAD_TRANSACCIONAL } from '../../../../comun/aplicacion';
import { PersonalModule } from '../../personal.module';
import { ControladorEmpleados, ControladorNovedadesPersonal, ControladorCuadrillas } from '../../presentacion/controladores';
import { VERIFICADOR_EMPLEADO_PUBLICO, VerificadorEmpleadoPublico } from '../../aplicacion/puertos';
import {
    RegistrarEmpleadoCasoDeUso,
    ModificarEmpleadoCasoDeUso,
    InactivarEmpleadoCasoDeUso,
    ReactivarEmpleadoCasoDeUso,
    CrearCuadrillaCasoDeUso,
} from '../../aplicacion/comandos';
import { ConsultarEmpleadoCasoDeUso, ListarEmpleadosCasoDeUso, ListarCuadrillasCasoDeUso } from '../../aplicacion/consultas';

describe('T13 — Composición: PersonalModule (NestJS)', () => {
    let moduleRef: TestingModule;

    beforeEach(async () => {
        const mockDataSource = {
            getRepository: jest.fn().mockReturnValue({
                save: jest.fn(),
                findOne: jest.fn(),
                find: jest.fn(),
                count: jest.fn(),
                createQueryBuilder: jest.fn(),
            }),
        };

        const mockUnidadTransaccional = {
            ejecutarEnTransaccion: jest.fn().mockImplementation((operacion: () => unknown) => operacion()),
        };

        @Global()
        @Module({
            providers: [
                {
                    provide: DataSource,
                    useValue: mockDataSource,
                },
                {
                    provide: UNIDAD_TRANSACCIONAL,
                    useValue: mockUnidadTransaccional,
                },
            ],
            exports: [DataSource, UNIDAD_TRANSACCIONAL],
        })
        class InfraestructuraMockModule {}

        moduleRef = await Test.createTestingModule({
            imports: [InfraestructuraMockModule, PersonalModule],
        }).compile();
    });

    it('instancia los controladores de Personal', () => {
        expect(moduleRef.get(ControladorEmpleados)).toBeInstanceOf(ControladorEmpleados);
        expect(moduleRef.get(ControladorNovedadesPersonal)).toBeInstanceOf(ControladorNovedadesPersonal);
        expect(moduleRef.get(ControladorCuadrillas)).toBeInstanceOf(ControladorCuadrillas);
    });

    it('instancia los casos de uso principales', () => {
        expect(moduleRef.get(RegistrarEmpleadoCasoDeUso)).toBeInstanceOf(RegistrarEmpleadoCasoDeUso);
        expect(moduleRef.get(ModificarEmpleadoCasoDeUso)).toBeInstanceOf(ModificarEmpleadoCasoDeUso);
        expect(moduleRef.get(InactivarEmpleadoCasoDeUso)).toBeInstanceOf(InactivarEmpleadoCasoDeUso);
        expect(moduleRef.get(ReactivarEmpleadoCasoDeUso)).toBeInstanceOf(ReactivarEmpleadoCasoDeUso);
        expect(moduleRef.get(ConsultarEmpleadoCasoDeUso)).toBeInstanceOf(ConsultarEmpleadoCasoDeUso);
        expect(moduleRef.get(ListarEmpleadosCasoDeUso)).toBeInstanceOf(ListarEmpleadosCasoDeUso);
        expect(moduleRef.get(CrearCuadrillaCasoDeUso)).toBeInstanceOf(CrearCuadrillaCasoDeUso);
        expect(moduleRef.get(ListarCuadrillasCasoDeUso)).toBeInstanceOf(ListarCuadrillasCasoDeUso);
    });

    it('exporta el contrato público VERIFICADOR_EMPLEADO_PUBLICO para consumo de ACC', () => {
        const verificadorPublico = moduleRef.get<VerificadorEmpleadoPublico>(VERIFICADOR_EMPLEADO_PUBLICO);
        expect(verificadorPublico).toBeDefined();
        expect(typeof verificadorPublico.verificarEmpleadoActivo).toBe('function');
        expect(typeof verificadorPublico.obtenerEmpleadoPublico).toBe('function');
    });
});
