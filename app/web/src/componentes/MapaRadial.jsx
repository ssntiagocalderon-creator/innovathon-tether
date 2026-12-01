// Mapa de transiciones: tu ocupación al centro y las demás alrededor.
// Más cerca del centro = más tareas que ya haces. Se puede tocar cada ocupación.
// Tamaños pensados para que el texto mida ~12 px reales en un celular de 360 px (el SVG se escala al ancho).
const ANCHO = 300;
const CENTRO = ANCHO / 2;
const RADIO_MIN = 72;
const RADIO_MAX = 128;
const MARGEN = 100; // espacio a los lados para que los nombres no se corten
const RADIO_CENTRO = 48;

// Tres niveles de cercanía, siempre acompañados del texto "Tienes X de Y tareas" en la lista.
export const nivelDe = (porcentaje) => (porcentaje >= 67 ? 'cerca' : porcentaje >= 34 ? 'media' : 'lejos');

// Parte un nombre en líneas cortas (máximo `lineas`), con «…» si no entra.
const enLineas = (texto, max, lineas) => {
  const resultado = [];
  let actual = '';
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (prueba.length <= max || !actual) actual = prueba;
    else { resultado.push(actual); actual = palabra; }
  }
  if (actual) resultado.push(actual);
  if (resultado.length > lineas) {
    const ultima = resultado.slice(lineas - 1).join(' ');
    return [...resultado.slice(0, lineas - 1), `${ultima.slice(0, max - 1)}…`];
  }
  return resultado.map((l) => (l.length > max ? `${l.slice(0, max - 1)}…` : l));
};

// Con 1 o 2 destinos, los puntos van en el arco de arriba con el nombre encima, y el dibujo se recorta
// a lo que se usa (sin la mitad de abajo vacía). Con 3 o más, se reparten en todo el círculo.
const angulosDe = (n) => {
  if (n === 1) return [-Math.PI / 2];
  if (n === 2) return [-Math.PI * 0.75, -Math.PI * 0.25];
  return Array.from({ length: n }, (_, i) => (2 * Math.PI * i) / n - Math.PI / 2);
};
const ALTO_LINEA = 19;

export default function MapaRadial({ origen, transiciones, alElegir, resaltado, alResaltar = () => {} }) {
  const pocos = transiciones.length <= 2;
  const angulos = angulosDe(transiciones.length || 1);
  const lineasCentro = enLineas(origen, 11, 3);

  const nodos = transiciones.map((t, i) => {
    const angulo = angulos[i];
    const r = RADIO_MAX - (RADIO_MAX - RADIO_MIN) * (t.porcentaje / 100);
    const x = CENTRO + r * Math.cos(angulo);
    const y = CENTRO + r * Math.sin(angulo);
    const radioPunto = 17 + Math.min(t.tiene, 6) * 1.2;
    // El nombre va hacia afuera del punto: a la izquierda, a la derecha, arriba o abajo según el lado del mapa.
    const cos = Math.cos(angulo);
    const sin = Math.sin(angulo);
    const lado = pocos || Math.abs(cos) < 0.35 ? 'middle' : cos > 0 ? 'start' : 'end';
    const lineas = enLineas(t.nombre_simple, 14, 2);
    const tx = lado === 'middle' ? x : x + Math.sign(cos) * (radioPunto + 6);
    const ty = lado === 'middle'
      ? (sin < 0 ? y - radioPunto - 8 - (lineas.length - 1) * ALTO_LINEA : y + radioPunto + 20)
      : y + 6 - ((lineas.length - 1) * ALTO_LINEA) / 2;
    return { t, i, x, y, radioPunto, lado, lineas, tx, ty, nivel: nivelDe(t.porcentaje) };
  });

  // Alto del dibujo: lo que ocupan los puntos y sus nombres (que pueden salir del círculo arriba o abajo).
  // Con 1 o 2 destinos se recorta la mitad de abajo, que queda vacía.
  const bordes = nodos.map((d) => ({
    arriba: Math.min(d.ty - 18, d.y - d.radioPunto),
    abajo: Math.max(d.ty + (d.lineas.length - 1) * ALTO_LINEA + 6, d.y + d.radioPunto),
  }));
  const arriba = Math.min(pocos ? Infinity : 0, ...bordes.map((b) => b.arriba)) - 10;
  const abajo = pocos ? CENTRO + RADIO_CENTRO + 14 : Math.max(ANCHO, ...bordes.map((b) => b.abajo)) + 10;

  return (
    <svg
      className={`mapa ${pocos ? 'mapa--recortado' : ''}`}
      viewBox={`${-MARGEN} ${arriba} ${ANCHO + 2 * MARGEN} ${abajo - arriba}`}
      role="group"
      aria-label={`Mapa de trabajos parecidos a ${origen}. Cada punto se puede abrir.`}
    >
      {[0, 0.5, 1].map((f) => (
        <circle key={f} cx={CENTRO} cy={CENTRO} r={RADIO_MIN + (RADIO_MAX - RADIO_MIN) * f} className="mapa__anillo" />
      ))}
      {nodos.map(({ t, i, x, y, radioPunto, lado, lineas, tx, ty, nivel }) => (
        <g
          key={t.destino}
          className={`mapa__nodo mapa__nodo--${nivel} ${resaltado === t.destino ? 'mapa__nodo--resaltado' : ''}`}
          style={{ '--i': i }}
          role="button"
          tabIndex={0}
          aria-label={`${t.nombre_simple}: ${t.rotulo}`}
          onClick={() => alElegir(t)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alElegir(t); }
          }}
          onMouseEnter={() => alResaltar(t.destino)}
          onMouseLeave={() => alResaltar(null)}
          onFocus={() => alResaltar(t.destino)}
          onBlur={() => alResaltar(null)}
        >
          <line x1={CENTRO} y1={CENTRO} x2={x} y2={y} className="mapa__linea" />
          <g className="mapa__marca" style={{ transformOrigin: `${x}px ${y}px` }}>
            <circle cx={x} cy={y} r={radioPunto} className="mapa__punto" />
            <text x={x} y={y + 5} textAnchor="middle" className="mapa__cifra">{t.porcentaje}%</text>
          </g>
          <text x={tx} y={ty} textAnchor={lado} className="mapa__texto">
            {lineas.map((l, j) => <tspan key={j} x={tx} dy={j ? ALTO_LINEA : 0}>{l}</tspan>)}
          </text>
        </g>
      ))}
      <circle cx={CENTRO} cy={CENTRO} r={RADIO_CENTRO} className="mapa__centro" />
      <text x={CENTRO} y={CENTRO + 5 - ((lineasCentro.length - 1) * 16) / 2} textAnchor="middle" className="mapa__centro-texto">
        {lineasCentro.map((l, j) => <tspan key={j} x={CENTRO} dy={j ? 16 : 0}>{l}</tspan>)}
      </text>
    </svg>
  );
}
