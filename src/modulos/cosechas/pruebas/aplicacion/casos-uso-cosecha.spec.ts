import { RegistrarCosechaCasoUso } from '../../aplicacion/casos-uso/registrar-cosecha.caso-uso';
import { RegistrarPesajeCosechaCasoUso } from '../../aplicacion/casos-uso/registrar-pesaje-cosecha.caso-uso';
import { ConsultarCosechasCasoUso } from '../../aplicacion/casos-uso/consultar-cosechas.caso-uso';
import { RepositorioCosechaPuerto } from '../../aplicacion/puertos/repositorio-cosecha.puerto';
import { ConsultaCosechaPuerto, FiltrosListarCosechas } from '../../aplicacion/puertos/consulta-cosecha.puerto';
import { ValidadorTerritorioCosechaPuerto } from '../../aplicacion/puertos/validador-territorio-cosecha.puerto';
import { ValidadorContextoProductivoCosechaPuerto } from '../../aplicacion/puertos/validador-contexto-productivo-cosecha.puerto';
import { ValidadorUnidadCanonicaPuerto } from '../../aplicacion/puertos/validador-unidad-canonica.puerto';
import { Cosecha } from '../../dominio/agregados/cosecha';
import { EstadoCosecha } from '../../dominio/enumeraciones/estado-cosecha.enum';
import { MomentoPesaje } from '../../dominio/enumeraciones/momento-pesaje.enum';
import {
    CosechaDetalleLectura,
    PesajeCosechaLectura,
    ResultadoPaginadoCosechas,
} from '../../aplicacion/modelos-lectura/cosecha.modelos-lectura';
import {
    ErrorContextoAgronomicoInvalidoException,
    ErrorCosechaNoEncontradaException,
    ErrorPesajeInvalidoException,
} from '../../dominio/errores/errores-cosechas';

class RepositorioCosechaEnMemoria implements RepositorioCosechaPuerto {
    public cosechas = new Map<string, Cosecha>();

    async guardar(cosecha: Cosecha): Promise<void> {
        this.cosechas.set(cosecha.id, cosecha);
    }

    async buscarPorId(id: string): Promise<Cosecha | null> {
        return this.cosechas.get(id) ?? null;
    }

    async buscarPorIdYEmpresa(id: string, empresaId: string): Promise<Cosecha | null> {
        const c = this.cosechas.get(id);
        if (c && c.empresaId === empresaId) {
            return c;
        }
        return null;
    }

    async buscarPorLineaId(lineaId: string, empresaId: string): Promise<Cosecha | null> {
        for (const c of this.cosechas.values()) {
            if (c.empresaId === empresaId && c.lineas.some((l) => l.id === lineaId)) {
                return c;
            }
        }
        return null;
    }
}

class ConsultaCosechaEnMemoria implements ConsultaCosechaPuerto {
    constructor(private readonly repo: RepositorioCosechaEnMemoria) {}

    async listarPaginado(filtros: FiltrosListarCosechas): Promise<ResultadoPaginadoCosechas> {
        const lista = Array.from(this.repo.cosechas.values())
            .filter((c) => c.empresaId === filtros.empresaId)
            .map((c) => ({
                id: c.id,
                empresaId: c.empresaId,
                fecha: c.fecha,
                responsableId: c.responsableId,
                chacraId: c.contextoAgronomico.chacraId,
                loteId: c.contextoAgronomico.loteId,
                implantacionId: c.contextoAgronomico.implantacionId,
                cicloProductivoId: c.contextoAgronomico.cicloProductivoId,
                estado: c.estado,
                cantidadTotalLineas: c.lineas.reduce((acc, l) => acc + l.cantidadTotal, 0),
                cantidadDisponibleTotal: c.lineas.reduce((acc, l) => acc + l.cantidadDisponible, 0),
            }));

        return {
            elementos: lista.slice(filtros.desplazamiento, filtros.desplazamiento + filtros.limite),
            total: lista.length,
            limite: filtros.limite,
            desplazamiento: filtros.desplazamiento,
        };
    }

    async obtenerDetallePorId(id: string, empresaId: string): Promise<CosechaDetalleLectura | null> {
        const c = await this.repo.buscarPorIdYEmpresa(id, empresaId);
        if (!c) return null;
        return {
            id: c.id,
            empresaId: c.empresaId,
            fecha: c.fecha,
            responsableId: c.responsableId,
            chacraId: c.contextoAgronomico.chacraId,
            loteId: c.contextoAgronomico.loteId,
            implantacionId: c.contextoAgronomico.implantacionId,
            cicloProductivoId: c.contextoAgronomico.cicloProductivoId,
            laborId: c.contextoAgronomico.laborId,
            estado: c.estado,
            observaciones: c.observaciones,
            lineas: c.lineas.map((l) => ({
                id: l.id,
                cosechaId: l.cosechaId,
                productoId: l.productoId,
                partida: l.partida.valor,
                clasificacion: l.clasificacion,
                cantidadTotal: l.cantidadTotal,
                cantidadDisponible: l.cantidadDisponible,
                cantidadAlmacenada: l.cantidadAlmacenada,
                cantidadDespachada: l.cantidadDespachada,
                unidadId: l.unidad.unidadId,
                unidadCodigo: l.unidad.codigo,
                unidadSimbolo: l.unidad.simbolo,
            })),
            pesajes: c.pesajes.map((p) => ({
                id: p.id,
                cosechaId: p.cosechaId,
                empresaId: p.empresaId,
                fecha: p.fecha,
                pesoBruto: p.pesada.pesoBruto,
                pesoTara: p.pesada.pesoTara,
                pesoNeto: p.pesada.pesoNeto,
                balanza: p.balanza,
                momento: p.momento,
                ticketArchivoId: p.ticketArchivoId,
                observaciones: p.observaciones,
            })),
        };
    }

    async listarPesajes(cosechaId: string, empresaId: string): Promise<PesajeCosechaLectura[]> {
        const detalle = await this.obtenerDetallePorId(cosechaId, empresaId);
        return detalle ? detalle.pesajes : [];
    }
}

class ValidadorTerritorioMock implements ValidadorTerritorioCosechaPuerto {
    public valido = true;
    async validarLoteYChacra(): Promise<void> {
        if (!this.valido) {
            throw new ErrorContextoAgronomicoInvalidoException('El lote o chacra no pertenecen a la empresa.');
        }
    }
}

class ValidadorContextoProductivoMock implements ValidadorContextoProductivoCosechaPuerto {
    public valido = true;
    async validarContextoProductivo(): Promise<void> {
        if (!this.valido) {
            throw new ErrorContextoAgronomicoInvalidoException('La implantación o ciclo no pertenecen al lote o empresa.');
        }
    }
}

class ValidadorUnidadMock implements ValidadorUnidadCanonicaPuerto {
    async obtenerPorId(id: string): Promise<any | null> {
        return {
            id,
            codigo: 'KILOGRAMO',
            simbolo: 'kg',
            magnitud: 'MASA',
        };
    }
    async obtenerPorCodigo(codigo: string): Promise<any | null> {
        return {
            id: '01a20d79-0203-7748-bc3e-c767c59929db',
            codigo,
            simbolo: 'kg',
            magnitud: 'MASA',
        };
    }
}

describe('T04 - Aplicación: Casos de uso de Cosechas (COS-UC-004, COS-UC-005)', () => {
    let repo: RepositorioCosechaEnMemoria;
    let consulta: ConsultaCosechaEnMemoria;
    let valTerritorio: ValidadorTerritorioMock;
    let valContexto: ValidadorContextoProductivoMock;
    let valUnidad: ValidadorUnidadMock;

    let ucRegistrar: RegistrarCosechaCasoUso;
    let ucPesaje: RegistrarPesajeCosechaCasoUso;
    let ucConsulta: ConsultarCosechasCasoUso;

    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const responsableId = '019318b2-570a-7dc3-b8df-d5a2f5f13451';
    const chacraId = '019318b2-570a-7dc3-b8df-d5a2f5f13452';
    const loteId = '019318b2-570a-7dc3-b8df-d5a2f5f13453';
    const implantacionId = '019318b2-570a-7dc3-b8df-d5a2f5f13454';
    const cicloId = '019318b2-570a-7dc3-b8df-d5a2f5f13455';

    beforeEach(() => {
        repo = new RepositorioCosechaEnMemoria();
        consulta = new ConsultaCosechaEnMemoria(repo);
        valTerritorio = new ValidadorTerritorioMock();
        valContexto = new ValidadorContextoProductivoMock();
        valUnidad = new ValidadorUnidadMock();

        ucRegistrar = new RegistrarCosechaCasoUso(repo, consulta, valTerritorio, valContexto, valUnidad);
        ucPesaje = new RegistrarPesajeCosechaCasoUso(repo, consulta);
        ucConsulta = new ConsultarCosechasCasoUso(consulta);
    });

    it('debe registrar una Cosecha agronómica válida con sus líneas y retornar detalle (COS-UC-004)', async () => {
        const resultado = await ucRegistrar.ejecutar({
            empresaId,
            responsableId,
            fecha: new Date('2026-11-25T08:00:00Z'),
            chacraId,
            loteId,
            implantacionId,
            cicloProductivoId: cicloId,
            lineas: [
                {
                    productoId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                    partida: 'PART-2026-001',
                    clasificacion: 'HOJA_VERDE',
                    cantidadTotal: 12000,
                    unidadCodigo: 'KILOGRAMO',
                },
            ],
            observaciones: 'Primera cosecha del ciclo',
        });

        expect(resultado.id).toBeDefined();
        expect(resultado.estado).toBe(EstadoCosecha.CONFIRMADA);
        expect(resultado.lineas.length).toBe(1);
        expect(resultado.lineas[0].cantidadDisponible).toBe(12000);
    });

    it('debe rechazar cosecha si el contexto territorial es inválido', async () => {
        valTerritorio.valido = false;
        await expect(
            ucRegistrar.ejecutar({
                empresaId,
                responsableId,
                fecha: new Date(),
                chacraId,
                loteId,
                implantacionId,
                cicloProductivoId: cicloId,
                lineas: [
                    {
                        productoId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                        partida: 'PART-2026-001',
                        cantidadTotal: 5000,
                        unidadCodigo: 'KILOGRAMO',
                    },
                ],
            }),
        ).rejects.toThrow(ErrorContextoAgronomicoInvalidoException);
    });

    it('debe registrar un pesaje inmutable calculando el peso neto (COS-UC-005)', async () => {
        const cosecha = await ucRegistrar.ejecutar({
            empresaId,
            responsableId,
            fecha: new Date('2026-11-25T08:00:00Z'),
            chacraId,
            loteId,
            implantacionId,
            cicloProductivoId: cicloId,
            lineas: [
                {
                    productoId: '019318b2-570a-7dc3-b8df-d5a2f5f13460',
                    partida: 'PART-2026-001',
                    cantidadTotal: 12000,
                    unidadCodigo: 'KILOGRAMO',
                },
            ],
        });

        const pesaje = await ucPesaje.ejecutar({
            cosechaId: cosecha.id,
            empresaId,
            pesoBruto: 16000,
            pesoTara: 4000,
            balanza: 'Báscula Campo 1',
            momento: MomentoPesaje.ORIGEN,
            fecha: new Date('2026-11-25T09:30:00Z'),
        });

        expect(pesaje.pesoNeto).toBe(12000);
        expect(pesaje.momento).toBe(MomentoPesaje.ORIGEN);

        const pesajesListados = await ucConsulta.listarPesajes(cosecha.id, empresaId);
        expect(pesajesListados.length).toBe(1);
        expect(pesajesListados[0].pesoNeto).toBe(12000);
    });

    it('debe rechazar pesaje si la cosecha no existe', async () => {
        await expect(
            ucPesaje.ejecutar({
                cosechaId: '019318b2-570a-7dc3-b8df-d5a2f5f19999',
                empresaId,
                pesoBruto: 10000,
                pesoTara: 2000,
                balanza: 'Báscula',
                momento: MomentoPesaje.ORIGEN,
                fecha: new Date(),
            }),
        ).rejects.toThrow(ErrorCosechaNoEncontradaException);
    });
});
