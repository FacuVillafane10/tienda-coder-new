import { useState } from 'react';

// Las fotos que vienen con el sitio (public/*.jpeg) tienen copias WebP en public/fotos, de 400 y 750 px.
// Las que sube Paula desde el panel son "data:" ya comprimidas y se muestran tal cual.
const copiasWebp = (src) => {
  const nombre = /^\/([^/]+)\.jpeg$/.exec(src || '')?.[1];
  if (!nombre) return undefined;
  const ruta = `/fotos/${encodeURIComponent(nombre)}`;
  return `${ruta}-400.webp 400w, ${ruta}-750.webp 750w`;
};

// "sizes" = ancho con que se ve la foto, para que el navegador baje la copia justa
function Foto({ src, sizes, alt = '', ...props }) {
  const [sinCopia, setSinCopia] = useState(null);
  const srcSet = sinCopia === src ? undefined : copiasWebp(src);

  return (
    <img
      // sizes y srcSet van antes que src: si no, algunos navegadores empiezan a bajar el original
      sizes={srcSet && sizes}
      srcSet={srcSet}
      src={src}
      alt={alt}
      decoding="async"
      onError={srcSet ? () => setSinCopia(src) : undefined} // sin copia WebP: se usa la original
      {...props}
    />
  );
}

export default Foto;
