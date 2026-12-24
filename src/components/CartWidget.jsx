import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from '../assets/service/firebase';
import { CartContext, MAX_POR_PLATO } from './CartContext';
import Foto from './Foto';
import { formatearPrecio } from '../utils/formato';
import { WHATSAPP_POR_DEFECTO, obtenerWhatsApp } from '../utils/config';
import { menuDescargado } from '../utils/menu';
import { useSeo } from '../hooks/useSeo';

const CLAVE_DATOS = 'paulafoods-datos-cliente';

const DATOS_VACIOS = { nombre: '', entrega: 'envio', direccion: '', cuando: '', notas: '' };

// Se recuerdan nombre, tipo de entrega y dirección para el próximo pedido (no el día ni las notas)
const leerDatosGuardados = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_DATOS)) || {};
    return {
      ...DATOS_VACIOS,
      nombre: typeof guardado.nombre === 'string' ? guardado.nombre : '',
      entrega: guardado.entrega === 'retiro' ? 'retiro' : 'envio',
      direccion: typeof guardado.direccion === 'string' ? guardado.direccion : '',
    };
  } catch {
    return { ...DATOS_VACIOS };
  }
};

// Devuelve el primer campo obligatorio que falta, o null si está todo
const campoFaltante = (datos) => {
  if (!datos.nombre.trim()) return 'nombre';
  if (datos.entrega === 'envio' && !datos.direccion.trim()) return 'direccion';
  if (!datos.cuando.trim()) return 'cuando';
  return null;
};

const MENSAJES_FALTANTE = {
  nombre: 'Completá tu nombre para enviar el pedido.',
  direccion: 'Completá la dirección de entrega o elegí retirarlo.',
  cuando: 'Contanos para qué día y horario lo querés.',
};

const armarMensajePedido = (cart, total, datos) => {
  const lineas = cart.flatMap((item) => {
    const cantidad = item.quantity || 1;
    const linea = `• ${cantidad} x ${item.nombre}: ${formatearPrecio((item.precio || 0) * cantidad)}`;
    const nota = (item.nota || '').trim();
    return nota ? [linea, `   Aclaración: ${nota}`] : [linea];
  });

  const esEnvio = datos.entrega === 'envio';
  const entrega = esEnvio ? `Envío a ${datos.direccion.trim()}` : 'Lo retiro';
  const notas = datos.notas.trim();

  return [
    '¡Hola! Quiero hacer el siguiente pedido:',
    '',
    ...lineas,
    '',
    `Total: ${formatearPrecio(total)}${esEnvio ? ' (sin el envío)' : ''}`,
    '',
    `Nombre: ${datos.nombre.trim()}`,
    `Entrega: ${entrega}`,
    `Para cuándo: ${datos.cuando.trim()}`,
    ...(notas ? [`Notas: ${notas}`] : []),
  ].join('\n');
};

// Trae de Firebase los datos actuales de los platos del carrito.
// Devuelve { actuales: { id: producto | null }, incompleto } (incompleto = alguno no se pudo leer).
const leerPlatosActuales = async (ids) => {
  const resultados = await Promise.allSettled(ids.map((id) => getDoc(doc(db, 'productos', id))));
  const actuales = {};
  let incompleto = false;
  resultados.forEach((r, i) => {
    if (r.status === 'fulfilled') {
      actuales[ids[i]] = r.value.exists() ? { id: ids[i], ...r.value.data() } : null;
    } else {
      incompleto = true;
    }
  });
  return { actuales, incompleto };
};

const fotosPorId = (platos) => Object.fromEntries(platos.filter((p) => p?.foto).map((p) => [p.id, p.foto]));

const textoCambio = (cambio) =>
  cambio.tipo === 'quitado'
    ? `Sacamos "${cambio.nombre}" del carrito porque ya no está disponible.`
    : `${cambio.nombre} ${cambio.ahora > cambio.antes ? 'subió' : 'bajó'} de ${formatearPrecio(cambio.antes)} a ${formatearPrecio(cambio.ahora)}.`;

const AvisoCambios = ({ cambios }) =>
  cambios.length > 0 && (
    <div className="aviso aviso--atencion carrito__cambios" role="status">
      <i className="bi bi-arrow-repeat" aria-hidden="true"></i>
      <div>
        <strong>Actualizamos tu carrito con el menú de hoy.</strong>
        <ul>
          {cambios.map((c, i) => (
            <li key={i}>{textoCambio(c)}</li>
          ))}
        </ul>
      </div>
    </div>
  );

const CartWidget = () => {
  const { cart, removeFromCart, clearCart, updateQuantity, updateNota, sincronizarCarrito, getCartCount, getCartTotal } =
    useContext(CartContext);
  // Los precios guardados en el navegador pueden ser viejos: al abrir el carrito se verifican con Firebase.
  // También se traen las fotos, que no se guardan en el navegador por su peso.
  const [verificacion, setVerificacion] = useState(cart.length > 0 ? 'verificando' : 'listo'); // verificando | listo | error
  const [cambios, setCambios] = useState([]);
  const [fotos, setFotos] = useState(() => fotosPorId(menuDescargado() || []));
  // Se busca al abrir el carrito (no al tocar el botón) para que el celular no bloquee la ventana de WhatsApp
  const [numeroWhatsApp, setNumeroWhatsApp] = useState(WHATSAPP_POR_DEFECTO);
  const [datos, setDatos] = useState(leerDatosGuardados);
  const [faltante, setFaltante] = useState(null);
  const refNombre = useRef(null);
  const refDireccion = useRef(null);
  const refCuando = useRef(null);

  useSeo('Tu pedido');

  useEffect(() => {
    obtenerWhatsApp().then(setNumeroWhatsApp);
  }, []);

  useEffect(() => {
    const ids = cart.map((item) => item.id);
    if (ids.length === 0) return undefined;
    let vigente = true;

    leerPlatosActuales(ids)
      .then(({ actuales, incompleto }) => {
        if (!vigente) return;
        setFotos((previas) => ({ ...previas, ...fotosPorId(Object.values(actuales)) }));
        setCambios(sincronizarCarrito(actuales));
        setVerificacion(incompleto ? 'error' : 'listo');
      })
      .catch(() => vigente && setVerificacion('error'));

    return () => {
      vigente = false;
    };
    // Solo al abrir el carrito: después los cambios los hace el cliente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      const { nombre, entrega, direccion } = datos;
      localStorage.setItem(CLAVE_DATOS, JSON.stringify({ nombre, entrega, direccion }));
    } catch {
      // Almacenamiento bloqueado: los datos se completan cada vez
    }
  }, [datos]);

  const totalItems = getCartCount();
  const total = getCartTotal();

  const cambiar = (campo) => (e) => {
    const valor = e.target.value;
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (faltante === campo) setFaltante(null);
  };

  const enviarPedido = (e) => {
    e.preventDefault();
    if (cart.length === 0 || verificacion === 'verificando') return;
    const falta = campoFaltante(datos);
    if (falta) {
      setFaltante(falta);
      const refs = { nombre: refNombre, direccion: refDireccion, cuando: refCuando };
      refs[falta].current?.focus();
      return;
    }
    const mensaje = encodeURIComponent(armarMensajePedido(cart, total, datos));
    window.open(`https://wa.me/${numeroWhatsApp}?text=${mensaje}`, '_blank', 'noopener');
  };

  const vaciar = () => {
    if (window.confirm('¿Vaciar el carrito?')) clearCart();
  };

  if (cart.length === 0) {
    return (
      <div className="contenedor">
        <div className="error-pagina">
          <div className="error-pagina__numero"><i className="bi bi-bag" aria-hidden="true"></i></div>
          <h1>Tu carrito está vacío</h1>
          <AvisoCambios cambios={cambios} />
          <p>Elegí tus comidas del menú y armá tu pedido.</p>
          <Link to="/#menu" className="boton boton--primario">Ver el menú</Link>
        </div>
      </div>
    );
  }

  const esEnvio = datos.entrega === 'envio';

  return (
    <div className="contenedor seccion">
      <Link to="/#menu" className="volver">
        <i className="bi bi-arrow-left" aria-hidden="true"></i> Seguir comprando
      </Link>
      <h1 className="carrito__titulo">Tu pedido</h1>
      <AvisoCambios cambios={cambios} />

      <div className="carrito">
        <ul className="carrito__lista" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {cart.map((producto) => {
            const cantidad = producto.quantity || 1;
            const idNota = `nota-${producto.id}`;
            return (
              <li key={producto.id} className="linea">
                {fotos[producto.id] ? (
                  <Foto src={fotos[producto.id]} sizes="96px" className="linea__foto" />
                ) : (
                  <div className="linea__foto linea__foto--vacia" aria-hidden="true">
                    <i className="bi bi-egg-fried"></i>
                  </div>
                )}
                <div className="linea__datos">
                  <h2 className="linea__nombre">{producto.nombre}</h2>
                  <span className="linea__precio-unitario">{formatearPrecio(producto.precio)} c/u</span>
                  <div className="cantidad" role="group" aria-label={`Cantidad de ${producto.nombre}`}>
                    <button
                      className="boton-icono"
                      onClick={() => updateQuantity(producto.id, -1)}
                      disabled={cantidad <= 1}
                      aria-label="Restar uno"
                    >
                      <i className="bi bi-dash-lg" aria-hidden="true"></i>
                    </button>
                    <span className="cantidad__valor">{cantidad}</span>
                    <button
                      className="boton-icono"
                      onClick={() => updateQuantity(producto.id, 1)}
                      disabled={cantidad >= MAX_POR_PLATO}
                      aria-label={cantidad >= MAX_POR_PLATO ? `Máximo ${MAX_POR_PLATO} por plato` : 'Sumar uno'}
                    >
                      <i className="bi bi-plus-lg" aria-hidden="true"></i>
                    </button>
                  </div>
                  {cantidad >= MAX_POR_PLATO && (
                    <span className="linea__tope">
                      Máximo {MAX_POR_PLATO} por plato. Para más, consultanos por WhatsApp.
                    </span>
                  )}
                </div>
                <div className="linea__lado">
                  <span className="linea__subtotal">{formatearPrecio((producto.precio || 0) * cantidad)}</span>
                  <button
                    className="boton boton--fantasma boton--chico"
                    onClick={() => removeFromCart(producto.id)}
                    aria-label={`Quitar ${producto.nombre}`}
                  >
                    <i className="bi bi-trash3" aria-hidden="true"></i> Quitar
                  </button>
                </div>
                <div className="linea__nota">
                  <label htmlFor={idNota} className="visually-hidden">
                    Aclaración para {producto.nombre}
                  </label>
                  <input
                    id={idNota}
                    type="text"
                    className="form-control form-control-sm"
                    maxLength={120}
                    placeholder="Aclaración: variedad, guarnición, sin cebolla…"
                    value={producto.nota || ''}
                    onChange={(e) => updateNota(producto.id, e.target.value)}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="resumen">
          <h2>Resumen</h2>
          <div className="resumen__fila">
            <span>Productos</span>
            <span>{totalItems}</span>
          </div>
          <div className="resumen__total">
            <span>Total</span>
            <span className="precio">{formatearPrecio(total)}</span>
          </div>

          <form className="entrega" onSubmit={enviarPedido} noValidate>
            <h3 className="entrega__titulo">Datos para la entrega</h3>

            <div>
              <label htmlFor="pedido-nombre" className="form-label">Tu nombre</label>
              <input
                id="pedido-nombre"
                ref={refNombre}
                type="text"
                className={`form-control ${faltante === 'nombre' ? 'is-invalid' : ''}`}
                autoComplete="name"
                maxLength={60}
                value={datos.nombre}
                onChange={cambiar('nombre')}
                required
              />
            </div>

            <fieldset className="entrega__opciones">
              <legend className="form-label">¿Cómo lo recibís?</legend>
              <div className="form-check form-check-inline">
                <input
                  id="entrega-envio"
                  className="form-check-input"
                  type="radio"
                  name="entrega"
                  value="envio"
                  checked={esEnvio}
                  onChange={cambiar('entrega')}
                />
                <label className="form-check-label" htmlFor="entrega-envio">Envío</label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  id="entrega-retiro"
                  className="form-check-input"
                  type="radio"
                  name="entrega"
                  value="retiro"
                  checked={!esEnvio}
                  onChange={cambiar('entrega')}
                />
                <label className="form-check-label" htmlFor="entrega-retiro">Lo retiro</label>
              </div>
            </fieldset>

            {esEnvio && (
              <div>
                <label htmlFor="pedido-direccion" className="form-label">Dirección de entrega</label>
                <input
                  id="pedido-direccion"
                  ref={refDireccion}
                  type="text"
                  className={`form-control ${faltante === 'direccion' ? 'is-invalid' : ''}`}
                  autoComplete="street-address"
                  maxLength={120}
                  placeholder="Calle, número, barrio"
                  value={datos.direccion}
                  onChange={cambiar('direccion')}
                  required
                />
              </div>
            )}

            <div>
              <label htmlFor="pedido-cuando" className="form-label">¿Para qué día y horario?</label>
              <input
                id="pedido-cuando"
                ref={refCuando}
                type="text"
                className={`form-control ${faltante === 'cuando' ? 'is-invalid' : ''}`}
                maxLength={60}
                placeholder="Ej: martes al mediodía"
                value={datos.cuando}
                onChange={cambiar('cuando')}
                required
              />
            </div>

            <div>
              <label htmlFor="pedido-notas" className="form-label">
                Notas <span className="entrega__opcional">(opcional)</span>
              </label>
              <textarea
                id="pedido-notas"
                className="form-control"
                rows={2}
                maxLength={300}
                placeholder="Piso, timbre, algo que tengamos que saber"
                value={datos.notas}
                onChange={cambiar('notas')}
              />
            </div>

            {faltante && (
              <div className="aviso aviso--atencion" role="alert">
                <i className="bi bi-exclamation-circle" aria-hidden="true"></i> {MENSAJES_FALTANTE[faltante]}
              </div>
            )}

            {verificacion === 'error' && (
              <div className="aviso aviso--atencion">
                <i className="bi bi-wifi-off" aria-hidden="true"></i> No pudimos verificar los precios de hoy. Te los
                confirmamos por WhatsApp.
              </div>
            )}

            <button
              type="submit"
              className="boton boton--whatsapp boton--ancho"
              disabled={verificacion === 'verificando'}
            >
              {verificacion === 'verificando' ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true"></span> Actualizando precios…
                </>
              ) : (
                <>
                  <i className="bi bi-whatsapp" aria-hidden="true"></i> Enviar pedido por WhatsApp
                </>
              )}
            </button>
          </form>

          <p className="resumen__nota">
            Se abre WhatsApp con tu pedido listo para enviar. Ahí te confirmamos
            {esEnvio ? ' el costo del envío, la entrega y el pago.' : ' la entrega y el pago.'}
          </p>
          <button className="boton boton--fantasma boton--chico" onClick={vaciar}>
            Vaciar carrito
          </button>
        </aside>
      </div>
    </div>
  );
};

export default CartWidget;
