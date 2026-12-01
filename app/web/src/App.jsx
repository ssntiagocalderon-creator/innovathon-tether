import { useEffect, useState } from 'react';
import PantallaOcupacion from './pantallas/PantallaOcupacion.jsx';
import PantallaSabes from './pantallas/PantallaSabes.jsx';
import PantallaMapa from './pantallas/PantallaMapa.jsx';
import PantallaDetalle from './pantallas/PantallaDetalle.jsx';
import PantallaPasaporte from './pantallas/PantallaPasaporte.jsx';
import PantallaEmpresaRegistro from './pantallas/PantallaEmpresaRegistro.jsx';
import PantallaEmpresaPanel from './pantallas/PantallaEmpresaPanel.jsx';
import PantallaCuenta from './pantallas/PantallaCuenta.jsx';
import PantallaMiCuenta from './pantallas/PantallaMiCuenta.jsx';
import PantallaMtpe from './pantallas/PantallaMtpe.jsx';
import PantallaQr from './pantallas/PantallaQr.jsx';
import PantallaCertificacion from './pantallas/PantallaCertificacion.jsx';
import PantallaPrivacidad from './pantallas/PantallaPrivacidad.jsx';
import { api } from './api.js';
import { guardarRegion, regionGuardada } from './region.js';
import { guardarPila, pilaGuardada } from './progreso.js';
import Icono from './componentes/Icono.jsx';
import Estado from './componentes/Estado.jsx';

// Navegación simple con una pila de pantallas (sin librería de rutas).
// Rutas con URL propia: #/p/<token>, el pasaporte compartido; #/empresa, el registro de empresas;
// y #/empresa/<token>, el panel privado de la empresa (D-071).
const rutaDeLaUrl = () => {
  const { hash } = window.location;
  // #/m/<perfil>: el enlace que manda Puri por WhatsApp para abrir el mapa de esa persona en cualquier celular.
  const perfil = hash.match(/^#\/m\/([0-9a-f-]{36})$/i)?.[1];
  if (perfil) return { tipo: 'abrir_perfil', id: perfil };
  const pasaporte = hash.match(/^#\/p\/([\w-]+)$/)?.[1];
  if (pasaporte) return { tipo: 'pasaporte', token: pasaporte };
  const panel = hash.match(/^#\/empresa\/([\w-]+)$/)?.[1];
  if (panel) return { tipo: 'panel', token: panel };
  if (hash === '#/empresa') return { tipo: 'registro' };
  // Cuentas, panel del MTPE, QR, certificación y privacidad (D-077 a D-082).
  const fijas = { '#/cuenta': 'cuenta', '#/cuenta/nueva': 'cuenta_nueva', '#/cuenta/recuperar': 'recuperar', '#/mi-cuenta': 'mi_cuenta',
    '#/mtpe': 'mtpe', '#/qr': 'qr', '#/certificacion': 'certificacion', '#/privacidad': 'privacidad' };
  return fijas[hash] ? { tipo: fijas[hash] } : null;
};

// El recorrido (ocupación → sabes → mapa → detalle) vive en el historial del navegador: cada paso tiene su #/…
// y su pila de pantallas en history.state. Así el botón Atrás del celular vuelve al paso anterior en vez de salir
// de la app, y recargar la página no la manda al inicio (la pila también se guarda en sessionStorage).
const INICIAL = [{ pantalla: 'ocupacion' }];
const PASOS_RECORRIDO = ['sabes', 'mapa', 'detalle'];
const hashDe = (pantalla) => (pantalla === 'ocupacion' ? '#/' : `#/${pantalla}`);
const pasoDelHash = (hash) => {
  if (['', '#', '#/'].includes(hash)) return 'ocupacion';
  const paso = hash.replace(/^#\//, '');
  return PASOS_RECORRIDO.includes(paso) ? paso : null;
};

// StrictMode corre los efectos dos veces en desarrollo: el historial se rearma una sola vez.
let historialListo = false;

const pilaAlAbrir = () => {
  const guardada = pilaGuardada();
  const paso = pasoDelHash(window.location.hash);
  if (paso === 'ocupacion') return INICIAL;
  if (!guardada) return INICIAL;
  if (!paso) return guardada; // rutas fijas (#/cuenta, #/qr…): se conserva el recorrido para volver a él
  const hasta = guardada.map((p) => p.pantalla).lastIndexOf(paso);
  return hasta >= 0 ? guardada.slice(0, hasta + 1) : INICIAL;
};

export default function App() {
  const [pila, setPila] = useState(pilaAlAbrir);
  const [ruta, setRuta] = useState(rutaDeLaUrl);
  // Región donde la persona busca trabajo: se usa para el perfil y para filtrar vacantes.
  const [region, setRegion] = useState(regionGuardada);
  const cambiarRegion = (r) => {
    setRegion(r);
    guardarRegion(r);
  };
  const actual = pila.at(-1);
  // Cuenta con sesión abierta, o null. undefined mientras se consulta.
  const [usuario, setUsuario] = useState(undefined);
  useEffect(() => {
    api.yo().then((d) => setUsuario(d.usuario)).catch(() => setUsuario(null));
  }, []);
  const alEntrar = (u) => {
    setUsuario(u);
    window.location.hash = u.rol === 'persona' ? '#/mi-cuenta' : '#/mtpe';
  };
  // Lleva el recorrido a una pila nueva y deja una entrada en el historial.
  const navegar = (nueva) => {
    window.history.pushState({ pila: nueva }, '', hashDe(nueva.at(-1).pantalla));
    setRuta(null);
    setPila(nueva);
  };
  const alSalir = () => {
    setUsuario(null);
    navegar(INICIAL);
  };
  const abrirPerfil = (p) => {
    navegar([...INICIAL, { pantalla: 'mapa', ocupacion: { id: p.ocupacion_id, nombre_simple: p.ocupacion }, perfilId: p.id }]);
  };

  // Enlace #/m/<perfil>: se busca la ocupación del perfil y se abre su mapa; Atrás lleva al inicio.
  useEffect(() => {
    if (ruta?.tipo !== 'abrir_perfil') return;
    api.resumenPerfil(ruta.id)
      .then((p) => {
        window.history.replaceState({ pila: INICIAL }, '', hashDe('ocupacion'));
        abrirPerfil(p);
      })
      .catch(() => setRuta({ tipo: 'perfil_no_encontrado' }));
  }, [ruta]);

  // Al abrir: si se recuperó un recorrido (recarga), se rearma el historial paso a paso para que Atrás funcione.
  useEffect(() => {
    if (historialListo) return;
    historialListo = true;
    if (ruta) {
      window.history.replaceState({ pila }, '');
      return;
    }
    window.history.replaceState({ pila: pila.slice(0, 1) }, '', hashDe(pila[0].pantalla));
    for (let i = 2; i <= pila.length; i += 1) {
      window.history.pushState({ pila: pila.slice(0, i) }, '', hashDe(pila[i - 1].pantalla));
    }
  }, []);

  useEffect(() => {
    guardarPila(pila);
  }, [pila]);

  useEffect(() => {
    const alCambiar = () => setRuta(rutaDeLaUrl());
    // Atrás/adelante del navegador, y también los enlaces #/… (el navegador dispara popstate al cambiar el #).
    const alMoverse = (e) => {
      if (e.state?.pila) setPila(e.state.pila);
      else if (pasoDelHash(window.location.hash) === 'ocupacion') setPila(INICIAL);
      setRuta(rutaDeLaUrl());
    };
    window.addEventListener('hashchange', alCambiar);
    window.addEventListener('popstate', alMoverse);
    return () => {
      window.removeEventListener('hashchange', alCambiar);
      window.removeEventListener('popstate', alMoverse);
    };
  }, []);

  // Llaves obligatorias: en Chrome reciente scrollTo devuelve una promesa, y React la tomaría como limpieza.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pila.length]);

  const ir = (pantalla, datos = {}) => navegar([...pila, { pantalla, ...datos }]);
  const volver = () => window.history.back();
  const inicio = () => navegar(INICIAL);

  let contenido;
  if (ruta?.tipo === 'pasaporte') contenido = <PantallaPasaporte token={ruta.token} />;
  else if (ruta?.tipo === 'registro') contenido = <PantallaEmpresaRegistro />;
  else if (ruta?.tipo === 'panel') contenido = <PantallaEmpresaPanel token={ruta.token} />;
  else if (['cuenta', 'cuenta_nueva', 'recuperar'].includes(ruta?.tipo)) {
    const modo = { cuenta: 'entrar', cuenta_nueva: 'crear', recuperar: 'recuperar' }[ruta.tipo];
    contenido = usuario ? <PantallaMiCuenta alSalir={alSalir} alCambiarUsuario={setUsuario} abrirPerfil={abrirPerfil} />
      : <PantallaCuenta key={modo} modoInicial={modo} alEntrar={alEntrar} />;
  } else if (ruta?.tipo === 'mi_cuenta') {
    contenido = usuario === undefined ? null
      : usuario ? <PantallaMiCuenta alSalir={alSalir} alCambiarUsuario={setUsuario} abrirPerfil={abrirPerfil} />
        : <PantallaCuenta modoInicial="entrar" alEntrar={alEntrar} />;
  } else if (ruta?.tipo === 'mtpe') contenido = usuario === undefined ? null : <PantallaMtpe usuario={usuario} />;
  else if (ruta?.tipo === 'qr') contenido = <PantallaQr />;
  else if (ruta?.tipo === 'certificacion') contenido = <PantallaCertificacion />;
  else if (ruta?.tipo === 'privacidad') contenido = <PantallaPrivacidad />;
  else if (ruta?.tipo === 'abrir_perfil') contenido = <Estado cargando mensaje="Abriendo tu mapa…" />;
  else if (ruta?.tipo === 'perfil_no_encontrado') {
    contenido = <Estado error="ese enlace ya no existe. Toca PURICHAMBA, arriba, para empezar de nuevo." />;
  }
  else if (actual.pantalla === 'ocupacion') contenido = <PantallaOcupacion ir={ir} region={region} cambiarRegion={cambiarRegion} />;
  else if (actual.pantalla === 'sabes') contenido = <PantallaSabes {...actual} ir={ir} region={region} />;
  else if (actual.pantalla === 'mapa') contenido = <PantallaMapa {...actual} ir={ir} usuario={usuario} />;
  else if (actual.pantalla === 'detalle') contenido = <PantallaDetalle {...actual} ir={ir} region={region} />;

  return (
    <div className="marco">
      <header className="encabezado">
        <div className="encabezado__barra">
          <span className="encabezado__marca">gob.pe</span>
          <span className="encabezado__aviso">Prototipo de concurso · no es un sitio oficial</span>
        </div>
        <div className="encabezado__titulo">
          {pila.length > 1 && !ruta ? (
            <button type="button" className="enlace-volver" onClick={volver}>
              <Icono nombre="atras" tamaño={20} /> Volver
            </button>
          ) : null}
          <button type="button" className="nombre-app" onClick={inicio}>PURICHAMBA</button>
          <a className="enlace-cuenta" href={usuario ? (usuario.rol === 'persona' ? '#/mi-cuenta' : '#/mtpe') : '#/cuenta'}>
            {usuario ? (usuario.nombre || 'Mi cuenta') : 'Entrar'}
          </a>
        </div>
      </header>
      <main className="contenido">{contenido}</main>
      <footer className="pie">
        Datos: Matriz de Estándares de Competencia Laboral del MTPE (04-09-2026). La IA propone; tú decides. Nada aquí es una certificación.
        <nav className="pie__enlaces" aria-label="Más">
          <a href="#/certificacion">Certifica lo que sabes</a> · <a href="#/qr">Comparte con un QR</a> · <a href="#/privacidad">Privacidad</a>
          {' · '}<a href="#/empresa">Para empresas</a>
        </nav>
      </footer>
    </div>
  );
}
