import cara from '../assets/guia-cara.webp';
import cuerpo from '../assets/guia.webp';

// Puri, la guía que acompaña cada paso con un consejo corto. Es una ilustración, no una persona real ni una funcionaria:
// el distintivo del chaleco se quitó de la imagen para que no parezca un logo oficial.
export const NOMBRE_GUIA = 'Puri';

// grande: ilustración de medio cuerpo (bienvenida). Si no, solo la cara junto al globo.
// vivo: el mensaje cambia según lo que hace la persona, así que se anuncia al lector de pantalla.
// clave: cambia cuando cambia el mensaje, para que el globo vuelva a aparecer.
export default function Guia({ children, grande = false, vivo = false, clave }) {
  return (
    <aside className={`guia ${grande ? 'guia--grande' : ''}`} aria-label={`Consejo de ${NOMBRE_GUIA}, tu guía`}>
      <img
        className="guia__imagen"
        src={grande ? cuerpo : cara}
        alt=""
        width={grande ? 440 : 176}
        height={grande ? 509 : 176}
        decoding="async"
      />
      <div className="guia__globo" aria-live={vivo ? 'polite' : undefined}>
        <p className="guia__nombre">{NOMBRE_GUIA} · tu guía</p>
        <div className="guia__texto" key={clave}>{children}</div>
      </div>
    </aside>
  );
}

// Cara pequeña para acompañar la barra de avance.
export function CaraGuia() {
  return <img className="guia-mini" src={cara} alt="" width={176} height={176} decoding="async" />;
}
