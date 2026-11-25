import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Estado from '../componentes/Estado.jsx';

const ESTADOS = [['pendiente', 'Por verificar'], ['verificada', 'Verificadas'], ['rechazada', 'Rechazadas']];

function Empresa({ e, alCambiar }) {
  const [nota, setNota] = useState('');
  const [error, setError] = useState(null);
  const decidir = async (estado) => {
    setError(null);
    try {
      await api.verificarEmpresa(e.id, estado, nota);
      alCambiar();
    } catch (err) {
      setError(err.message);
    }
  };
  const p = e.padron;
  const cumple = p && p.estado === 'ACTIVO' && p.condicion === 'HABIDO';
  return (
    <li className={`sustento ${cumple ? 'sustento--tiene' : 'sustento--falta'}`}>
      <p><strong>{e.razon_social}</strong> · RUC {e.ruc} · {e.region} · {e.avisos} avisos</p>
      <p className="sustento__fuente">
        {p
          ? `Padrón SUNAT: ${p.razon_social} · ${p.estado} / ${p.condicion}${cumple ? '' : ' · NO cumple activo y habido'}`
          : 'El RUC no está en el padrón cargado. Revísalo en la consulta RUC de SUNAT antes de decidir.'}
        {' · '}<a href="https://e-consultaruc.sunat.gob.pe/" target="_blank" rel="noreferrer">Consulta RUC SUNAT</a>
      </p>
      {e.verificacion_nota ? <p className="sustento__fuente">Nota: {e.verificacion_nota}</p> : null}
      {e.verificacion_fuente ? <p className="sustento__fuente">Evidencia: {e.verificacion_fuente}</p> : null}
      <label className="sr-only" htmlFor={`nota-${e.id}`}>Nota</label>
      <input id={`nota-${e.id}`} className="campo-texto" placeholder="Nota (obligatoria si rechazas)" maxLength={500}
        value={nota} onChange={(ev) => setNota(ev.target.value)} />
      {error ? <p className="estado estado--error" role="alert">{error}</p> : null}
      <p className="acciones-fila">
        {e.verificacion_estado !== 'verificada' ? <button type="button" className="boton-chico" onClick={() => decidir('verificada')}>Verificar</button> : null}
        {e.verificacion_estado !== 'rechazada' ? <button type="button" className="boton-chico boton-chico--peligro" onClick={() => decidir('rechazada')}>Rechazar</button> : null}
        {e.verificacion_estado !== 'pendiente' ? <button type="button" className="boton-chico" onClick={() => decidir('pendiente')}>Volver a pendiente</button> : null}
      </p>
    </li>
  );
}

// Panel del MTPE (D-080): verificación de empresas y cifras agregadas. Solo cuentas verificador o admin.
export default function PantallaMtpe({ usuario }) {
  const [estado, setEstado] = useState('pendiente');
  const [empresas, setEmpresas] = useState(null);
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState(null);

  const cargar = () => {
    setEmpresas(null);
    api.adminEmpresas(estado).then(setEmpresas).catch((e) => setError(e.message));
    api.adminResumen().then(setResumen).catch(() => {});
  };
  useEffect(() => { if (usuario && usuario.rol !== 'persona') cargar(); }, [estado, usuario]);

  if (!usuario) return <section><h1>Panel del MTPE</h1><p className="ayuda">Entra con tu cuenta oficial. <a href="#/cuenta">Entrar</a></p></section>;
  if (usuario.rol === 'persona') return <section><h1>Panel del MTPE</h1><p className="estado estado--error">Tu cuenta no es una cuenta oficial del MTPE.</p></section>;

  return (
    <section>
      <p className="paso">Panel del MTPE · {usuario.rol}</p>
      <h1>Verificación de empresas</h1>
      <p className="ayuda">Solo se publican empleos formales (planilla, sueldo y seguro social). Confirma que el RUC esté activo y habido en SUNAT.</p>
      {resumen ? (
        <dl className="cifras">
          <div><dt>Pasaportes</dt><dd>{resumen.perfiles.total}</dd></div>
          <div><dt>Cuentas</dt><dd>{resumen.cuentas.total}</dd></div>
          <div><dt>Empresas por verificar</dt><dd>{resumen.empresas.pendientes}</dd></div>
          <div><dt>Empresas verificadas</dt><dd>{resumen.empresas.verificadas}</dd></div>
          <div><dt>Avisos activos</dt><dd>{resumen.avisos.activos}</dd></div>
          <div><dt>Postulaciones</dt><dd>{resumen.postulaciones.total}</dd></div>
        </dl>
      ) : null}
      <div className="pestanas" role="tablist">
        {ESTADOS.map(([id, texto]) => (
          <button key={id} type="button" role="tab" aria-selected={estado === id}
            className={`pestana ${estado === id ? 'pestana--activa' : ''}`} onClick={() => setEstado(id)}>{texto}</button>
        ))}
      </div>
      <Estado cargando={!empresas && !error} error={error} />
      {empresas?.length === 0 ? <p className="nota">No hay empresas en esta lista.</p> : null}
      <ul className="lista-sustento">
        {empresas?.map((e) => <Empresa key={e.id} e={e} alCambiar={cargar} />)}
      </ul>
    </section>
  );
}
