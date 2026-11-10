import { MiCuentaSeccion } from '../components/MiCuentaSeccion';
import { SesionSeccion } from '../components/SesionSeccion';

export function ConfiguracionPage() {
  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Configuración</h1>
        <p className="mt-1 text-sm text-neutro-600">Tu cuenta, el parqueadero activo y la sesión.</p>
      </header>
      <MiCuentaSeccion/>
      {/* «Mi cuenta» (UNI-103) y «Parqueadero activo» (UNI-104) se agregan aquí arriba de Sesión. */}
      <SesionSeccion />
    </section>
  );
}
