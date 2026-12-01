import Spinner from './Spinner.jsx';

export default function Estado({ cargando, error, mensaje = 'Cargando…' }) {
  if (error) return <p className="estado estado--error" role="alert">No pudimos cargar esto: {error}</p>;
  if (cargando) return <p className="estado estado--cargando" aria-live="polite"><Spinner /> {mensaje}</p>;
  return null;
}
