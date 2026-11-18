/* eslint-disable @typescript-eslint/unbound-method */
import { DataSource, EntityManager } from 'typeorm';
import { EjecutorIdempotenteTypeOrm, UnidadTransaccionalTypeOrm } from '../../infraestructura';
import { ClaveIdempotencia, HuellaSolicitud, ErrorConflictoIdempotencia, ErrorOperacionIdempotenteEnCurso } from '../../dominio';

describe('Infraestructura Común — EjecutorIdempotenteTypeOrm (T05)', () => {
    let mockEntityManager: jest.Mocked<EntityManager>;
    let mockDataSource: jest.Mocked<DataSource>;
    let unidadTransaccional: UnidadTransaccionalTypeOrm;
    let ejecutor: EjecutorIdempotenteTypeOrm;

    beforeEach(() => {
        mockEntityManager = {
            query: jest.fn(),
        } as unknown as jest.Mocked<EntityManager>;

        mockDataSource = {
            manager: mockEntityManager,
            transaction: jest.fn().mockImplementation(async (cb: (em: EntityManager) => Promise<unknown>) => {
                return await cb(mockEntityManager);
            }),
        } as unknown as jest.Mocked<DataSource>;

        unidadTransaccional = new UnidadTransaccionalTypeOrm(mockDataSource);
        ejecutor = new EjecutorIdempotenteTypeOrm(mockDataSource, unidadTransaccional);
    });

    it('debe ejecutar directamente la operación funcional si no se proporciona clave de idempotencia', async () => {
        let ejecutado = false;
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/prueba',
        });

        const res = await ejecutor.ejecutar({
            huella,
            operacionEstable: 'prueba.crear',
            actorId: 'usr-1',
            operacion: async () => {
                await Promise.resolve();
                ejecutado = true;
                return { exito: true };
            },
        });

        expect(res.datos).toEqual({ exito: true });
        expect(res.fueRepetido).toBe(false);
        expect(ejecutado).toBe(true);
        expect(mockEntityManager.query).not.toHaveBeenCalled();
    });

    it('debe registrar en EN_PROCESO, ejecutar la operación funcional y actualizar a CONFIRMADO', async () => {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/chacras',
            cuerpo: { nombre: 'Chacra Sur' },
        });
        const clave = new ClaveIdempotencia('idemp-1234');

        // Simular que no existe registro previo (array vacío)
        mockEntityManager.query.mockResolvedValueOnce([]); // SELECT FOR UPDATE
        mockEntityManager.query.mockResolvedValueOnce([]); // INSERT EN_PROCESO
        mockEntityManager.query.mockResolvedValueOnce([]); // UPDATE CONFIRMADO

        const res = await ejecutor.ejecutar({
            clave,
            huella,
            operacionEstable: 'territorio.registrar-chacra',
            actorId: 'usr-admin',
            empresaId: 'emp-001',
            operacion: async () => {
                await Promise.resolve();
                return { id: 'chacra-uuid-1', nombre: 'Chacra Sur' };
            },
        });

        expect(res.fueRepetido).toBe(false);
        expect(res.datos).toEqual({
            id: 'chacra-uuid-1',
            nombre: 'Chacra Sur',
        });
        expect(mockEntityManager.query).toHaveBeenCalledTimes(3);
    });

    it('debe devolver la respuesta almacenada si el registro ya está CONFIRMADO con la misma huella (replay)', async () => {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/chacras',
            cuerpo: { nombre: 'Chacra Sur' },
        });
        const clave = new ClaveIdempotencia('idemp-1234');

        // Simular registro existente y confirmado
        mockEntityManager.query.mockResolvedValueOnce([
            {
                id: 'id-reg-01',
                huella: huella.valor,
                estado: 'CONFIRMADO',
                codigo_estado: 201,
                cuerpo_respuesta: {
                    id: 'chacra-uuid-1',
                    nombre: 'Chacra Sur',
                },
                cabeceras_respuesta: { 'content-type': 'application/json' },
                creado_en: new Date(),
                expira_en: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
            },
        ]);

        let callbackLlamado = false;
        const res = await ejecutor.ejecutar({
            clave,
            huella,
            operacionEstable: 'territorio.registrar-chacra',
            actorId: 'usr-admin',
            empresaId: 'emp-001',
            operacion: async () => {
                await Promise.resolve();
                callbackLlamado = true;
                return { id: 'otra-cosa' };
            },
        });

        expect(res.fueRepetido).toBe(true);
        expect(res.datos).toEqual({
            id: 'chacra-uuid-1',
            nombre: 'Chacra Sur',
        });
        expect(callbackLlamado).toBe(false); // No volvió a ejecutar la lógica funcional
    });

    it('debe lanzar ErrorConflictoIdempotencia si existe la clave pero con distinta huella', async () => {
        const huellaNueva = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/chacras',
            cuerpo: { nombre: 'Carga Distinta' },
        });
        const clave = new ClaveIdempotencia('idemp-1234');

        mockEntityManager.query.mockResolvedValueOnce([
            {
                id: 'id-reg-01',
                huella: 'huella_distinta_previa_64_caracteres_hexadecimales_1234567890abcdef',
                estado: 'CONFIRMADO',
            },
        ]);

        await expect(
            ejecutor.ejecutar({
                clave,
                huella: huellaNueva,
                operacionEstable: 'territorio.registrar-chacra',
                actorId: 'usr-admin',
                operacion: async () => {
                    await Promise.resolve();
                    return {};
                },
            }),
        ).rejects.toThrow(ErrorConflictoIdempotencia);
    });

    it('debe lanzar ErrorOperacionIdempotenteEnCurso si el registro está en estado EN_PROCESO', async () => {
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/chacras',
        });
        const clave = new ClaveIdempotencia('idemp-1234');

        mockEntityManager.query.mockResolvedValueOnce([
            {
                id: 'id-reg-01',
                huella: huella.valor,
                estado: 'EN_PROCESO',
            },
        ]);

        await expect(
            ejecutor.ejecutar({
                clave,
                huella,
                operacionEstable: 'territorio.registrar-chacra',
                actorId: 'usr-admin',
                operacion: async () => {
                    await Promise.resolve();
                    return {};
                },
            }),
        ).rejects.toThrow(ErrorOperacionIdempotenteEnCurso);
    });
});
