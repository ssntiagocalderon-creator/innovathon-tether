import { useState } from 'react';
import { api } from '../api.js';
import { perfilPendiente, olvidarPerfilPendiente } from '../sesion.js';

// Entrar, crear cuenta y recuperar la cuenta (D-077 a D-079). Pensado para quien usa poco la tecnología:
// un solo campo para "correo o celular", letra grande y mensajes claros. La cuenta es opcional.
function Entrar({ alEntrar, cambiar }) {
  const [identificador, setIdentificador] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const { usuario } = await api.entrar(identificador, clave, perfilPendiente());
      olvidarPerfilPendiente();
      alEntrar(usuario);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar}>
      <label className="etiqueta" htmlFor="id-entrar">Tu correo o tu celular</label>
      <input id="id-entrar" className="campo-texto" autoComplete="username" required maxLength={200}
        placeholder="987 654 321 o tu@correo.pe" value={identificador} onChange={(e) => setIdentificador(e.target.value)} />
      <label className="etiqueta" htmlFor="clave-entrar">Tu clave</label>
      <input id="clave-entrar" className="campo-texto" type="password" autoComplete="current-password" required
        value={clave} onChange={(e) => setClave(e.target.value)} />
      {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
      <button type="submit" className="boton-principal" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
      <button type="button" className="boton-enlace" onClick={() => cambiar('recuperar')}>Olvidé mi clave</button>
      <button type="button" className="boton-secundario" onClick={() => cambiar('crear')}>No tengo cuenta: crear una</button>
    </form>
  );
}

function Crear({ alEntrar, cambiar }) {
  const [datos, setDatos] = useState({ nombre: '', correo: '', telefono: '', clave: '', acepta_privacidad: false });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const campo = (nombre) => (e) => setDatos((d) => ({ ...d, [nombre]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const { usuario } = await api.crearCuenta({ ...datos, perfil_id: perfilPendiente() });
      olvidarPerfilPendiente();
      alEntrar(usuario);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar}>
      <p className="ayuda">Con tu cuenta puedes ver tu pasaporte desde cualquier celular. Basta con tu celular <strong>o</strong> tu correo.</p>
      <label className="etiqueta" htmlFor="nombre">¿Cómo te llamamos? (opcional)</label>
      <input id="nombre" className="campo-texto" maxLength={60} autoComplete="given-name" value={datos.nombre} onChange={campo('nombre')} />
      <label className="etiqueta" htmlFor="telefono">Tu celular</label>
      <input id="telefono" className="campo-texto" inputMode="tel" autoComplete="tel" maxLength={15} placeholder="987 654 321"
        value={datos.telefono} onChange={campo('telefono')} />
      <label className="etiqueta" htmlFor="correo">Tu correo</label>
      <input id="correo" className="campo-texto" type="email" autoComplete="email" maxLength={200} value={datos.correo} onChange={campo('correo')} />
      <label className="etiqueta" htmlFor="clave">Elige una clave</label>
      <input id="clave" className="campo-texto" type="password" autoComplete="new-password" required minLength={8}
        value={datos.clave} onChange={campo('clave')} aria-describedby="clave-ayuda" />
      <p id="clave-ayuda" className="nota">Mínimo 8 letras o números. Puede ser una frase fácil de recordar, como «mi perro toby».</p>
      <label className="casilla">
        <input type="checkbox" checked={datos.acepta_privacidad} onChange={campo('acepta_privacidad')} required />
        <span>
          Acepto el <a href="#/privacidad" target="_blank" rel="noreferrer">aviso de privacidad</a>: mis datos solo se usan para
          mi pasaporte y para que me contacten las empresas a las que yo postule. Puedo borrar mi cuenta cuando quiera.
        </span>
      </label>
      {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
      <button type="submit" className="boton-principal" disabled={enviando}>{enviando ? 'Creando…' : 'Crear mi cuenta'}</button>
      <button type="button" className="boton-enlace" onClick={() => cambiar('entrar')}>Ya tengo cuenta: entrar</button>
    </form>
  );
}

function Recuperar({ alEntrar, cambiar }) {
  const [paso, setPaso] = useState(1);
  const [identificador, setIdentificador] = useState('');
  const [envio, setEnvio] = useState(null);
  const [codigo, setCodigo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const pedir = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      setEnvio(await api.pedirCodigo(identificador));
      setPaso(2);
    } catch (err) {
      setError(err.message);
    }
    setEnviando(false);
  };

  const confirmar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      const { usuario } = await api.recuperar(identificador, codigo, clave);
      alEntrar(usuario);
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  if (paso === 1) {
    return (
      <form className="formulario" onSubmit={pedir}>
        <p className="ayuda">Te enviamos un código de 6 números a tu celular (SMS) o a tu correo.</p>
        <label className="etiqueta" htmlFor="id-recuperar">El correo o el celular de tu cuenta</label>
        <input id="id-recuperar" className="campo-texto" required maxLength={200} value={identificador}
          onChange={(e) => setIdentificador(e.target.value)} />
        {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
        <button type="submit" className="boton-principal" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviarme un código'}</button>
        <button type="button" className="boton-enlace" onClick={() => cambiar('entrar')}>Volver a entrar</button>
      </form>
    );
  }
  return (
    <form className="formulario" onSubmit={confirmar}>
      <p className="ayuda">
        Si hay una cuenta con ese dato, enviamos un código a <strong>{envio?.enviado_a}</strong>. Vence en {envio?.minutos} minutos.
      </p>
      {envio?.codigo_demo ? (
        <p className="aviso-respaldo">Modo demostración: el código es <strong>{envio.codigo_demo}</strong>. En el servicio real llega por SMS o correo.</p>
      ) : null}
      <label className="etiqueta" htmlFor="codigo">Código</label>
      <input id="codigo" className="campo-texto campo-codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required
        value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
      <label className="etiqueta" htmlFor="clave-nueva">Tu clave nueva</label>
      <input id="clave-nueva" className="campo-texto" type="password" autoComplete="new-password" minLength={8} required
        value={clave} onChange={(e) => setClave(e.target.value)} />
      {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
      <button type="submit" className="boton-principal" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar y entrar'}</button>
      <button type="button" className="boton-enlace" onClick={() => setPaso(1)}>No me llegó: pedir otro código</button>
    </form>
  );
}

const TITULOS = { entrar: 'Entra a tu cuenta', crear: 'Crea tu cuenta', recuperar: 'Recupera tu cuenta' };

export default function PantallaCuenta({ modoInicial = 'entrar', alEntrar }) {
  const [modo, setModo] = useState(modoInicial);
  const Formulario = { entrar: Entrar, crear: Crear, recuperar: Recuperar }[modo];
  return (
    <section>
      <p className="paso">Mi cuenta</p>
      <h1>{TITULOS[modo]}</h1>
      <Formulario alEntrar={alEntrar} cambiar={setModo} />
      <p className="nota">La cuenta es opcional: puedes usar PURICHAMBA sin ella. Nunca te pediremos tu DNI ni tu clave por teléfono.</p>
    </section>
  );
}
