import { collection, getDocs } from 'firebase/firestore/lite';
import { db } from '../assets/service/firebase';
import { etiquetasDe } from './etiquetas';

// El menú se descarga una vez y se reutiliza al cambiar de categoría o al buscar:
// antes cada categoría volvía a pedir todas las comidas (con sus fotos) a Firebase.
// Se vuelve a pedir si pasaron más de 5 minutos, por si Paula cambió algo.
const VIGENCIA_MS = 5 * 60 * 1000;
let guardado = null; // { cuando, promesa, lista (cuando ya llegó) }

const vigente = () => guardado !== null && Date.now() - guardado.cuando < VIGENCIA_MS;

// El menú si ya está descargado, o null. Permite dibujar al instante, sin pasar por "cargando"
export const menuDescargado = () => (vigente() ? guardado.lista : null);

export const obtenerMenu = () => {
  if (vigente()) return guardado.promesa;

  const promesa = getDocs(collection(db, 'productos')).then((snapshot) =>
    snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
  );
  const pedido = { cuando: Date.now(), promesa, lista: null };
  guardado = pedido;
  promesa.then(
    (lista) => {
      pedido.lista = lista;
    },
    () => {
      if (guardado === pedido) guardado = null; // si falló, el próximo intento vuelve a pedirlo
    }
  );
  return promesa;
};

// El panel lo llama después de guardar, así la tienda muestra el cambio enseguida
export const olvidarMenu = () => {
  guardado = null;
};

// Para buscar sin importar mayúsculas ni tildes ("noquis" encuentra "Ñoquis")
export const normalizarTexto = (texto = '') =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export const ORDENES = [
  { clave: 'nombre', nombre: 'Nombre (A-Z)' },
  { clave: 'precio-asc', nombre: 'Menor precio' },
  { clave: 'precio-desc', nombre: 'Mayor precio' },
];

const porNombre = (a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es');

// Los platos sin precio van siempre al final cuando se ordena por precio
const precioParaOrdenar = (p, sinPrecio) => (typeof p.precio === 'number' && p.precio > 0 ? p.precio : sinPrecio);

export const ordenarMenu = (lista, orden) => {
  const copia = [...lista];
  if (orden === 'precio-asc') {
    return copia.sort((a, b) => precioParaOrdenar(a, Infinity) - precioParaOrdenar(b, Infinity) || porNombre(a, b));
  }
  if (orden === 'precio-desc') {
    return copia.sort((a, b) => precioParaOrdenar(b, -Infinity) - precioParaOrdenar(a, -Infinity) || porNombre(a, b));
  }
  return copia.sort(porNombre);
};

export const coincideBusqueda = (producto, busqueda) => {
  const palabras = normalizarTexto(busqueda).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return true;
  const nombresEtiquetas = etiquetasDe(producto).map((e) => e.nombre).join(' ');
  const texto = normalizarTexto(`${producto.nombre || ''} ${producto.descripcion || ''} ${nombresEtiquetas}`);
  return palabras.every((palabra) => texto.includes(palabra));
};
