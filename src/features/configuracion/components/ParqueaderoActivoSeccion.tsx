import { useId } from 'react'
import { Check } from 'lucide-react'
import { useAuth } from '../../auth/hooks/useAuth'

const ETIQUETA_ROL = {
  propietario: 'Propietario',
  operador: 'Operador',
  supervisor: 'Supervisor',
} as const

export function ParqueaderoActivoSeccion() {
  const { access, cambiarParqueadero } = useAuth()
  const idTitulo = useId()
  const nombreGrupo = useId()

  if (!access) return null
  const { asignaciones, activa } = access

  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-card border border-neutro-300 bg-neutro-0 px-6 py-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id={idTitulo} className="text-base font-bold text-neutro-900">
          2 · Parqueadero activo
        </h2>
        {asignaciones.length > 1 && (
          <p className="text-[13px] text-neutro-600">Elige con cuál trabajas ahora.</p>
        )}
      </div>

      {asignaciones.length === 1 ? (
        <div>
          <p className="text-[15px] font-semibold text-neutro-900">{activa.parqueaderoNombre}</p>
          <p className="text-[13px] text-neutro-600">{ETIQUETA_ROL[activa.rol]}</p>
        </div>
      ) : (
        <div role="radiogroup" aria-labelledby={idTitulo} className="grid gap-3 sm:grid-cols-2">
          {asignaciones.map((asignacion) => {
            const seleccionada = asignacion.parqueaderoId === activa.parqueaderoId
            return (
              <label
                key={asignacion.id}
                className="flex cursor-pointer items-start justify-between gap-3 rounded-card border-2 border-neutro-300 bg-neutro-0 px-4 py-3 transition-colors hover:bg-neutro-100 has-checked:border-marca-primario has-checked:bg-marca-claro has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-marca-primario"
              >
                <input
                  type="radio"
                  name={nombreGrupo}
                  checked={seleccionada}
                  onChange={() => cambiarParqueadero(asignacion.parqueaderoId)}
                  className="sr-only"
                />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-neutro-900">
                    {asignacion.parqueaderoNombre}
                  </span>
                  <span className="block text-[12px] text-neutro-600">{ETIQUETA_ROL[asignacion.rol]}</span>
                </span>
                {seleccionada && (
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center rounded-full bg-marca-primario text-neutro-0"
                  >
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                )}
              </label>
            )
          })}
        </div>
      )}
    </section>
  )
}