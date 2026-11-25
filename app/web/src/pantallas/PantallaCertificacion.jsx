// Ruta de certificación (D-082), inspirada en el modelo chileno de ChileValora: lo que la persona declara en la app
// es el primer escalón; el MTPE ya tiene centros autorizados que evalúan y certifican en el puesto de trabajo.
// El detalle del programa propuesto está en docs/gobierno/05_PROGRAMA_CERTIFICACION.md.
const LISTADO = 'https://www.gob.pe/institucion/mtpe/informes-publicaciones/7581793-listado-de-centros-de-certificacion-de-competencias-laborales-autorizados-2021-2026';
const CERTIFICATE = 'https://mtpe.trabajo.gob.pe/certificatuscompetencias/certificate/';

const ESCALONES = [
  ['1', 'Declarado', 'Tú confirmas en PURICHAMBA las tareas que haces. Es tu pasaporte: gratis, en 3 minutos.', 'Hoy en la app'],
  ['2', 'Respaldado', 'Un empleador o un Centro de Empleo confirma que haces esas tareas.', 'Propuesto al MTPE'],
  ['3', 'Certificado', 'Un centro autorizado por el MTPE te evalúa trabajando y te da un certificado oficial con validez nacional.', 'Ya existe: centros autorizados'],
];

export default function PantallaCertificacion() {
  return (
    <section>
      <p className="paso">Certifica lo que sabes</p>
      <h1>De lo que sabes hacer a un certificado oficial</h1>
      <p className="ayuda">Muchas personas aprendieron trabajando y no tienen un papel que lo pruebe. La certificación de competencias laborales del MTPE lo reconoce.</p>
      <ol className="escalones">
        {ESCALONES.map(([n, titulo, texto, estado]) => (
          <li key={n} className="escalon">
            <span className="escalon__numero" aria-hidden="true">{n}</span>
            <div>
              <p className="escalon__titulo">{titulo} <span className="escalon__estado">{estado}</span></p>
              <p>{texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2>¿Dónde me certifico?</h2>
      <p>
        En el <a href={LISTADO} target="_blank" rel="noreferrer">listado oficial de centros de certificación autorizados por el MTPE</a> (al
        16-09-2026). En cada transición de tu mapa, PURICHAMBA te muestra el centro en Lima para esa tarea, si lo hay.
        También puedes ver el directorio <a href={CERTIFICATE} target="_blank" rel="noreferrer">Certifícate</a>.
      </p>
      <p className="nota">
        Por qué tres escalones: en Chile, ChileValora certifica competencias de personas que aprendieron trabajando, con estándares
        construidos junto a empresas y trabajadores. El MTPE ya tiene los estándares y los centros; PURICHAMBA agrega la puerta de
        entrada, que es reconocer lo que la persona ya hace. Los costos y plazos de cada centro se consultan en el centro.
      </p>
    </section>
  );
}
