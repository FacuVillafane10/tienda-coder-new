import { infoConfirmada } from '../utils/infoNegocio';

// Lo que el cliente necesita saber antes de pedir: envío, horarios, anticipación y pago
function InfoPedidos() {
  const items = infoConfirmada();
  if (items.length === 0) return null;

  return (
    <section id="info-pedidos" className="seccion info-pedidos" aria-labelledby="info-pedidos-titulo">
      <div className="contenedor">
        <div className="pasos__cabecera">
          <span className="etiqueta-seccion">Antes de pedir</span>
          <h2 id="info-pedidos-titulo" className="titulo-seccion">Envíos, horarios y pagos</h2>
        </div>
        <div className="info-pedidos__grilla">
          {items.map((item) => (
            <div key={item.titulo} className="valor">
              <i className={`bi ${item.icono}`} aria-hidden="true"></i>
              <h3>{item.titulo}</h3>
              <p>{item.texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default InfoPedidos;
