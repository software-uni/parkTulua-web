/** «ABC123» → «ABC 123», «abc12d» → «ABC 12D». Una placa con otro formato se devuelve en mayúsculas, tal cual. */
export function formatearPlaca(placa: string | null): string {
    const limpia = placa?.replace(/[\s-]/g, '').toUpperCase() ?? '';
    if (limpia === '') return 'Sin placa';
    const partes = /^([A-Z]{3})(\d{2}[A-Z0-9])$/.exec(limpia);
    return partes ? `${partes[1]} ${partes[2]}` : limpia;
}