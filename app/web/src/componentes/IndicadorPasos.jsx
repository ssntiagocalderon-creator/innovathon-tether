// Indicador de los tres pasos del recorrido (patrón usa-step-indicator de USWDS, adaptado).
// El texto "Paso N de 3" se mantiene para lectores de pantalla y para quien no interpreta las barras.
const PASOS = ['Tu trabajo', 'Lo que sabes', 'Tu mapa'];

export default function IndicadorPasos({ paso, detalle }) {
  return (
    <nav className="pasos" aria-label="Progreso">
      <ol className="pasos__lista">
        {PASOS.map((nombre, i) => {
          const n = i + 1;
          const estado = n < paso ? 'hecho' : n === paso ? 'actual' : 'pendiente';
          return (
            <li key={nombre} className={`pasos__segmento pasos__segmento--${estado}`} aria-current={n === paso ? 'step' : undefined}>
              <span className="pasos__nombre">{nombre}</span>
            </li>
          );
        })}
      </ol>
      <p className="pasos__texto">
        Paso {paso} de {PASOS.length}{detalle ? <span className="pasos__detalle"> · {detalle}</span> : null}
      </p>
    </nav>
  );
}
