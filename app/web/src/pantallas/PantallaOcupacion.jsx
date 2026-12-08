import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';
import Icono from '../componentes/Icono.jsx';
import IndicadorPasos from '../componentes/IndicadorPasos.jsx';
import Guia, { NOMBRE_GUIA } from '../componentes/Guia.jsx';
import SelectorRegion from '../componentes/SelectorRegion.jsx';

// Pantalla 1: ¿A qué te dedicas? Las cinco ocupaciones del MTPE (D-040).
export default function PantallaOcupacion({ ir, region, cambiarRegion }) {
  const [ocupaciones, setOcupaciones] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.ocupacionesOrigen().then(setOcupaciones).catch((e) => setError(e.message));
  }, []);

  return (
    <section>
      <IndicadorPasos paso={1} />
      <h1>¿A qué te dedicas?</h1>
      <Guia grande>
        <p>¡Hola! Soy {NOMBRE_GUIA}. En 3 pasos te muestro a qué otros trabajos puedes pasar con lo que ya sabes.</p>
        <p>Para empezar, elige el trabajo que haces hoy.</p>
      </Guia>
      <SelectorRegion region={region} alCambiar={cambiarRegion} />
      {!ocupaciones && !error ? (
        <ul className="lista-opciones" aria-hidden="true">
          {[1, 2, 3, 4].map((n) => <li key={n} className="esqueleto esqueleto--opcion" />)}
        </ul>
      ) : null}
      <Estado error={error} />
      <ul className="lista-opciones">
        {ocupaciones?.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              className="opcion"
              disabled={o.sin_perfil}
              onClick={() => ir('sabes', { ocupacion: o })}
            >
              <span className="opcion__icono"><Icono nombre={o.id} tamaño={28} /></span>
              <span className="opcion__textos">
                <span className="opcion__nombre">{o.nombre_simple}</span>
                <span className="opcion__detalle">
                  {o.sin_perfil ? 'Pronto: aún no tiene perfil oficial'
                    : o.codigo_perfil?.startsWith('CNO') ? 'Perfil referencial del INEI (el MTPE aún no tiene su perfil)'
                      : `Perfil oficial: ${o.nombre}`}
                </span>
              </span>
              {o.sin_perfil ? null : <Icono nombre="adelante" className="opcion__flecha" />}
            </button>
          </li>
        ))}
      </ul>
      <p className="nota enlace-empresa">¿Eres una empresa formal? <a href="#/empresa">Publica un empleo</a></p>
    </section>
  );
}
