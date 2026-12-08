import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';
import CodigoQr from '../componentes/CodigoQr.jsx';

const fecha = (iso) => new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

// Mi perfil (D-077): nombre, correo y celular, mis pasaportes, cambiar clave, descargar mis datos y borrar la cuenta.
export default function PantallaMiCuenta({ alSalir, alCambiarUsuario, abrirPerfil }) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [claves, setClaves] = useState({ actual: '', nueva: '' });
  const [borrar, setBorrar] = useState('');
  const [qrDe, setQrDe] = useState(null);

  const cargar = () => api.yo().then((d) => {
    setDatos(d);
    setForm({ nombre: d.usuario.nombre || '', correo: d.usuario.correo || '', telefono: d.usuario.telefono?.replace('+51', '') || '' });
  }).catch((e) => setError(e.message));
  useEffect(() => { cargar(); }, []);

  if (!datos || !form) return <Estado cargando={!error} error={error} />;
  const { usuario, perfiles } = datos;
  const campo = (n) => (e) => setForm((f) => ({ ...f, [n]: e.target.value }));

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje(null);
    try {
      const { usuario: u } = await api.actualizarYo(form);
      alCambiarUsuario(u);
      setMensaje({ ok: true, texto: 'Guardamos tus datos.' });
      cargar();
    } catch (err) {
      setMensaje({ ok: false, texto: err.message });
    }
  };

  const cambiarClave = async (e) => {
    e.preventDefault();
    setMensaje(null);
    try {
      await api.cambiarClave(claves.actual, claves.nueva);
      setClaves({ actual: '', nueva: '' });
      setMensaje({ ok: true, texto: 'Cambiamos tu clave. Se cerró tu sesión en los otros celulares.' });
    } catch (err) {
      setMensaje({ ok: false, texto: err.message });
    }
  };

  const borrarCuenta = async (e) => {
    e.preventDefault();
    if (!window.confirm('¿Borrar tu cuenta y tus pasaportes? No se puede deshacer.')) return;
    try {
      await api.borrarCuenta(borrar);
      alSalir();
    } catch (err) {
      setMensaje({ ok: false, texto: err.message });
    }
  };

  const salir = async () => {
    await api.salir().catch(() => {});
    alSalir();
  };

  // Como el QR de la app (#/qr, D-081): URL_PUBLICA si está configurada; si no, la dirección desde la que se abrió.
  const verQr = async (p) => {
    const token = p.token_publico || (await api.compartir(p.id)).token;
    const base = await api.config().then((c) => c.url_publica || window.location.origin).catch(() => window.location.origin);
    setQrDe({ ...p, enlace: `${base}/#/p/${token}` });
  };

  return (
    <section>
      <p className="paso">Mi cuenta</p>
      <h1>Hola{usuario.nombre ? `, ${usuario.nombre}` : ''}</h1>
      {usuario.rol !== 'persona' ? (
        <p className="aviso-respaldo">Cuenta oficial del MTPE ({usuario.rol}). <a href="#/mtpe">Abrir el panel del MTPE</a></p>
      ) : null}
      {mensaje ? <p className={mensaje.ok ? 'estado estado--ok' : 'estado estado--error'} role="status">{mensaje.texto}</p> : null}

      <h2>Mis pasaportes</h2>
      {perfiles.length ? (
        <ul className="lista-sustento">
          {perfiles.map((p) => (
            <li key={p.id} className="sustento sustento--tiene">
              <p><strong>{p.ocupacion}</strong> · {p.confirmadas} tareas confirmadas · {fecha(p.creado_en)}</p>
              <p className="acciones-fila">
                <button type="button" className="boton-enlace" onClick={() => abrirPerfil(p)}>Ver mi mapa</button>
                <button type="button" className="boton-enlace" onClick={() => verQr(p)}>Mostrar QR para el empleador</button>
              </p>
            </li>
          ))}
        </ul>
      ) : <p className="nota">Aún no tienes pasaportes. <a href="#/">Haz el primero</a>: toma 3 minutos.</p>}
      {qrDe ? (
        <div className="qr-caja">
          <p>El empleador escanea este código y ve tu pasaporte de <strong>{qrDe.ocupacion}</strong> (solo lectura, sin tu teléfono ni tu nombre).</p>
          <CodigoQr texto={qrDe.enlace} etiqueta={`QR del pasaporte de ${qrDe.ocupacion}`} />
          <p className="enlace-compartido">{qrDe.enlace}</p>
        </div>
      ) : null}

      <h2>Mis datos</h2>
      <form className="formulario" onSubmit={guardar}>
        <label className="etiqueta" htmlFor="mc-nombre">Nombre (opcional)</label>
        <input id="mc-nombre" className="campo-texto" maxLength={60} value={form.nombre} onChange={campo('nombre')} />
        <label className="etiqueta" htmlFor="mc-tel">Celular</label>
        <input id="mc-tel" className="campo-texto" inputMode="tel" maxLength={15} value={form.telefono} onChange={campo('telefono')} />
        <label className="etiqueta" htmlFor="mc-correo">Correo</label>
        <input id="mc-correo" className="campo-texto" type="email" maxLength={200} value={form.correo} onChange={campo('correo')} />
        <p className="nota">Usamos tu celular o correo solo para recuperar tu cuenta. A una empresa solo le llega el contacto que tú dejes al postular.</p>
        <button type="submit" className="boton-principal">Guardar mis datos</button>
      </form>

      <h2>Cambiar mi clave</h2>
      <form className="formulario" onSubmit={cambiarClave}>
        <label className="etiqueta" htmlFor="mc-actual">Clave actual</label>
        <input id="mc-actual" className="campo-texto" type="password" autoComplete="current-password" required
          value={claves.actual} onChange={(e) => setClaves((c) => ({ ...c, actual: e.target.value }))} />
        <label className="etiqueta" htmlFor="mc-nueva">Clave nueva</label>
        <input id="mc-nueva" className="campo-texto" type="password" autoComplete="new-password" minLength={8} required
          value={claves.nueva} onChange={(e) => setClaves((c) => ({ ...c, nueva: e.target.value }))} />
        <button type="submit" className="boton-secundario">Cambiar clave</button>
      </form>

      <h2>Tus derechos sobre tus datos</h2>
      <p className="nota">
        Por la Ley 29733 puedes ver, corregir y borrar tus datos. <a href="/api/cuentas/yo/datos" download>Descargar todos mis datos</a> ·{' '}
        <a href="#/privacidad">Aviso de privacidad</a>
      </p>
      <button type="button" className="boton-secundario" onClick={salir}>Salir de mi cuenta</button>

      {/* Cerrado por defecto: borrar la cuenta no se puede deshacer y no debe estar a un toque por error. */}
      <details className="zona-peligro">
        <summary>Borrar mi cuenta</summary>
        <form className="formulario" onSubmit={borrarCuenta}>
          <p className="nota">Se borran tu cuenta y tus pasaportes. No se puede deshacer.</p>
          <label className="etiqueta" htmlFor="mc-borrar">Para borrar tu cuenta, escribe tu clave</label>
          <input id="mc-borrar" className="campo-texto" type="password" required value={borrar} onChange={(e) => setBorrar(e.target.value)} />
          <button type="submit" className="boton-peligro">Borrar mi cuenta y mis pasaportes</button>
        </form>
      </details>
    </section>
  );
}
