export type ModoParqueadero = 'crear' | 'editar';

/** Mismos campos que `CampoNuevoParqueadero`: dónde se muestra un error que viene del servidor. */
export type CampoFormulario = 'nombre' | 'direccion' | 'ubicacion' | 'tipos';

/** Lo que devuelve `onSubmit` para que el formulario sepa si debe limpiarse o marcar un campo. */
export type ResultadoEnvio =
    | { ok: true }
    | { ok: false; campo?: CampoFormulario; mensaje?: string };