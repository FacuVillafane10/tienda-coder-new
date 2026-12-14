import { useEffect } from 'react';

const NOMBRE = 'Paula Foods';
const TITULO_INICIO = 'Paula Foods · Comida casera en Córdoba, hecha con amor';
const DESCRIPCION_INICIO =
  'Viandas y comida casera en Córdoba, hechas con ingredientes frescos. Elegí del menú y pedí por WhatsApp para tu casa, empresa o trabajo.';

const ponerMeta = (selector, atributo, valor) => {
  const meta = document.head.querySelector(selector);
  if (meta) meta.setAttribute(atributo, valor);
};

// Recorta la descripción a un largo razonable para Google (~155 caracteres)
const recortar = (texto, maximo = 155) => {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  return limpio.length > maximo ? `${limpio.slice(0, maximo - 1).trimEnd()}…` : limpio;
};

// Cambia el título de la pestaña y la descripción según la página.
// Sin argumentos deja los del inicio.
export function useSeo(titulo, descripcion) {
  useEffect(() => {
    const tituloFinal = titulo ? `${titulo} · ${NOMBRE}` : TITULO_INICIO;
    const descripcionFinal = recortar(descripcion || DESCRIPCION_INICIO);
    document.title = tituloFinal;
    ponerMeta('meta[name="description"]', 'content', descripcionFinal);
    ponerMeta('meta[property="og:title"]', 'content', tituloFinal);
    ponerMeta('meta[property="og:description"]', 'content', descripcionFinal);
  }, [titulo, descripcion]);
}
