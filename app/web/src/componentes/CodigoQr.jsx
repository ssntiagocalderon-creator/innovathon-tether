import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Código QR dibujado en el celular, sin servicios externos (D-081). Corrección alta: se lee aunque la pantalla
// esté rayada o el afiche gastado.
export default function CodigoQr({ texto, etiqueta, tamaño = 240 }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    QRCode.toString(texto, { type: 'svg', errorCorrectionLevel: 'H', margin: 2, color: { dark: '#1b1f24', light: '#ffffff' } })
      .then(setSvg)
      .catch(() => setSvg(''));
  }, [texto]);

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'purichamba-qr.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!svg) return null;
  return (
    <figure className="qr">
      {/* El SVG lo genera la librería qrcode a partir del texto: no contiene HTML de terceros. */}
      <div className="qr__imagen" style={{ width: tamaño, height: tamaño }} role="img" aria-label={etiqueta}
        dangerouslySetInnerHTML={{ __html: svg }} />
      <button type="button" className="boton-enlace" onClick={descargar}>Descargar el QR</button>
    </figure>
  );
}
