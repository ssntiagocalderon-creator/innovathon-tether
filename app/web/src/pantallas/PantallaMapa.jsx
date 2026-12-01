import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';
import Icono from '../componentes/Icono.jsx';
import IndicadorPasos from '../componentes/IndicadorPasos.jsx';
import Guia from '../componentes/Guia.jsx';
import MapaRadial, { nivelDe } from '../componentes/MapaRadial.jsx';
import { recordarPerfilPendiente } from '../sesion.js';

// Guardar el pasaporte en la cuenta (D-077). Opcional: sin cuenta, todo sigue funcionando.
function GuardarEnCuenta({ perfilId, usuario }) {
  const [guardado, setGuardado] = useState(false);
  if (!perfilId || usuario === undefined) return null;
  if (usuario) {
    return guardado ? <p className="estado estado--ok">Guardado en tu cuenta.</p> : (
      <button type="button" className="boton-secundario" onClick={() => api.guardarPerfilEnCuenta(perfilId).then(() => setGuardado(true))}>
        Guardar este pasaporte en mi cuenta
      </button>
    );
  }
  return (
    <p className="caja-cuenta">
      ¿Quieres verlo después desde otro celular?{' '}
      <a href="#/cuenta/nueva" onClick={() => recordarPerfilPendiente(perfilId)}>Crea tu cuenta</a> con tu celular o correo, o{' '}
      <a href="#/cuenta" onClick={() => recordarPerfilPendiente(perfilId)}>entra</a>.
    </p>
  );
}

const faltanTexto = (t) => {
  const faltan = t.total - t.tiene;
  if (!t.total || faltan <= 0) return 'Ya haces todas sus tareas';
  return `Te ${faltan === 1 ? 'falta 1 tarea' : `faltan ${faltan} tareas`}`;
};

// Pantalla 3: tu mapa de transiciones.
// Con perfil: cuenta lo que la persona confirmó. Sin perfil: compara ocupación con ocupación.
export default function PantallaMapa({ ocupacion, perfilId, ir, usuario }) {
  const [transiciones, setTransiciones] = useState(null);
  const [error, setError] = useState(null);
  const [resaltado, setResaltado] = useState(null);

  useEffect(() => {
    const pedido = perfilId ? api.transicionesPerfil(perfilId) : api.transicionesOcupacion(ocupacion.id);
    pedido.then(setTransiciones).catch((e) => setError(e.message));
  }, [perfilId, ocupacion.id]);

  const elegir = (t) => ir('detalle', { ocupacion, perfilId, destino: t.destino });
  const conMapa = transiciones?.length > 0;

  return (
    <section>
      <IndicadorPasos paso={3} detalle={ocupacion.nombre_simple} />
      <h1>¿A qué otros trabajos puedes pasar?</h1>
      <p className="ayuda">
        {perfilId
          ? `Según lo que confirmaste${conMapa ? '. Más cerca del centro, más tareas que ya haces' : ''}. Toca un trabajo para ver qué te falta, dónde certificarte y vacantes.`
          : `Comparando el perfil oficial de ${ocupacion.nombre_simple} con otros perfiles del MTPE. Toca un trabajo para ver el detalle.`}
      </p>
      {transiciones?.length ? (
        <Guia>
          <p>
            {transiciones.length === 1 ? 'Encontré un trabajo' : `Encontré ${transiciones.length} trabajos`} donde ya usas parte de lo que sabes.
            Toca {transiciones.length === 1 ? 'el trabajo' : 'uno'} para ver qué te falta, dónde certificarte y vacantes.
          </p>
        </Guia>
      ) : null}
      <Estado cargando={!transiciones && !error} error={error} mensaje="Buscando los trabajos a los que puedes pasar…" />
      {transiciones?.length ? (
        <div className={`mapa-zona ${conMapa ? 'mapa-zona--con-mapa' : ''}`}>
          {conMapa ? (
            <div className="mapa-zona__grafico">
              <MapaRadial
                origen={ocupacion.nombre_simple}
                transiciones={transiciones}
                alElegir={elegir}
                resaltado={resaltado}
                alResaltar={setResaltado}
              />
              <ul className="leyenda" aria-label="Qué significan los colores">
                <li><span className="leyenda__punto leyenda__punto--cerca" /> Ya haces 2 de cada 3 tareas o más</li>
                <li><span className="leyenda__punto leyenda__punto--media" /> Haces entre 1 y 2 de cada 3</li>
                <li><span className="leyenda__punto leyenda__punto--lejos" /> Haces menos de 1 de cada 3</li>
              </ul>
            </div>
          ) : null}
          <div className="mapa-zona__lista">
            <h2 className="mapa-zona__titulo">{transiciones.length === 1 ? 'Un trabajo cercano' : `${transiciones.length} trabajos cercanos`}</h2>
            <ul className="lista-transiciones">
              {transiciones.map((t) => (
                <li key={t.destino}>
                  <button
                    type="button"
                    className={`transicion transicion--${nivelDe(t.porcentaje)} ${resaltado === t.destino ? 'transicion--resaltada' : ''}`}
                    onClick={() => elegir(t)}
                    onMouseEnter={() => setResaltado(t.destino)}
                    onMouseLeave={() => setResaltado(null)}
                    onFocus={() => setResaltado(t.destino)}
                    onBlur={() => setResaltado(null)}
                  >
                    <span className="transicion__cabeza">
                      <span className="transicion__nombre">{t.nombre_simple}</span>
                      <Icono nombre="adelante" className="transicion__flecha" />
                    </span>
                    <span className="barra" aria-hidden="true">
                      <span className="barra__relleno" style={{ width: `${t.porcentaje}%` }} />
                    </span>
                    <span className="transicion__rotulo">{t.rotulo}</span>
                    <span className="transicion__falta">{faltanTexto(t)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="nota">El porcentaje dice cuántas de las tareas que pide ese trabajo ya haces. No es una probabilidad de conseguirlo.</p>
          </div>
        </div>
      ) : null}
      {transiciones && !transiciones.length ? (
        <p className="estado">Aún no hay transiciones calculadas para este trabajo. Prueba con «Cuéntanos más» en el paso anterior.</p>
      ) : null}

      <a className="tarjeta-enlace" href="#/certificacion">
        <span className="tarjeta-enlace__icono"><Icono nombre="certificado" tamaño={28} /></span>
        <span>
          <span className="tarjeta-enlace__titulo">¿Cómo certifico lo que sé hacer?</span>
          <span className="tarjeta-enlace__texto">Los centros autorizados por el MTPE te evalúan trabajando y te dan un certificado oficial.</span>
        </span>
      </a>
      <GuardarEnCuenta perfilId={perfilId} usuario={usuario} />
    </section>
  );
}
