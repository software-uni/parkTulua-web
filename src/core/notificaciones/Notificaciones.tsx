import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Toaster } from 'sonner';

/**
 * El contenedor de avisos. Se monta UNA sola vez en toda la app.
 * Estilo de la propuesta: tarjeta blanca, borde suave, franja de color a la izquierda y icono por tipo.
 */
export function Notificaciones() {
    return (
        <Toaster
            position="bottom-right"
            visibleToasts={3}
            closeButton
            icons={{
                success: <CheckCircle2 className="size-5 text-estado-disponible" aria-hidden="true" />,
                error: <AlertCircle className="size-5 text-estado-lleno" aria-hidden="true" />,
                warning: <AlertTriangle className="size-5 text-estado-poca" aria-hidden="true" />,
                info: <Info className="size-5 text-acento" aria-hidden="true" />,
                close: <X className="size-3.5" aria-hidden="true" />,
            }}
            toastOptions={{
                classNames: {
                    toast:
                        'group !rounded-[12px] !border !border-l-4 !border-neutro-300 !bg-neutro-0 !p-4 !text-neutro-900 !shadow-[0_8px_24px_rgba(30,27,58,0.12)] ' +
                        'data-[type=success]:!border-l-estado-disponible data-[type=error]:!border-l-estado-lleno ' +
                        'data-[type=warning]:!border-l-estado-poca data-[type=info]:!border-l-acento',
                    title: '!text-sm !font-medium !text-neutro-900',
                    description: '!text-[13px] !text-neutro-600',
                    actionButton: '!rounded-btn !bg-transparent !px-2 !text-sm !font-semibold !text-marca-primario',
                    closeButton: '!border-neutro-300 !bg-neutro-0 !text-neutro-600',
                },
            }}
        />
    );
}