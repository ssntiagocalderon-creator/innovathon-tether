import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';
import BotonVoz from '../componentes/BotonVoz.jsx';
import Icono from '../componentes/Icono.jsx';
import IndicadorPasos from '../componentes/IndicadorPasos.jsx';
import Spinner from '../componentes/Spinner.jsx';
import Guia, { CaraGuia } from '../componentes/Guia.jsx';
import { guardarSabes, sabesGuardado } from '../progreso.js';

const OPCIONES = [
  { valor: 'si', texto: 'Sí, lo hago' },
  { valor: 'a_veces', texto: 'A veces o con ayuda' },
  { valor: 'no', texto: 'No' },
  { valor: 'no_seguro', texto: 'No estoy seguro' },
];

const sinMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Pantalla 2: ¿Qué sabes hacer? La persona escribe algo breve; la IA propone y la persona confirma (D-004, D-012).
// Lo que contó y respondió se guarda en la pestaña (progreso.js): recargar o volver desde el mapa no lo borra.
export default function PantallaSabes({ ocupacion, ir, region }) {
  const guardado = useRef(sabesGuardado(ocupacion.id)).current;
  const [descripcion, setDescripcion] = useState(guardado?.descripcion ?? '');
  const [perfil, setPerfil] = useState(guardado?.perfil ?? null);
  const [respuestas, setRespuestas] = useState(guardado?.respuestas ?? {});
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [mas, setMas] = useState('');
  const [contandoMas, setContandoMas] = useState(false);
  const [avisoMas, setAvisoMas] = useState(null);
  const tarjetas = useRef({});

  useEffect(() => {
    guardarSabes(ocupacion.id, { descripcion, perfil, respuestas });
  }, [ocupacion.id, descripcion, perfil, respuestas]);

  const proponer = async () => {
    setCargando(true);
    setError(null);
    try {
      setPerfil(await api.crearPerfil(ocupacion.id, descripcion.trim(), region));
      setRespuestas({});
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  // "Cuéntanos más": la IA recibe todo lo que contó y marca lo que ahora reconoce; las respuestas se mantienen.
  const contarMas = async () => {
    setCargando(true);
    setError(null);
    setAvisoMas(null);
    try {
      const { competencias, reconocidas } = await api.contarMas(perfil.perfil_id, mas.trim());
      const citas = new Map(reconocidas.map((r) => [r.id, r.cita]));
      setPerfil((p) => ({
        ...p,
        competencias: [
          ...p.competencias.map((c) => (citas.has(c.id) ? { ...c, propuesta: true, cita: citas.get(c.id) } : c)),
          ...competencias,
        ],
      }));
      setMas('');
      setContandoMas(false);
      const total = competencias.length + reconocidas.length;
      setAvisoMas(total
        ? `Con lo que contaste reconocimos ${total} ${total === 1 ? 'tarea más' : 'tareas más'}: están marcadas arriba.`
        : 'No encontramos otras tareas en lo que contaste. Puedes intentarlo con otras palabras.');
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  const verMapa = async () => {
    setCargando(true);
    setError(null);
    try {
      const lista = Object.entries(respuestas).map(([competencia_id, respuesta]) => ({ competencia_id, respuesta }));
      await api.guardarRespuestas(perfil.perfil_id, lista);
      ir('mapa', { perfilId: perfil.perfil_id, ocupacion });
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  };

  // Al responder una tarea nueva, se acerca la siguiente sin responder (sin mover el foco del teclado).
  const responder = (id, valor) => {
    const primeraVez = !respuestas[id];
    setRespuestas((r) => ({ ...r, [id]: valor }));
    if (!primeraVez) return;
    const ids = perfil.competencias.map((c) => c.id);
    const siguiente = ids.slice(ids.indexOf(id) + 1).find((otro) => !respuestas[otro]);
    tarjetas.current[siguiente]?.scrollIntoView({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'center' });
  };

  const respondidas = perfil ? perfil.competencias.filter((c) => respuestas[c.id]).length : 0;
  const total = perfil?.competencias.length ?? 0;

  return (
    <section>
      <IndicadorPasos paso={2} detalle={ocupacion.nombre_simple} />
      <h1>¿Qué sabes hacer?</h1>

      {!perfil ? (
        <>
          <Guia vivo clave={cargando ? 'leyendo' : 'contar'}>
            {cargando
              ? <p>Estoy leyendo lo que me contaste. Dame unos segundos…</p>
              : <p>Cuéntame con tus palabras qué haces en un día normal de trabajo. Puedes tocar el micrófono y hablarme, o escribirlo. No hay respuestas malas: con lo que me cuentes preparo tus preguntas.</p>}
          </Guia>
          <BotonVoz
            grande
            alTranscribir={(texto) => setDescripcion((d) => (d.trim() ? `${d.trim()} ${texto}` : texto))}
          />
          <label className="etiqueta" htmlFor="descripcion">Lo que haces en tu trabajo</label>
          <textarea
            id="descripcion"
            className="campo-texto"
            rows={5}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej.: atiendo a los clientes, cobro en efectivo y con tarjeta, y cuadro la caja al cerrar."
          />
          <button type="button" className="boton-principal" onClick={proponer} disabled={cargando}>
            {cargando ? <><Spinner /> Leyendo lo que contaste…</>
              : descripcion.trim() ? 'Ver qué reconocemos' : 'Seguir sin escribir'}
          </button>
          <button type="button" className="boton-enlace boton-enlace--centrado" onClick={() => ir('mapa', { ocupacion })}>
            Solo quiero explorar a qué trabajos se parece
          </button>
        </>
      ) : (
        <>
          <Guia>
            <p>
              Estas son las {total} tareas oficiales de tu ocupación. Por cada una, dime si la haces.
              {perfil.competencias.some((c) => c.propuesta) ? ' Las que reconocí en lo que contaste tienen una nota azul, pero igual confírmalas tú.' : ''}
              {' '}Nada está marcado de antemano.
            </p>
          </Guia>
          <div className={`avance ${respondidas === total && total ? 'avance--completo' : ''}`} role="status" aria-live="polite">
            <span className="avance__texto">
              <CaraGuia />
              <span>
                Respondiste <strong>{respondidas}</strong> de {total}
                {respondidas === total && total ? ' · ¡Listo! Ya puedes ver tu mapa.'
                  : respondidas >= Math.ceil(total / 2) ? ' · ¡Vas bien!' : ''}
              </span>
            </span>
            <span className="avance__barra" aria-hidden="true">
              <span className="avance__relleno" style={{ width: `${total ? (respondidas / total) * 100 : 0}%` }} />
            </span>
          </div>
          <ol className="lista-competencias">
            {perfil.competencias.map((c, i) => (
              <li
                key={c.id}
                ref={(el) => { tarjetas.current[c.id] = el; }}
                className={`competencia ${c.propuesta ? 'competencia--propuesta' : ''} ${respuestas[c.id] ? 'competencia--respondida' : ''}`}
              >
                <p className="competencia__numero">Tarea {i + 1} de {total}</p>
                {c.propuesta ? (
                  <p className="competencia__cita">
                    <Icono nombre="chispa" tamaño={16} /> Lo reconocimos en lo que contaste: <q>{c.cita}</q>
                  </p>
                ) : null}
                <p className="competencia__texto" id={`texto-${c.id}`}>{c.texto_simple || c.descripcion}</p>
                <p className="competencia__codigo">Estándar {c.id} · MTPE</p>
                <fieldset className="respuestas" aria-describedby={`texto-${c.id}`}>
                  <legend className="sr-only">¿Lo haces?</legend>
                  {OPCIONES.map((o) => (
                    <label
                      key={o.valor}
                      className={`respuesta respuesta--${o.valor} ${respuestas[c.id] === o.valor ? 'respuesta--elegida' : ''}`}
                    >
                      <input
                        type="radio"
                        name={c.id}
                        value={o.valor}
                        checked={respuestas[c.id] === o.valor}
                        onChange={() => responder(c.id, o.valor)}
                      />
                      <Icono nombre={o.valor} tamaño={20} className="respuesta__icono" />
                      <span>{o.texto}</span>
                    </label>
                  ))}
                </fieldset>
              </li>
            ))}
          </ol>
          {contandoMas ? (
            <div className="contar-mas">
              <label className="etiqueta" htmlFor="mas">¿Qué más haces?</label>
              <textarea
                id="mas"
                className="campo-texto"
                rows={4}
                value={mas}
                onChange={(e) => setMas(e.target.value)}
                placeholder="Ej.: también ordeno la mercadería y hago el inventario."
              />
              <BotonVoz alTranscribir={(texto) => setMas((d) => (d.trim() ? `${d.trim()} ${texto}` : texto))} />
              <button type="button" className="boton-secundario" onClick={contarMas} disabled={cargando || !mas.trim()}>
                {cargando ? <><Spinner /> Buscando…</> : 'Buscar más preguntas'}
              </button>
            </div>
          ) : (
            <button type="button" className="boton-secundario" onClick={() => setContandoMas(true)}>
              ¿Sientes que faltó algo? Cuéntanos más
            </button>
          )}
          {avisoMas ? <p className="nota" aria-live="polite">{avisoMas}</p> : null}
          <div className="barra-accion">
            <button type="button" className="boton-principal" onClick={verMapa} disabled={cargando || respondidas === 0}>
              {cargando ? <><Spinner /> Un momento…</> : 'Ver mi mapa de trabajos'}
            </button>
            {respondidas === 0 ? <p className="barra-accion__nota">Responde al menos una tarea para ver tu mapa.</p> : null}
          </div>
        </>
      )}
      <Estado error={error} />
    </section>
  );
}
