// COMPONENTE COMPARTIDO: cascarón de todos los modales (título, cerrar, contenido y pie).

export default function Modal({ titulo, subtitulo, pequeno, onCerrar, pie, children }) {
  return (
    <div className="fondo-modal">
      <div className={pequeno ? "modal modal-chico" : "modal"} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-cabecera">
          <h2 className="modal-titulo">{titulo}</h2>
          <div className="modal-subtitulo">{subtitulo}</div>
          <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={onCerrar}>
            ×
          </button>
        </div>
        <div className="modal-cuerpo">{children}</div>
        <div className="modal-pie">{pie}</div>
      </div>
    </div>
  );
}
