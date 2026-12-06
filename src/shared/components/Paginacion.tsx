interface Props {
  pagina: number;
  totalPaginas: number;
  total: number;
  tamano: number;
  onChange: (pagina: number) => void;
}

const BOTON =
  'rounded-[12px] border border-neutro-300 bg-neutro-0 px-4 py-2 text-sm font-semibold text-neutro-900 transition-colors hover:bg-neutro-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca-primario disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-neutro-0';

export function Paginacion({ pagina, totalPaginas, total, tamano, onChange }: Props) {
  const desde = (pagina - 1) * tamano + 1;
  const hasta = Math.min(pagina * tamano, total);

  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-3">
      <p aria-live="polite" className="text-sm text-neutro-600">
        Mostrando {desde}–{hasta} de {total}
      </p>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(pagina - 1)} disabled={pagina <= 1} className={BOTON}>
          Anterior
        </button>
        <span className="text-sm text-neutro-600">
          Página {pagina} de {totalPaginas}
        </span>
        <button
          type="button"
          onClick={() => onChange(pagina + 1)}
          disabled={pagina >= totalPaginas}
          className={BOTON}
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
