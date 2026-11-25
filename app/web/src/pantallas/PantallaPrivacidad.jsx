// Aviso de privacidad en lenguaje simple (Ley 29733 y su reglamento, DS 016-2024-JUS). Borrador del equipo:
// el texto final lo valida la Oficina de Asesoría Jurídica y el Oficial de Datos Personales del MTPE
// (docs/gobierno/02_MARCO_LEGAL.md). Los campos entre corchetes los completa el MTPE.
export default function PantallaPrivacidad() {
  return (
    <section className="texto-legal">
      <p className="paso">Aviso de privacidad · borrador para revisión del MTPE</p>
      <h1>Cómo cuidamos tus datos</h1>
      <h2>Quién es responsable</h2>
      <p>El Ministerio de Trabajo y Promoción del Empleo (MTPE) sería el titular del banco de datos de PURICHAMBA, inscrito ante la
        Autoridad Nacional de Protección de Datos Personales [código de inscripción por asignar].</p>
      <h2>Qué datos guardamos</h2>
      <ul>
        <li>Sin cuenta: la ocupación que elegiste, lo que escribiste o dijiste sobre tu trabajo, tus respuestas y tu región.</li>
        <li>Con cuenta: además, tu celular o correo (uno basta), un nombre si quieres darlo y tu clave protegida (nadie puede leerla).</li>
        <li>Si postulas: el teléfono o correo que tú dejes, solo para esa empresa.</li>
        <li><strong>No pedimos tu DNI, tu dirección ni tu foto.</strong> Tu voz se convierte en texto y el audio no se guarda.</li>
      </ul>
      <h2>Para qué</h2>
      <ul>
        <li>Mostrarte a qué trabajos puedes pasar y qué te falta.</li>
        <li>Que puedas volver a ver tu pasaporte y recuperar tu cuenta.</li>
        <li>Cifras agregadas para el MTPE, sin nombres ni contactos.</li>
      </ul>
      <p>No vendemos ni cedemos tus datos. Una empresa solo ve tu pasaporte si tú postulas a su aviso o le das el enlace o el QR.</p>
      <h2>La inteligencia artificial</h2>
      <p>La IA te propone qué tareas describiste; tú decides cada una. El porcentaje sale de una fórmula fija, no de la IA, y
        ninguna decisión sobre ti la toma una máquina sola.</p>
      <h2>Tus derechos</h2>
      <p>Puedes ver, corregir, borrar y oponerte al uso de tus datos (derechos ARCO). Desde «Mi cuenta» descargas tus datos y
        borras tu cuenta. También puedes escribir a [correo del Oficial de Datos Personales del MTPE] o reclamar ante la Autoridad
        Nacional de Protección de Datos Personales.</p>
      <h2>Cuánto tiempo</h2>
      <p>Tus datos se guardan mientras tengas la cuenta. Los pasaportes sin cuenta se borran a los [plazo por definir] meses sin uso.</p>
    </section>
  );
}
