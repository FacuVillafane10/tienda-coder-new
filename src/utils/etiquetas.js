// Etiquetas que Paula puede marcar en cada comida desde el panel.
// Si se agrega una, también hay que sumarla en firestore.rules (productoValido) y publicar las reglas.
export const ETIQUETAS = [
  { clave: 'vegetariano', nombre: 'Vegetariano', icono: 'bi-flower1' },
  { clave: 'liviano', nombre: 'Liviano', icono: 'bi-feather' },
  { clave: 'masPedido', nombre: 'Más pedido', icono: 'bi-star-fill' },
];

// Devuelve solo las etiquetas conocidas, sin repetir y en el orden de la lista
export const etiquetasDe = (producto) =>
  Array.isArray(producto?.etiquetas) ? ETIQUETAS.filter((e) => producto.etiquetas.includes(e.clave)) : [];

export const clavesDeEtiquetas = (lista) => etiquetasDe({ etiquetas: lista }).map((e) => e.clave);
