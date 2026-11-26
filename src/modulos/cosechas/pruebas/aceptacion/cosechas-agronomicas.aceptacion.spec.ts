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
import { ErrorContextoAgronomicoInvalidoException, ErrorPesajeInvalidoException } from '../../dominio/errores/errores-cosechas';

class RepositorioCosechaAceptacion implements RepositorioCosechaPuerto {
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

class ConsultaCosechaAceptacion implements ConsultaCosechaPuerto {
    constructor(private readonly repo: RepositorioCosechaAceptacion) {}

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

class ValidadorTerritorioAceptacion implements ValidadorTerritorioCosechaPuerto {
    public lotesValidos = new Set<string>();

    async validarLoteYChacra(loteId: string, chacraId: string, empresaId: string): Promise<void> {
        const key = `${empresaId}:${chacraId}:${loteId}`;
        if (!this.lotesValidos.has(key)) {
            throw new ErrorContextoAgronomicoInvalidoException('El lote o chacra no pertenecen a la empresa.');
        }
    }
}

class ValidadorContextoProductivoAceptacion implements ValidadorContextoProductivoCosechaPuerto {
    public contextosValidos = new Set<string>();

    async validarContextoProductivo(
        implantacionId: string,
        cicloProductivoId: string,
        loteId: string,
        empresaId: string,
    ): Promise<void> {
        const key = `${empresaId}:${loteId}:${implantacionId}:${cicloProductivoId}`;
        if (!this.contextosValidos.has(key)) {
            throw new ErrorContextoAgronomicoInvalidoException('El contexto de cultivo no coincide con el lote o empresa.');
        }
    }
}

class ValidadorUnidadAceptacion implements ValidadorUnidadCanonicaPuerto {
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

describe('T09 - Pruebas de Aceptación E2E Agronómicas y Pesajes (COS-UC-004, COS-UC-005)', () => {
    let repo: RepositorioCosechaAceptacion;
    let consulta: ConsultaCosechaAceptacion;
    let valTerritorio: ValidadorTerritorioAceptacion;
    let valContexto: ValidadorContextoProductivoAceptacion;
    let valUnidad: ValidadorUnidadAceptacion;

    let ucRegistrar: RegistrarCosechaCasoUso;
    let ucPesaje: RegistrarPesajeCosechaCasoUso;
    let ucConsulta: ConsultarCosechasCasoUso;

    const empresaId = '019318b2-570a-7dc3-b8df-d5a2f5f13450';
    const responsableId = '019318b2-570a-7dc3-b8df-d5a2f5f13451';
    const chacraId = '019318b2-570a-7dc3-b8df-d5a2f5f13452';
    const loteId = '019318b2-570a-7dc3-b8df-d5a2f5f13453';
    const implantacionId = '019318b2-570a-7dc3-b8df-d5a2f5f13454';
    const cicloId = '019318b2-570a-7dc3-b8df-d5a2f5f13455';
    const productoYerbaId = '019318b2-570a-7dc3-b8df-d5a2f5f13456';
    const unidadKgId = '01a20d79-0203-7748-bc3e-c767c59929db';

    beforeEach(() => {
        repo = new RepositorioCosechaAceptacion();
        consulta = new ConsultaCosechaAceptacion(repo);
        valTerritorio = new ValidadorTerritorioAceptacion();
        valContexto = new ValidadorContextoProductivoAceptacion();
        valUnidad = new ValidadorUnidadAceptacion();

        valTerritorio.lotesValidos.add(`${empresaId}:${chacraId}:${loteId}`);
        valContexto.contextosValidos.add(`${empresaId}:${loteId}:${implantacionId}:${cicloId}`);

        ucRegistrar = new RegistrarCosechaCasoUso(repo, consulta, valTerritorio, valContexto, valUnidad);
        ucPesaje = new RegistrarPesajeCosechaCasoUso(repo, consulta);
        ucConsulta = new ConsultarCosechasCasoUso(consulta);
    });

    /**
     * @COS-UC-004 @AC-01
     * Escenario: Registro exitoso de cosecha con líneas de producto y cálculo de cantidad disponible inicial
     */
    it('@COS-UC-004 @AC-01 Registro exitoso de cosecha con líneas de producto y cantidad disponible inicial', async () => {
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
                    productoId: productoYerbaId,
                    partida: 'PART-YERBA-01',
                    clasificacion: 'HOJA_VERDE',
                    cantidadTotal: 15000,
                    unidadId: unidadKgId,
                },
            ],
            observaciones: 'Cosecha de hoja verde lote 1',
        });

        expect(resultado.id).toBeDefined();
        expect(resultado.estado).toBe(EstadoCosecha.CONFIRMADA);
        expect(resultado.lineas.length).toBe(1);
        expect(resultado.lineas[0].cantidadTotal).toBe(15000);
        expect(resultado.lineas[0].cantidadDisponible).toBe(15000);
        expect(resultado.lineas[0].cantidadAlmacenada).toBe(0);
        expect(resultado.lineas[0].cantidadDespachada).toBe(0);
    });

    /**
     * @COS-UC-004 @AC-02
     * Escenario: Rechazo de cosecha con contexto territorial o agronómico inválido
     */
    it('@COS-UC-004 @AC-02 Rechazo de cosecha con contexto territorial o agronómico inválido (COS-BR-006)', async () => {
        const loteAjeno = '019318b2-570a-7dc3-b8df-d5a2f5f19999';

        await expect(
            ucRegistrar.ejecutar({
                empresaId,
                responsableId,
                fecha: new Date(),
                chacraId,
                loteId: loteAjeno,
                implantacionId,
                cicloProductivoId: cicloId,
                lineas: [
                    {
                        productoId: productoYerbaId,
                        partida: 'PART-YERBA-01',
                        cantidadTotal: 15000,
                        unidadId: unidadKgId,
                    },
                ],
            }),
        ).rejects.toThrow(ErrorContextoAgronomicoInvalidoException);
    });

    /**
     * @COS-UC-005 @AC-01
     * Escenario: Cálculo automático de peso neto derivado y conservación inmutable de pesajes sucesivos
     */
    it('@COS-UC-005 @AC-01 Cálculo automático de peso neto derivado y conservación inmutable de pesajes sucesivos (COS-BR-007)', async () => {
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
                    productoId: productoYerbaId,
                    partida: 'PART-YERBA-01',
                    cantidadTotal: 15000,
                    unidadId: unidadKgId,
                },
            ],
        });

        // 1. Pesaje en origen
        const pesajeOrigen = await ucPesaje.ejecutar({
            cosechaId: cosecha.id,
            empresaId,
            pesoBruto: 22000,
            pesoTara: 7000,
            balanza: 'Báscula Origen Chacra',
            momento: MomentoPesaje.ORIGEN,
            fecha: new Date('2026-11-25T09:00:00Z'),
            ticketArchivoId: '019318b2-570a-7dc3-b8df-d5a2f5f18888',
        });

        expect(pesajeOrigen.pesoNeto).toBe(15000); // 22000 - 7000

        // 2. Pesaje en destino
        const pesajeDestino = await ucPesaje.ejecutar({
            cosechaId: cosecha.id,
            empresaId,
            pesoBruto: 21850,
            pesoTara: 7000,
            balanza: 'Báscula Secadero Central',
            momento: MomentoPesaje.DESTINO,
            fecha: new Date('2026-11-25T13:30:00Z'),
        });

        expect(pesajeDestino.pesoNeto).toBe(14850); // 21850 - 7000

        // 3. Verificación de historial inmutable de pesajes
        const pesajesGuardados = await ucConsulta.listarPesajes(cosecha.id, empresaId);
        expect(pesajesGuardados.length).toBe(2);
        expect(pesajesGuardados[0].id).toBe(pesajeOrigen.id);
        expect(pesajesGuardados[0].pesoNeto).toBe(15000);
        expect(pesajesGuardados[1].id).toBe(pesajeDestino.id);
        expect(pesajesGuardados[1].pesoNeto).toBe(14850);
    });

    /**
     * @COS-UC-005 @AC-02
     * Escenario: Rechazo de pesaje donde tara > bruto
     */
    it('@COS-UC-005 @AC-02 Rechazo de pesaje donde tara > bruto con COS_PESAJE_INVALIDO (COS-BR-007)', async () => {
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
                    productoId: productoYerbaId,
                    partida: 'PART-YERBA-01',
                    cantidadTotal: 15000,
                    unidadId: unidadKgId,
                },
            ],
        });

        await expect(
            ucPesaje.ejecutar({
                cosechaId: cosecha.id,
                empresaId,
                pesoBruto: 5000,
                pesoTara: 6000, // tara > bruto
                balanza: 'Báscula',
                momento: MomentoPesaje.ORIGEN,
                fecha: new Date(),
            }),
        ).rejects.toThrow(ErrorPesajeInvalidoException);
    });
});
