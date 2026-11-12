import { MiCuentaSeccion } from '../components/MiCuentaSeccion';
import { ParqueaderoActivoSeccion } from '../components/ParqueaderoActivoSeccion'
import { SesionSeccion } from '../components/SesionSeccion';

export function ConfiguracionPage() {
  return (
    <section className="flex flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-bold text-neutro-900">Configuración</h1>
        <p className="mt-1 text-sm text-neutro-600">Tu cuenta, el parqueadero activo y la sesión.</p>
      </header>
      <MiCuentaSeccion/>
      <ParqueaderoActivoSeccion />
      <SesionSeccion />
    </section>
  );
}
