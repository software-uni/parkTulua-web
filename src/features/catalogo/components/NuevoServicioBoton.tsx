import { useState } from 'react';
import { FormularioServicio } from './FormularioServicio';
import { Plus } from 'lucide-react'

/** Botón «Nuevo servicio» con su formulario. Se coloca en el encabezado de la pantalla. */
export function NuevoServicioBoton({ parqueaderoId }: { parqueaderoId: string }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
       <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex items-center gap-2 rounded-lg bg-[#6d5bd0] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#5f4ec2]"
    >
         <Plus size={18} aria-hidden="true" />
         Nuevo servicio
         </button>
      <FormularioServicio
        abierto={abierto}
        parqueaderoId={parqueaderoId}
        servicio={null}
        onCerrar={() => setAbierto(false)}
      />
    </>
  );
}
