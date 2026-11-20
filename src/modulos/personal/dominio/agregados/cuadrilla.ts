import { randomUUID } from 'crypto';
import { IdentificadorUuid, FechaCivil, FechaHoraUtc } from '../../../../comun/dominio';
import { EstadoCuadrilla } from '../enumeraciones';
import { CodigoCuadrilla, NombreCuadrilla } from '../objetos-valor';
import { PeriodoResponsabilidadCuadrilla, MembresiaCuadrilla, PeriodoLiderazgoCuadrilla } from '../entidades';
import { ErrorTransicionCuadrillaInvalida, ErrorMembresiaSuperpuesta, ErrorLiderInvalido } from '../errores';

export interface ParametrosCrearCuadrilla {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    codigo: CodigoCuadrilla;
    nombre: NombreCuadrilla;
    creadorEmpleadoId: IdentificadorUuid;
    primeraResponsabilidadId?: IdentificadorUuid;
    ahora: FechaHoraUtc;
}

export interface PropiedadesReconstituirCuadrilla {
    id: IdentificadorUuid;
    empresaId: IdentificadorUuid;
    codigo: CodigoCuadrilla;
    nombre: NombreCuadrilla;
    estado: EstadoCuadrilla;
    creadorEmpleadoId: IdentificadorUuid;
    version: number;
    creadoEn: FechaHoraUtc;
    actualizadoEn: FechaHoraUtc;
    responsabilidades: PeriodoResponsabilidadCuadrilla[];
    membresias: MembresiaCuadrilla[];
    liderazgos: PeriodoLiderazgoCuadrilla[];
}

export class Cuadrilla {
    readonly id: IdentificadorUuid;
    readonly empresaId: IdentificadorUuid;
    readonly codigo: CodigoCuadrilla;
    readonly creadorEmpleadoId: IdentificadorUuid;
    private _nombre: NombreCuadrilla;
    private _estado: EstadoCuadrilla;
    private _version: number;
    private readonly _creadoEn: FechaHoraUtc;
    private _actualizadoEn: FechaHoraUtc;

    private readonly _responsabilidades: PeriodoResponsabilidadCuadrilla[] = [];
    private readonly _membresias: MembresiaCuadrilla[] = [];
    private readonly _liderazgos: PeriodoLiderazgoCuadrilla[] = [];

    private constructor(props: PropiedadesReconstituirCuadrilla) {
        this.id = props.id;
        this.empresaId = props.empresaId;
        this.codigo = props.codigo;
        this._nombre = props.nombre;
        this._estado = props.estado;
        this.creadorEmpleadoId = props.creadorEmpleadoId;
        this._version = props.version;
        this._creadoEn = props.creadoEn;
        this._actualizadoEn = props.actualizadoEn;

        this._responsabilidades = [...props.responsabilidades];
        this._membresias = [...props.membresias];
        this._liderazgos = [...props.liderazgos];
    }

    public static crearNueva(params: ParametrosCrearCuadrilla): Cuadrilla {
        const responsabilidadInicial = new PeriodoResponsabilidadCuadrilla({
            id: params.primeraResponsabilidadId ?? new IdentificadorUuid(randomUUID()),
            empresaId: params.empresaId,
            cuadrillaId: params.id,
            capatazEmpleadoId: params.creadorEmpleadoId,
            inicio: params.ahora,
            fin: null,
            asignadaPorCuentaId: params.creadorEmpleadoId,
        });

        return new Cuadrilla({
            id: params.id,
            empresaId: params.empresaId,
            codigo: params.codigo,
            nombre: params.nombre,
            estado: EstadoCuadrilla.ACTIVA,
            creadorEmpleadoId: params.creadorEmpleadoId,
            version: 1,
            creadoEn: params.ahora,
            actualizadoEn: params.ahora,
            responsabilidades: [responsabilidadInicial],
            membresias: [],
            liderazgos: [],
        });
    }

    public static reconstituir(props: PropiedadesReconstituirCuadrilla): Cuadrilla {
        return new Cuadrilla(props);
    }

    // Getters
    public get nombre(): NombreCuadrilla {
        return this._nombre;
    }

    public get estado(): EstadoCuadrilla {
        return this._estado;
    }

    public get version(): number {
        return this._version;
    }

    public get creadoEn(): FechaHoraUtc {
        return this._creadoEn;
    }

    public get actualizadoEn(): FechaHoraUtc {
        return this._actualizadoEn;
    }

    public get responsabilidades(): readonly PeriodoResponsabilidadCuadrilla[] {
        return [...this._responsabilidades];
    }

    public get membresias(): readonly MembresiaCuadrilla[] {
        return [...this._membresias];
    }

    public get liderazgos(): readonly PeriodoLiderazgoCuadrilla[] {
        return [...this._liderazgos];
    }

    // Comportamientos de Ciclo de Vida
    public cambiarNombre(nuevoNombre: NombreCuadrilla, ahora: FechaHoraUtc): void {
        this._nombre = nuevoNombre;
        this._actualizadoEn = ahora;
        this._version += 1;
    }

    public inactivar(ahora: FechaHoraUtc): void {
        if (this._estado === EstadoCuadrilla.INACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida('La Cuadrilla ya se encuentra INACTIVA.');
        }
        this._estado = EstadoCuadrilla.INACTIVA;
        this._actualizadoEn = ahora;
        this._version += 1;
    }

    public reactivar(ahora: FechaHoraUtc): void {
        if (this._estado === EstadoCuadrilla.ACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida('La Cuadrilla ya se encuentra ACTIVA.');
        }
        this._estado = EstadoCuadrilla.ACTIVA;
        this._actualizadoEn = ahora;
        this._version += 1;
    }

    // Comportamiento de Responsabilidad
    public responsableVigente(): PeriodoResponsabilidadCuadrilla | null {
        return this._responsabilidades.find((r) => r.estaVigente()) ?? null;
    }

    public esResponsableVigente(capatazId: IdentificadorUuid): boolean {
        const vigente = this.responsableVigente();
        return vigente !== null && vigente.capatazEmpleadoId.valor === capatazId.valor;
    }

    public reasignarResponsable(
        nuevoCapatazId: IdentificadorUuid,
        asignadaPorCuentaId: IdentificadorUuid,
        ahora: FechaHoraUtc,
        idNuevoPeriodo?: IdentificadorUuid,
    ): void {
        if (this._estado !== EstadoCuadrilla.ACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida(
                'No se puede reasignar el responsable de una Cuadrilla que no está ACTIVA.',
            );
        }

        const vigente = this.responsableVigente();
        if (vigente) {
            vigente.cerrar(ahora);
        }

        const nuevoPeriodo = new PeriodoResponsabilidadCuadrilla({
            id: idNuevoPeriodo ?? new IdentificadorUuid(randomUUID()),
            empresaId: this.empresaId,
            cuadrillaId: this.id,
            capatazEmpleadoId: nuevoCapatazId,
            inicio: ahora,
            fin: null,
            asignadaPorCuentaId,
        });

        this._responsabilidades.push(nuevoPeriodo);
        this._actualizadoEn = ahora;
        this._version += 1;
    }

    // Comportamiento de Membresía e Integrantes
    public esIntegranteVigente(empleadoId: IdentificadorUuid): boolean {
        return this._membresias.some((m) => m.empleadoId.valor === empleadoId.valor && m.estaVigente());
    }

    public integrantesVigentes(): MembresiaCuadrilla[] {
        return this._membresias.filter((m) => m.estaVigente());
    }

    public incorporarIntegrante(empleadoId: IdentificadorUuid, fechaInicio: FechaCivil, idMembresia?: IdentificadorUuid): void {
        if (this._estado !== EstadoCuadrilla.ACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida('No se pueden incorporar integrantes a una Cuadrilla que no está ACTIVA.');
        }

        if (this.esIntegranteVigente(empleadoId)) {
            throw new ErrorMembresiaSuperpuesta(empleadoId.valor);
        }

        // Validar que no haya superposición con períodos anteriores
        const superpuesto = this._membresias.some((m) => {
            if (m.empleadoId.valor !== empleadoId.valor) return false;
            if (m.fin && fechaInicio.valor <= m.fin.valor) return true;
            return false;
        });

        if (superpuesto) {
            throw new ErrorMembresiaSuperpuesta(empleadoId.valor);
        }

        const nuevaMembresia = new MembresiaCuadrilla({
            id: idMembresia ?? new IdentificadorUuid(randomUUID()),
            empresaId: this.empresaId,
            cuadrillaId: this.id,
            empleadoId,
            inicio: fechaInicio,
            fin: null,
        });

        this._membresias.push(nuevaMembresia);
        this._version += 1;
    }

    public retirarIntegrante(empleadoId: IdentificadorUuid, fechaFin: FechaCivil): void {
        const membresiaVigente = this._membresias.find((m) => m.empleadoId.valor === empleadoId.valor && m.estaVigente());

        if (!membresiaVigente) {
            return;
        }

        membresiaVigente.cerrar(fechaFin);

        // Si era el líder vigente, el liderazgo queda automáticamente vacante (PER-BR-014)
        const lider = this.liderVigente();
        if (lider && lider.empleadoId.valor === empleadoId.valor) {
            lider.cerrar(fechaFin);
        }

        this._version += 1;
    }

    // Comportamiento de Liderazgo
    public liderVigente(): PeriodoLiderazgoCuadrilla | null {
        return this._liderazgos.find((l) => l.estaVigente()) ?? null;
    }

    public designarLider(empleadoId: IdentificadorUuid, fechaInicio: FechaCivil, idLiderazgo?: IdentificadorUuid): void {
        if (this._estado !== EstadoCuadrilla.ACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida('No se puede designar líder en una Cuadrilla que no está ACTIVA.');
        }

        if (!this.esIntegranteVigente(empleadoId)) {
            throw new ErrorLiderInvalido(
                `El Empleado "${empleadoId.valor}" debe ser un integrante activo vigente de la Cuadrilla para ser designado líder.`,
            );
        }

        const liderActual = this.liderVigente();
        if (liderActual) {
            if (liderActual.empleadoId.valor === empleadoId.valor) {
                return; // Ya es el líder vigente
            }
            liderActual.cerrar(fechaInicio);
        }

        const nuevoLiderazgo = new PeriodoLiderazgoCuadrilla({
            id: idLiderazgo ?? new IdentificadorUuid(randomUUID()),
            empresaId: this.empresaId,
            cuadrillaId: this.id,
            empleadoId,
            inicio: fechaInicio,
            fin: null,
        });

        this._liderazgos.push(nuevoLiderazgo);
        this._version += 1;
    }

    public retirarLider(fechaFin: FechaCivil): void {
        if (this._estado !== EstadoCuadrilla.ACTIVA) {
            throw new ErrorTransicionCuadrillaInvalida('No se puede retirar líder en una Cuadrilla que no está ACTIVA.');
        }

        const liderActual = this.liderVigente();
        if (liderActual) {
            liderActual.cerrar(fechaFin);
            this._version += 1;
        }
    }
}
