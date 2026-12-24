import Foto from './Foto';
import ItemListContainer from './ItemListContainer';
import InfoPedidos from './InfoPedidos';
import { useSeo } from '../hooks/useSeo';

const PASOS = [
  { icono: 'bi-hand-index-thumb', titulo: 'Elegí tus comidas', texto: 'Mirá el menú y sumá al carrito lo que tengas ganas de comer.' },
  { icono: 'bi-bag-check', titulo: 'Armá tu pedido', texto: 'Ajustá las cantidades, aclará variedad o guarnición y completá tus datos de entrega.' },
  { icono: 'bi-whatsapp', titulo: 'Confirmalo por WhatsApp', texto: 'Te llega el pedido armado: lo enviás y coordinamos la entrega.' },
];

// Cada foto del collage ocupa la mitad de su columna
const ANCHO_COLLAGE = '(max-width: 900px) 50vw, 280px';

function Inicio() {
  useSeo();

  return (
    <>
      <section className="portada">
        <div className="contenedor portada__interior">
          <div>
            <span className="portada__sello">
              <i className="bi bi-heart-fill" aria-hidden="true"></i> Hecho en casa, todos los días
            </span>
            <h1 className="portada__titulo">
              Comida casera, <em>hecha con amor</em>
            </h1>
            <p className="portada__bajada">
              Platos ricos y de calidad, preparados con ingredientes frescos y listos para llevar a tu casa, empresa
              o trabajo.
            </p>
            <div className="portada__acciones">
              <a href="#menu" className="boton boton--primario">
                Ver el menú <i className="bi bi-arrow-down" aria-hidden="true"></i>
              </a>
              <a href="#como-pedir" className="boton boton--secundario">
                ¿Cómo pido?
              </a>
            </div>
          </div>

          <div className="portada__collage" aria-hidden="true">
            <Foto src="/puchero.jpeg" sizes={ANCHO_COLLAGE} fetchPriority="high" className="portada__foto portada__foto--alta" />
            <Foto src="/tartitasVerdura.jpeg" sizes={ANCHO_COLLAGE} className="portada__foto" />
            <Foto src="/polloGrillado.jpeg" sizes={ANCHO_COLLAGE} className="portada__foto" />
          </div>
        </div>
      </section>

      <section id="como-pedir" className="seccion pasos">
        <div className="contenedor">
          <div className="pasos__cabecera">
            <span className="etiqueta-seccion">Así de fácil</span>
            <h2 className="titulo-seccion">Cómo pedir</h2>
            <p className="bajada-seccion">Sin registrarte ni descargar nada: elegís, armás el pedido y lo confirmás por WhatsApp.</p>
          </div>
          <ol className="pasos__lista">
            {PASOS.map((paso, i) => (
              <li key={paso.titulo} className="paso">
                <div className="paso__icono">
                  <i className={`bi ${paso.icono}`} aria-hidden="true"></i>
                  <span className="paso__numero">{i + 1}</span>
                </div>
                <div>
                  <h3>{paso.titulo}</h3>
                  <p>{paso.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <InfoPedidos />

      <ItemListContainer />
    </>
  );
}

export default Inicio;
