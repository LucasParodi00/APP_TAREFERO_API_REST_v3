import { DataSource } from 'typeorm';
import { crearOpcionesDataSource, UnidadTransaccionalTypeOrm, EjecutorIdempotenteTypeOrm } from '../../infraestructura';
import { ClaveIdempotencia, HuellaSolicitud, ErrorConflictoIdempotencia } from '../../dominio';
import { HabilitarExtensionPostgis1731450000000 } from '../../../../migraciones/comun/1731450000000-HabilitarExtensionPostgis';
import { CrearTablaRegistrosIdempotencia1731450001000 } from '../../../../migraciones/comun/1731450001000-CrearTablaRegistrosIdempotencia';

interface FilaNegocio {
    id: number;
    valor: string;
}

describe('Integración Real — EjecutorIdempotente con PostgreSQL (T07)', () => {
    let dataSource: DataSource;
    let unidadTransaccional: UnidadTransaccionalTypeOrm;
    let ejecutor: EjecutorIdempotenteTypeOrm;

    beforeAll(async () => {
        const opciones = crearOpcionesDataSource({
            host: process.env.DB_HOST ?? 'localhost',
            port: Number(process.env.DB_PORT ?? 5432),
            username: process.env.DB_USER ?? 'postgres',
            password: process.env.DB_PASSWORD ?? 'root',
            database: process.env.DB_NAME ?? 'postgres',
            migrations: [HabilitarExtensionPostgis1731450000000, CrearTablaRegistrosIdempotencia1731450001000],
            logging: false,
        });

        dataSource = new DataSource(opciones);
        await dataSource.initialize();
        await dataSource.runMigrations();

        unidadTransaccional = new UnidadTransaccionalTypeOrm(dataSource);
        ejecutor = new EjecutorIdempotenteTypeOrm(dataSource, unidadTransaccional);

        // Crear tabla auxiliar de negocio de prueba
        await dataSource.query('CREATE TABLE IF NOT EXISTS prueba_negocio_idemp (id INT PRIMARY KEY, valor TEXT);');
    });

    afterAll(async () => {
        if (dataSource?.isInitialized) {
            await dataSource.query('DROP TABLE IF EXISTS prueba_negocio_idemp;');
            await dataSource.destroy();
        }
    });

    beforeEach(async () => {
        await dataSource.query('DELETE FROM prueba_negocio_idemp;');
        await dataSource.query('DELETE FROM registros_idempotencia;');
    });

    it('debe persistir el cambio funcional y la respuesta idempotente atómicamente', async () => {
        const clave = new ClaveIdempotencia('req-integracion-001');
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
            cuerpo: { id: 1, valor: 'registro inicial' },
        });

        const respuesta = await ejecutor.ejecutar({
            clave,
            huella,
            operacionEstable: 'negocio.crear',
            actorId: 'actor-test',
            empresaId: '019313ea-1111-7000-8000-000000000001',
            operacion: async () => {
                const em = unidadTransaccional.obtenerEntityManager();
                await em.query('INSERT INTO prueba_negocio_idemp (id, valor) VALUES ($1, $2);', [1, 'registro inicial']);
                return { id: 1, estado: 'creado' };
            },
        });

        expect(respuesta.fueRepetido).toBe(false);
        expect(respuesta.datos).toEqual({ id: 1, estado: 'creado' });

        // Verificar que el registro de negocio existe en la BD
        const filasNegocio = await dataSource.query<FilaNegocio[]>('SELECT * FROM prueba_negocio_idemp WHERE id = 1;');
        expect(filasNegocio.length).toBe(1);
        expect(filasNegocio[0].valor).toBe('registro inicial');
    });

    it('debe realizar replay devolviendo la respuesta almacenada sin re-ejecutar la lógica de negocio', async () => {
        const clave = new ClaveIdempotencia('req-integracion-002');
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
            cuerpo: { id: 2, valor: 'registro replay' },
        });

        let vecesEjecutado = 0;
        const ejecutarOperacion = () =>
            ejecutor.ejecutar({
                clave,
                huella,
                operacionEstable: 'negocio.crear',
                actorId: 'actor-test',
                operacion: async () => {
                    vecesEjecutado++;
                    const em = unidadTransaccional.obtenerEntityManager();
                    await em.query('INSERT INTO prueba_negocio_idemp (id, valor) VALUES ($1, $2);', [2, 'registro replay']);
                    return { id: 2, estado: 'creado' };
                },
            });

        // Primera llamada
        const res1 = await ejecutarOperacion();
        expect(res1.fueRepetido).toBe(false);
        expect(vecesEjecutado).toBe(1);

        // Segunda llamada idéntica (reintento)
        const res2 = await ejecutarOperacion();
        expect(res2.fueRepetido).toBe(true);
        expect(res2.datos).toEqual({ id: 2, estado: 'creado' });
        expect(vecesEjecutado).toBe(1); // No volvió a llamar al callback
    });

    it('debe rechazar con ErrorConflictoIdempotencia si se reintenta con diferente payload', async () => {
        const clave = new ClaveIdempotencia('req-integracion-003');
        const huellaA = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
            cuerpo: { payload: 'version A' },
        });
        const huellaB = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
            cuerpo: { payload: 'version B' },
        });

        // Primera llamada exitosa
        await ejecutor.ejecutar({
            clave,
            huella: huellaA,
            operacionEstable: 'negocio.crear',
            actorId: 'actor-test',
            operacion: async () => {
                await Promise.resolve();
                return { resultado: 'A' };
            },
        });

        // Segunda llamada con misma clave pero distinta huella
        await expect(
            ejecutor.ejecutar({
                clave,
                huella: huellaB,
                operacionEstable: 'negocio.crear',
                actorId: 'actor-test',
                operacion: async () => {
                    await Promise.resolve();
                    return { resultado: 'B' };
                },
            }),
        ).rejects.toThrow(ErrorConflictoIdempotencia);
    });

    it('debe revertir atómicamente la reserva y los cambios de negocio si la operación falla', async () => {
        const clave = new ClaveIdempotencia('req-integracion-004');
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
            cuerpo: { id: 4, valor: 'va a fallar' },
        });

        const intento = ejecutor.ejecutar({
            clave,
            huella,
            operacionEstable: 'negocio.crear',
            actorId: 'actor-test',
            operacion: async () => {
                const em = unidadTransaccional.obtenerEntityManager();
                await em.query('INSERT INTO prueba_negocio_idemp (id, valor) VALUES ($1, $2);', [4, 'no debe quedar']);
                throw new Error('Fallo intencional de negocio');
            },
        });

        await expect(intento).rejects.toThrow('Fallo intencional de negocio');

        // Verificar rollback de negocio
        const filasNegocio = await dataSource.query<FilaNegocio[]>('SELECT * FROM prueba_negocio_idemp WHERE id = 4;');
        expect(filasNegocio.length).toBe(0);

        // Verificar que no quedó ningún registro huérfano en registros_idempotencia
        const filasIdemp = await dataSource.query<unknown[]>(
            "SELECT * FROM registros_idempotencia WHERE clave = 'req-integracion-004';",
        );
        expect(filasIdemp.length).toBe(0);
    });

    it('debe limpiar únicamente registros expirados en estado CONFIRMADO', async () => {
        const clave = new ClaveIdempotencia('req-integracion-005');
        const huella = HuellaSolicitud.calcular({
            metodo: 'POST',
            ruta: '/negocio',
        });

        // Ejecutar exitosamente
        await ejecutor.ejecutar({
            clave,
            huella,
            operacionEstable: 'negocio.crear',
            actorId: 'actor-test',
            operacion: async () => {
                await Promise.resolve();
                return { ok: true };
            },
        });

        // Forzar expira_en al pasado para simular expiración
        await dataSource.query(
            "UPDATE registros_idempotencia SET expira_en = NOW() - INTERVAL '1 day' WHERE clave = 'req-integracion-005';",
        );

        const eliminados = await ejecutor.limpiarExpirados(100);
        expect(eliminados).toBe(1);

        const despues = await dataSource.query<unknown[]>(
            "SELECT * FROM registros_idempotencia WHERE clave = 'req-integracion-005';",
        );
        expect(despues.length).toBe(0);
    });
});
