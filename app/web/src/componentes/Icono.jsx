// Iconos en SVG en línea (sin librerías ni fuentes de iconos: la app carga con 3G).
// Trazos de 24 × 24, color heredado del texto (currentColor). Siempre decorativos: el texto al lado dice lo que significan.
const TRAZOS = {
  si: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  a_veces: <path d="M4 13c2.5-4 5-4 8 0s5.5 4 8 0" />,
  no: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  no_seguro: (
    <>
      <path d="M9 9.2a3 3 0 1 1 4.3 2.7c-.8.4-1.3 1-1.3 1.9v.7" />
      <circle cx="12" cy="18" r=".6" fill="currentColor" />
    </>
  ),
  microfono: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
    </>
  ),
  ubicacion: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  atras: <path d="M15 5l-7 7 7 7" />,
  adelante: <path d="M9 5l7 7-7 7" />,
  externo: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  certificado: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13.5L7.5 21l4.5-2.5 4.5 2.5-1.5-7.5" />
    </>
  ),
  curso: (
    <>
      <path d="M3 8l9-4 9 4-9 4-9-4z" />
      <path d="M7 10v5c1.5 1.5 3 2 5 2s3.5-.5 5-2v-5M21 8v5" />
    </>
  ),
  maletin: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
    </>
  ),
  compartir: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4" />
    </>
  ),
  copiar: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  chispa: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />,
  // Ocupaciones de origen (D-040)
  limpieza: (
    <>
      <path d="M9 3h5v4H9z" />
      <path d="M8 7h7l1.5 3v10a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V10L8 7z" />
      <path d="M14 3h3l1 2" />
    </>
  ),
  auxiliar_administrativo: (
    <>
      <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7z" />
      <path d="M8 13h8" />
    </>
  ),
  almacen: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
  cajero: (
    <>
      <rect x="4" y="11" width="16" height="9" rx="1.5" />
      <path d="M7 11V6h10v5M9.5 8.5h5M8 15h2M12 15h4" />
    </>
  ),
  vendedor: (
    <>
      <path d="M4 10l1.5-6h13L20 10" />
      <path d="M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" />
      <path d="M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20" />
    </>
  ),
  trabajo: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </>
  ),
};

export default function Icono({ nombre, tamaño = 22, className = '' }) {
  const trazo = TRAZOS[nombre] ?? TRAZOS.trabajo;
  return (
    <svg
      className={`icono ${className}`}
      width={tamaño}
      height={tamaño}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {trazo}
    </svg>
  );
}
