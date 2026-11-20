import { RolCodigo } from '../../dominio/enumeraciones/rol-codigo.enum';

const PERMISOS_POR_ROL: Record<string, readonly string[]> = {
    [RolCodigo.SUPER_ADMINISTRADOR]: [
        'ACC-UC-001',
        'ACC-UC-005',
        'ACC-UC-006',
        'ACC-UC-007',
        'ACC-UC-008',
        'ACC-UC-010',
        'ACC-UC-011',
        'ACC-UC-012',
        'ACC-UC-013',
        'ACC-UC-014',
        'ACC-UC-015',
        'ACC-UC-016',
        'CUL-UC-001',
        'CUL-UC-002',
    ],
    [RolCodigo.ADMINISTRADOR]: [
        'ACC-UC-001',
        'ACC-UC-002',
        'ACC-UC-003',
        'ACC-UC-004',
        'ACC-UC-005',
        'ACC-UC-008',
        'ACC-UC-009',
        'ACC-UC-010',
        'ACC-UC-011',
        'ACC-UC-012',
        'ACC-UC-013',
        'ACC-UC-014',
        'ACC-UC-015',
        'ACC-UC-016',
        'CUL-UC-002',
        'CUL-UC-012',
        'CUL-UC-013',
    ],
    [RolCodigo.CAPATAZ]: ['ACC-UC-002', 'ACC-UC-003', 'ACC-UC-004', 'ACC-UC-009', 'ACC-UC-016', 'ACC-UC-017'],
    [RolCodigo.EMPLEADO]: ['ACC-UC-002', 'ACC-UC-003', 'ACC-UC-004', 'ACC-UC-009'],
};

export function derivarPermisos(roles: (RolCodigo | string)[]): string[] {
    const permisos = new Set<string>();
    for (const rol of roles) {
        const asignados = PERMISOS_POR_ROL[rol];
        if (asignados) {
            for (const p of asignados) {
                permisos.add(p);
            }
        }
    }
    return Array.from(permisos);
}
