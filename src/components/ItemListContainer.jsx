import { Link, NavLink, useParams } from 'react-router-dom';
import { useContext, useEffect, useMemo, useState } from 'react';
import { CartContext, MAX_POR_PLATO } from './CartContext';
import Foto from './Foto';
import { CATEGORIAS, nombreCategoria } from '../utils/categorias';
import { formatearPrecio, tienePrecio, estaDisponible, limpiarDescripcion } from '../utils/formato';
import { useSeo } from '../hooks/useSeo';
import { obtenerMenu, menuDescargado, ordenarMenu, coincideBusqueda, ORDENES } from '../utils/menu';
import { ETIQUETAS, etiquetasDe } from '../utils/etiquetas';

const Etiquetas = ({ producto }) => {
  const lista = etiquetasDe(producto);
  if (lista.length === 0) return null;
  return (
    <ul className="etiquetas" aria-label="Etiquetas">
      {lista.map((e) => (
        <li key={e.clave} className={`etiqueta etiqueta--${e.clave}`}>
          <i className={`bi ${e.icono}`} aria-hidden="true"></i> {e.nombre}
        </li>
      ))}
    </ul>
  );
};

export { Etiquetas };

const TarjetaCargando = () => (
  <div className="tarjeta" aria-hidden="true">
    <div className="esqueleto" style={{ aspectRatio: '4 / 3', borderRadius: 0 }} />
    <div className="tarjeta__cuerpo">
      <div className="esqueleto" style={{ height: 22, width: '70%' }} />
      <div className="esqueleto" style={{ height: 14 }} />
      <div className="esqueleto" style={{ height: 14, width: '85%' }} />
      <div className="esqueleto" style={{ height: 38, marginTop: 12 }} />
    </div>
  </div>
);

function Tarjeta({ comida }) {
  const { addToCart } = useContext(CartContext);
  const [agregado, setAgregado] = useState(false);
  const conPrecio = tienePrecio(comida);

  const agregar = () => {
    setAgregado(addToCart(comida) > 0 ? 'si' : 'tope');
    setTimeout(() => setAgregado(false), 1400);
  };

  return (
    <article className="tarjeta">
      <Link to={`/product/${comida.id}`} className="tarjeta__foto-link" tabIndex={-1} aria-hidden="true">
        <Foto
          src={comida.foto}
          sizes="(max-width: 640px) 100vw, 300px"
          className="tarjeta__foto"
          loading="lazy"
        />
        {comida.categoria && <span className="tarjeta__categoria">{nombreCategoria(comida.categoria)}</span>}
      </Link>
      <div className="tarjeta__cuerpo">
        <h3 className="tarjeta__nombre">
          <Link to={`/product/${comida.id}`}>{comida.nombre}</Link>
        </h3>
        <Etiquetas producto={comida} />
        <p className="tarjeta__descripcion">{limpiarDescripcion(comida.descripcion)}</p>
        <div className="tarjeta__pie">
          {conPrecio ? (
            <span className="precio">{formatearPrecio(comida.precio)}</span>
          ) : (
            <span className="tarjeta__sin-precio">Precio a confirmar</span>
          )}
          <button
            className={`boton boton--chico ${agregado ? 'boton--secundario' : 'boton--primario'}`}
            onClick={agregar}
            disabled={!conPrecio}
            aria-label={conPrecio ? `Agregar ${comida.nombre} al carrito` : `${comida.nombre} todavía no tiene precio`}
          >
            {agregado === 'si' && <><i className="bi bi-check-lg" aria-hidden="true"></i> Agregado</>}
            {agregado === 'tope' && <><i className="bi bi-info-circle" aria-hidden="true"></i> Máximo {MAX_POR_PLATO}</>}
            {!agregado && (
              <><i className="bi bi-plus-lg" aria-hidden="true"></i> Agregar</>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function ItemListContainer() {
  const { categoria } = useParams();
  const [menu, setMenu] = useState(() => (menuDescargado() || []).filter(estaDisponible));
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(() => menuDescargado() === null);
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('nombre');
  const [etiqueta, setEtiqueta] = useState(''); // '' = todas

  // Se descarga todo el menú una vez; categorías, búsqueda y orden se resuelven acá sin volver a Firebase
  useEffect(() => {
    let vigente = true;
    // Si el menú ya está descargado, el cambio de sección es inmediato
    setCargando(menuDescargado() === null);
    setError(null);
    obtenerMenu()
      .then((lista) => vigente && setMenu(lista.filter(estaDisponible))) // Las comidas pausadas no se muestran
      .catch((err) => {
        console.error('Error obteniendo productos de Firebase: ', err);
        if (vigente) setError('No pudimos cargar el menú. Revisá tu conexión y volvé a intentar.');
      })
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [categoria]);

  const productos = useMemo(
    () =>
      ordenarMenu(
        menu.filter(
          (p) =>
            (!categoria || p.categoria === categoria) &&
            (!etiqueta || etiquetasDe(p).some((e) => e.clave === etiqueta)) &&
            coincideBusqueda(p, busqueda)
        ),
        orden
      ),
    [menu, categoria, etiqueta, busqueda, orden]
  );
  // Solo se ofrecen las etiquetas que tiene alguna comida del menú
  const etiquetasEnUso = useMemo(
    () => ETIQUETAS.filter((e) => menu.some((p) => etiquetasDe(p).some((x) => x.clave === e.clave))),
    [menu]
  );
  const buscando = busqueda.trim() !== '' || etiqueta !== '';
  const nombreEtiqueta = ETIQUETAS.find((e) => e.clave === etiqueta)?.nombre;

  const categoriaActual = CATEGORIAS.find((c) => c.clave === categoria);
  useSeo(
    categoriaActual?.nombre,
    categoriaActual ? `${categoriaActual.nombre} caseras en Córdoba: mirá el menú de Paula Foods y pedí por WhatsApp.` : undefined
  );

  return (
    <section id="menu" className="seccion">
      <div className="contenedor">
        <div className="menu__cabecera">
          <div>
            <span className="etiqueta-seccion">Nuestro menú</span>
            <h2 className="titulo-seccion">{categoriaActual ? categoriaActual.nombre : 'Todas las comidas'}</h2>
          </div>
          <nav className="filtros" aria-label="Categorías">
            <NavLink to="/#menu" end className={({ isActive }) => `filtro ${isActive ? 'filtro--activo' : ''}`}>
              Todas
            </NavLink>
            {CATEGORIAS.map((c) => (
              <NavLink
                key={c.clave}
                to={`/categorias/${c.clave}`}
                className={({ isActive }) => `filtro ${isActive ? 'filtro--activo' : ''}`}
              >
                {c.emoji} {c.nombre}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="menu__herramientas" role="search">
          <div className="buscador">
            <i className="bi bi-search buscador__icono" aria-hidden="true"></i>
            <label htmlFor="buscar-comida" className="visually-hidden">Buscar comida</label>
            <input
              id="buscar-comida"
              type="search"
              className="form-control buscador__campo"
              placeholder="Buscar: milanesa, pollo, tarta…"
              maxLength={40}
              autoComplete="off"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <label htmlFor="orden-menu" className="visually-hidden">Ordenar por</label>
          <select
            id="orden-menu"
            className="form-select menu__orden"
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
          >
            {ORDENES.map((o) => (
              <option key={o.clave} value={o.clave}>{o.nombre}</option>
            ))}
          </select>
          {etiquetasEnUso.length > 0 && (
            <div className="filtros filtros--etiquetas" role="group" aria-label="Filtrar por etiqueta">
              {etiquetasEnUso.map((e) => (
                <button
                  key={e.clave}
                  type="button"
                  className={`filtro filtro--chico ${etiqueta === e.clave ? 'filtro--activo' : ''}`}
                  aria-pressed={etiqueta === e.clave}
                  onClick={() => setEtiqueta((actual) => (actual === e.clave ? '' : e.clave))}
                >
                  <i className={`bi ${e.icono}`} aria-hidden="true"></i> {e.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="vacio">
            <div className="vacio__icono"><i className="bi bi-wifi-off" aria-hidden="true"></i></div>
            <p>{error}</p>
          </div>
        )}

        {!error && (
          <div className="grilla">
            {cargando
              ? Array.from({ length: 6 }, (_, i) => <TarjetaCargando key={i} />)
              : productos.map((comida) => <Tarjeta key={comida.id} comida={comida} />)}
          </div>
        )}

        {!cargando && !error && productos.length === 0 && (
          <div className="vacio">
            <div className="vacio__icono">
              <i className={`bi ${buscando ? 'bi-search' : 'bi-basket'}`} aria-hidden="true"></i>
            </div>
            {buscando ? (
              <>
                <p>
                  No encontramos comidas
                  {busqueda.trim() ? <> con &ldquo;{busqueda.trim()}&rdquo;</> : ''}
                  {nombreEtiqueta ? ` con la etiqueta ${nombreEtiqueta}` : ''}
                  {categoriaActual ? ` en ${categoriaActual.nombre}` : ''}.
                </p>
                <button
                  type="button"
                  className="boton boton--secundario boton--chico"
                  onClick={() => {
                    setBusqueda('');
                    setEtiqueta('');
                  }}
                >
                  Borrar filtros
                </button>
              </>
            ) : (
              <p>Por ahora no hay comidas en esta categoría.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ItemListContainer;
