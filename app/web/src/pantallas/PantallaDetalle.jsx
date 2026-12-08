import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { enlacesBolsas } from '../bolsas.js';
import Estado from '../componentes/Estado.jsx';
import Icono from '../componentes/Icono.jsx';
import IndicadorPasos from '../componentes/IndicadorPasos.jsx';
import Guia from '../componentes/Guia.jsx';
import { nivelDe } from '../componentes/MapaRadial.jsx';
import Spinner from '../componentes/Spinner.jsx';

const textoDe = (c) => c?.texto_simple || c?.descripcion;

// Los avisos de Empleos Perú suelen venir en MAYÚSCULAS: se muestran como frase para que se lean mejor.
const legible = (texto = '') => (texto === texto.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(texto)
  ? texto.charAt(0) + texto.slice(1).toLowerCase()
  : texto);

const sinMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Aviso de una empresa registrada (D-071). La persona decide si postula y deja su contacto solo para esa empresa.
function Aviso({ aviso, perfilId }) {
  const [abierto, setAbierto] = useState(false);
  const [contacto, setContacto] = useState('');
  const [listo, setListo] = useState(aviso.ya_postulaste);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const postular = async (e) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await api.postular(aviso.id, perfilId, contacto);
      setListo(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <li className="tarjeta-empleo">
      <span className="tarjeta-empleo__icono"><Icono nombre="maletin" /></span>
      <div className="tarjeta-empleo__cuerpo">
        <p className="tarjeta-empleo__titulo">{aviso.titulo}</p>
        <p className="tarjeta-empleo__detalle">{aviso.empresa} · {aviso.region}</p>
        <p className="etiquetas">
          <span className="etiqueta-chip etiqueta-chip--verde">S/ {aviso.sueldo} al mes</span>
          <span className="etiqueta-chip">En planilla y con seguro social</span>
          <span className={`etiqueta-chip ${aviso.verificada ? 'etiqueta-chip--verde' : 'etiqueta-chip--ambar'}`}>
            {aviso.verificada ? 'RUC verificado' : 'RUC por verificar en SUNAT'}
          </span>
        </p>
        {aviso.rotulo ? <p className="vacante__cobertura">{aviso.rotulo} de las que pide</p> : null}
        {aviso.url ? <a href={aviso.url} target="_blank" rel="noreferrer">Ver también en Empleos Perú</a> : null}
        {!perfilId ? null : listo ? (
          <p className="estado estado--ok">Postulaste. La empresa ve tu pasaporte y el contacto que dejaste.</p>
        ) : abierto ? (
          <form className="formulario" onSubmit={postular}>
            <p className="aviso-respaldo">La empresa verá tu pasaporte (sin tu nombre) y el contacto que dejes aquí.</p>
            <label className="etiqueta" htmlFor={`contacto-${aviso.id}`}>Tu teléfono o correo, solo para esta empresa</label>
            <input id={`contacto-${aviso.id}`} className="campo-texto" required minLength={6} maxLength={120}
              value={contacto} onChange={(e) => setContacto(e.target.value)} />
            {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
            <button type="submit" className="boton-principal" disabled={enviando}>
              {enviando ? <><Spinner /> Enviando…</> : 'Enviar mi postulación'}
            </button>
          </form>
        ) : (
          <button type="button" className="boton-secundario" onClick={() => setAbierto(true)}>Postular</button>
        )}
      </div>
    </li>
  );
}

// Curso o centro de certificación para una tarea que falta.
function Recurso({ c }) {
  const certificacion = c.tipo === 'certificacion';
  return (
    <li className="recurso">
      <span className={`recurso__icono ${certificacion ? 'recurso__icono--cert' : ''}`}>
        <Icono nombre={certificacion ? 'certificado' : 'curso'} />
      </span>
      <div className="recurso__cuerpo">
        <p className="etiquetas">
          <span className={`etiqueta-chip ${certificacion ? 'etiqueta-chip--azul' : ''}`}>{certificacion ? 'Certificación oficial' : 'Curso'}</span>
          {c.gratuito ? <span className="etiqueta-chip etiqueta-chip--verde">Gratis</span> : null}
          {c.horas ? <span className="etiqueta-chip">{c.horas} h</span> : null}
        </p>
        <a className="recurso__enlace" href={c.url} target="_blank" rel="noreferrer">
          {c.nombre} <Icono nombre="externo" tamaño={16} />
        </a>
      </div>
    </li>
  );
}

// Enlace del pasaporte: copiar o compartir con las apps del celular.
function Compartir({ perfilId }) {
  const [enlace, setEnlace] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [creando, setCreando] = useState(false);

  const crear = async () => {
    setCreando(true);
    try {
      const { token } = await api.compartir(perfilId);
      setEnlace(`${window.location.origin}${window.location.pathname}#/p/${token}`);
    } finally {
      setCreando(false);
    }
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
    } catch { /* sin portapapeles: el enlace está a la vista */ }
  };
  const compartir = () => navigator.share?.({ title: 'Mi pasaporte PURICHAMBA', url: enlace }).catch(() => {});

  if (!enlace) {
    return (
      <button type="button" className="boton-principal" onClick={crear} disabled={creando}>
        {creando ? <><Spinner /> Creando enlace…</> : <><Icono nombre="compartir" /> Crear enlace para compartir</>}
      </button>
    );
  }
  return (
    <div className="compartir">
      <p className="enlace-compartido"><a href={enlace}>{enlace}</a></p>
      <div className="compartir__botones">
        <button type="button" className="boton-secundario" onClick={copiar}>
          <Icono nombre="copiar" /> {copiado ? 'Copiado' : 'Copiar enlace'}
        </button>
        {navigator.share ? (
          <button type="button" className="boton-secundario" onClick={compartir}><Icono nombre="compartir" /> Compartir</button>
        ) : null}
      </div>
      <p className="nota" aria-live="polite">{copiado ? 'Ya puedes pegarlo en WhatsApp o en un correo.' : ''}</p>
    </div>
  );
}

// Pantalla 4: detalle de una transición. Lo que ya tienes, lo que te falta y cómo conseguirlo,
// vacantes reales y compartir el pasaporte (D-041, D-050).
export default function PantallaDetalle({ ocupacion, perfilId, destino, region }) {
  const [detalle, setDetalle] = useState(null);
  const [vacantes, setVacantes] = useState(null);
  const [avisos, setAvisos] = useState([]);
  const [error, setError] = useState(null);
  const [explicacionIa, setExplicacionIa] = useState(null);
  const [explicando, setExplicando] = useState(false);
  const secciones = useRef({});

  useEffect(() => {
    const pedido = perfilId ? api.detallePerfil(perfilId, destino) : api.detalleOcupacion(ocupacion.id, destino);
    pedido.then(setDetalle).catch((e) => setError(e.message));
    api.vacantes(destino, region).then(setVacantes).catch(() => setVacantes([]));
    api.avisos(destino, perfilId).then(setAvisos).catch(() => setAvisos([]));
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

  const irA = (id) => {
    const el = secciones.current[id];
    if (!el) return;
    el.scrollIntoView({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  };
  const seccion = (id) => ({ ref: (el) => { secciones.current[id] = el; }, tabIndex: -1, id: `seccion-${id}` });

  if (!detalle) {
    return (
      <section>
        <IndicadorPasos paso={3} />
        <div className="esqueleto esqueleto--titulo" aria-hidden="true" />
        <div className="esqueleto esqueleto--bloque" aria-hidden="true" />
        <Estado cargando={!error} error={error} mensaje="Preparando el detalle…" />
      </section>
    );
  }

  const nivel = nivelDe(detalle.porcentaje ?? 0);
  const certificaciones = detalle.faltantes.flatMap((f) => f.cursos ?? []).filter((c) => c.tipo === 'certificacion').length;
  const cantidadEmpleos = (vacantes?.length ?? 0) + avisos.length;

  return (
    <section>
      <IndicadorPasos paso={3} />

      <div className={`resumen resumen--${nivel}`}>
        <p className="resumen__desde">De {detalle.origen.nombre_simple} a</p>
        <h1 className="resumen__titulo">{detalle.destino.nombre_simple}</h1>
        <p className="resumen__cifra">{detalle.rotulo}</p>
        {detalle.porcentaje != null ? (
          <span className="barra barra--grande" aria-hidden="true">
            <span className="barra__relleno" style={{ width: `${detalle.porcentaje}%` }} />
          </span>
        ) : null}
        <p className="resumen__explicacion">{explicacionIa?.explicacion || detalle.explicacion}</p>
        {explicacionIa?.generada_por === 'qvac' ? <p className="nota">Explicación generada con IA local (QVAC) a partir de los perfiles oficiales.</p> : null}
        {explicacionIa?.generada_por === 'tether' ? <p className="nota">Explicación generada con IA de QVAC (servidor de Tether) a partir de los perfiles oficiales.</p> : null}
        {!explicacionIa ? (
          <button type="button" className="boton-secundario" onClick={explicar} disabled={explicando}>
            {explicando ? <><Spinner /> Preparando explicación…</> : 'Explícamelo más simple'}
          </button>
        ) : null}
        <nav className="saltos" aria-label="Ir a una sección">
          <button type="button" className="salto" onClick={() => irA('tienes')}>
            <Icono nombre="si" tamaño={18} /> Lo que tienes ({detalle.compartidas.length})
          </button>
          <button type="button" className="salto" onClick={() => irA('falta')}>
            <Icono nombre="curso" tamaño={18} /> Lo que te falta ({detalle.faltantes.length})
          </button>
          <button type="button" className="salto" onClick={() => irA('certificacion')}>
            <Icono nombre="certificado" tamaño={18} /> Certifícate{certificaciones ? ` (${certificaciones})` : ''}
          </button>
          <button type="button" className="salto" onClick={() => irA('empleos')}>
            <Icono nombre="maletin" tamaño={18} /> Empleos{vacantes ? ` (${cantidadEmpleos})` : ''}
          </button>
        </nav>
      </div>

      <Guia>
        {detalle.faltantes.length
          ? <p>Para este trabajo te {detalle.faltantes.length === 1 ? 'falta 1 tarea' : `faltan ${detalle.faltantes.length} tareas`}. Más abajo están los cursos para aprenderlas, dónde certificarte y las vacantes.</p>
          : <p>Ya haces todas las tareas de este trabajo. Lo que sigue: certificar lo que sabes y postular a las vacantes de abajo.</p>}
      </Guia>

      <div className="detalle-columnas">
        <div className="detalle-columnas__principal">
          <h2 {...seccion('tienes')}>Lo que ya tienes</h2>
          {detalle.compartidas.length ? (
            <ul className="lista-sustento">
              {detalle.compartidas.map((c) => (
                <li key={c.destino} className="sustento sustento--tiene">
                  <p className="sustento__titulo"><Icono nombre="si" tamaño={18} /> {textoDe(c.competencia)}</p>
                  <p className="sustento__fuente">
                    Es lo mismo que haces: «{textoDe(c.la_tuya)}» ({c.origen})
                  </p>
                  <p className="sustento__fuente">
                    MTPE · {c.destino}
                    {{
                      validado: ' · conexión revisada por el equipo',
                      decision: ' · conexión propuesta por IA local (QVAC)',
                    }[c.metodo] ?? ' · conexión calculada automáticamente'}
                  </p>
                </li>
              ))}
            </ul>
          ) : <p className="nota">Todavía ninguna, según lo que confirmaste.</p>}

          <h2 {...seccion('falta')}>Lo que te falta y cómo conseguirlo</h2>
          {detalle.faltantes.length ? (
            <ul className="lista-sustento">
              {detalle.faltantes.map((f, i) => (
                <li key={f.id} className="sustento sustento--falta" {...(i === 0 ? seccion('certificacion') : {})}>
                  <p className="sustento__titulo"><Icono nombre="adelante" tamaño={18} /> {textoDe(f)}</p>
                  <p className="sustento__fuente">MTPE · {f.id}</p>
                  {f.cursos?.length ? (
                    <ul className="recursos">
                      {f.cursos.map((c) => <Recurso key={c.id} c={c} />)}
                    </ul>
                  ) : <p className="nota">Pronto: cursos y centros de certificación verificados.</p>}
                </li>
              ))}
            </ul>
          ) : <p className="estado estado--ok" {...seccion('certificacion')}>Ya haces todas las tareas que pide.</p>}
          <a className="tarjeta-enlace" href="#/certificacion">
            <span className="tarjeta-enlace__icono"><Icono nombre="certificado" tamaño={28} /></span>
            <span>
              <span className="tarjeta-enlace__titulo">Cómo llegar a un certificado oficial</span>
              <span className="tarjeta-enlace__texto">De lo que confirmaste aquí a un certificado con validez nacional, en tres escalones.</span>
            </span>
          </a>
        </div>

        <aside className="detalle-columnas__lateral" aria-label="Empleos">
          <h2 {...seccion('empleos')}>Vacantes para ti en {region}</h2>
          {vacantes === null ? <Estado cargando mensaje="Buscando vacantes…" /> : null}
          {vacantes?.length && !vacantes.some((v) => v.en_region) ? (
            <p className="nota">No encontramos vacantes en {region} para este trabajo. Estas son de otras regiones.</p>
          ) : null}
          {vacantes?.length ? (
            <ul className="lista-vacantes">
              {vacantes.map((v) => (
                <li key={v.id} className="tarjeta-empleo">
                  <span className="tarjeta-empleo__icono"><Icono nombre="maletin" /></span>
                  <div className="tarjeta-empleo__cuerpo">
                    <a className="tarjeta-empleo__titulo" href={v.url} target="_blank" rel="noreferrer">
                      {legible(v.titulo)} <Icono nombre="externo" tamaño={16} />
                    </a>
                    <p className="tarjeta-empleo__detalle">
                      {[v.empresa && legible(v.empresa), v.region, v.fecha_publicacion?.slice(0, 10)].filter(Boolean).join(' · ')}
                    </p>
                    <p className="etiquetas">
                      <span className={`etiqueta-chip ${v.es_simulada ? 'etiqueta-chip--ambar' : ''}`}>{v.es_simulada ? 'Simulada' : 'Empleos Perú'}</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          {vacantes && !vacantes.length ? (
            <p className="nota">Aún no hay vacantes cargadas para este trabajo. Búscalo en las bolsas de abajo.</p>
          ) : null}

          {avisos.length ? (
            <>
              <h2>Empleos de empresas registradas</h2>
              <ul className="lista-vacantes">
                {avisos.map((a) => <Aviso key={a.id} aviso={a} perfilId={perfilId} />)}
              </ul>
              {!perfilId ? <p className="nota">Para postular, empieza contando qué sabes hacer.</p> : null}
            </>
          ) : null}

          <h2>Búscalo también en otras bolsas</h2>
          <p className="nota">Se abre la búsqueda en cada página, con este trabajo{region ? ` en ${region}` : ''}. PURICHAMBA no guarda esos avisos.</p>
          <ul className="lista-bolsas">
            {enlacesBolsas(detalle.destino, region).map((b) => (
              <li key={b.id}>
                <a className="bolsa" href={b.url} target="_blank" rel="noreferrer">
                  <span>{b.nombre}{b.nota ? <span className="bolsa__nota"> · {b.nota}</span> : null}</span>
                  <Icono nombre="externo" tamaño={16} />
                </a>
              </li>
            ))}
          </ul>

          {perfilId ? (
            <div className="caja-pasaporte">
              <h2>Tu pasaporte</h2>
              <p className="ayuda">Comparte tus competencias con un empleador. Solo verá las que confirmaste, sin tus datos personales.</p>
              <Compartir perfilId={perfilId} />
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
