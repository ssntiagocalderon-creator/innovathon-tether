import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';

const textoDe = (c) => c?.texto_simple || c?.descripcion;

// Pantalla 4: detalle de una transición. Lo que ya tienes, lo que te falta y cómo conseguirlo,
// vacantes reales y compartir el pasaporte (D-041, D-050).
export default function PantallaDetalle({ ocupacion, perfilId, destino, region }) {
  const [detalle, setDetalle] = useState(null);
  const [vacantes, setVacantes] = useState([]);
  const [error, setError] = useState(null);
  const [explicacionIa, setExplicacionIa] = useState(null);
  const [explicando, setExplicando] = useState(false);
  const [enlace, setEnlace] = useState(null);

  useEffect(() => {
    const pedido = perfilId ? api.detallePerfil(perfilId, destino) : api.detalleOcupacion(ocupacion.id, destino);
    pedido.then(setDetalle).catch((e) => setError(e.message));
    api.vacantes(destino, region).then(setVacantes).catch(() => setVacantes([]));
  }, [perfilId, ocupacion.id, destino, region]);

  const explicar = async () => {
    setExplicando(true);
    try {
      const r = await api.explicar(ocupacion.id, destino);
      setExplicacionIa(r);
    } catch (e) {
      setExplicacionIa({ explicacion: `No se pudo generar: ${e.message}`, generada_por: 'error' });
    } finally {
      setExplicando(false);
    }
  };

  const compartir = async () => {
    const { token } = await api.compartir(perfilId);
    setEnlace(`${window.location.origin}${window.location.pathname}#/p/${token}`);
  };

  if (!detalle) return <Estado cargando={!error} error={error} />;

  return (
    <section>
      <p className="paso">De {detalle.origen.nombre_simple} a</p>
      <h1>{detalle.destino.nombre_simple}</h1>
      <p className="rotulo-grande">{detalle.rotulo}</p>
      <p className="ayuda">{explicacionIa?.explicacion || detalle.explicacion}</p>
      {explicacionIa?.generada_por === 'qvac' ? <p className="nota">Explicación generada con IA local (QVAC) a partir de los perfiles oficiales.</p> : null}
      {explicacionIa?.generada_por === 'tether' ? <p className="nota">Explicación generada con IA de QVAC (servidor de Tether) a partir de los perfiles oficiales.</p> : null}
      {!explicacionIa ? (
        <button type="button" className="boton-secundario" onClick={explicar} disabled={explicando}>
          {explicando ? 'Preparando explicación…' : 'Explícamelo más simple'}
        </button>
      ) : null}

      <h2>Lo que ya tienes</h2>
      {detalle.compartidas.length ? (
        <ul className="lista-sustento">
          {detalle.compartidas.map((c) => (
            <li key={c.destino} className="sustento sustento--tiene">
              <p>{textoDe(c.competencia)}</p>
              <p className="sustento__fuente">
                Se parece a lo que ya haces: «{textoDe(c.la_tuya)}» ({c.origen})
              </p>
              <p className="sustento__fuente">
                Estándar {c.destino} · MTPE
                {{
                  validado: ' · conexión revisada por el equipo',
                  decision: ' · conexión propuesta por IA local (QVAC)',
                }[c.metodo] ?? ' · conexión calculada automáticamente'}
              </p>
            </li>
          ))}
        </ul>
      ) : <p className="nota">Todavía ninguna, según lo que confirmaste.</p>}

      <h2>Lo que te falta y cómo conseguirlo</h2>
      {detalle.faltantes.length ? (
        <ul className="lista-sustento">
          {detalle.faltantes.map((f) => (
            <li key={f.id} className="sustento sustento--falta">
              <p>{textoDe(f)}</p>
              <p className="sustento__fuente">Estándar {f.id} · MTPE</p>
              {f.cursos?.length ? (
                <ul className="cursos">
                  {f.cursos.map((c) => (
                    <li key={c.id}>
                      <a href={c.url} target="_blank" rel="noreferrer">{c.nombre}</a>
                      {' · '}{c.tipo === 'certificacion' ? 'Certificación' : 'Curso'}
                      {c.horas ? ` · ${c.horas} h` : ''}{c.gratuito ? ' · gratis' : ''}
                    </li>
                  ))}
                </ul>
              ) : <p className="nota">Pronto: cursos y centros de certificación verificados.</p>}
            </li>
          ))}
        </ul>
      ) : <p className="nota">Ya tienes todas las competencias que pide.</p>}

      <h2>Vacantes para ti en {region}</h2>
      {vacantes.length && !vacantes.some((v) => v.en_region) ? (
        <p className="nota">No encontramos vacantes en {region} para este trabajo. Estas son de otras regiones.</p>
      ) : null}
      {vacantes.length ? (
        <ul className="lista-vacantes">
          {vacantes.map((v) => (
            <li key={v.id} className="vacante">
              <a href={v.url} target="_blank" rel="noreferrer">{v.titulo}</a>
              <span className="vacante__detalle">
                {[v.empresa, v.region, v.fecha_publicacion?.slice(0, 10)].filter(Boolean).join(' · ')}
                {v.es_simulada ? ' · simulada' : ' · Empleos Perú'}
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="nota">Aún no hay vacantes cargadas para este trabajo.</p>}

      {perfilId ? (
        <>
          <h2>Tu pasaporte</h2>
          <p className="ayuda">Comparte tus competencias con un empleador. Solo verá las que confirmaste, sin tus datos personales.</p>
          {enlace ? (
            <p className="enlace-compartido"><a href={enlace}>{enlace}</a></p>
          ) : (
            <button type="button" className="boton-principal" onClick={compartir}>Crear enlace para compartir</button>
          )}
        </>
      ) : null}
    </section>
  );
}
