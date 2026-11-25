import { useEffect, useState } from 'react';
import { api } from '../api.js';
import CodigoQr from '../componentes/CodigoQr.jsx';

// QR que dirige a la app (D-081): para afiches en los Centros de Empleo, ferias laborales y volantes.
// Usa URL_PUBLICA de la API si está configurada; si no, la dirección desde la que se abrió la app.
export default function PantallaQr() {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    api.config()
      .then((c) => setUrl(c.url_publica || window.location.origin))
      .catch(() => setUrl(window.location.origin));
  }, []);

  return (
    <section className="afiche">
      <p className="paso">Comparte PURICHAMBA</p>
      <h1>Descubre a qué otros trabajos puedes pasar con lo que ya sabes hacer</h1>
      <p className="ayuda">Escanea con la cámara de tu celular. Es gratis y no necesitas cuenta.</p>
      {url ? <CodigoQr texto={url} etiqueta={`Código QR que abre ${url}`} tamaño={260} /> : null}
      <p className="enlace-compartido">{url}</p>
      <button type="button" className="boton-secundario no-imprimir" onClick={() => window.print()}>Imprimir afiche</button>
      <p className="nota">Para imprimir en alta calidad, el equipo genera el QR con <code>npm run qr</code> (docs/gobierno/qr).</p>
    </section>
  );
}
