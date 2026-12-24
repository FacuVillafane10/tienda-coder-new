import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Al cambiar de página vuelve arriba; si el link tiene #ancla (por ejemplo /#menu), baja hasta esa sección.
function Desplazamiento() {
  const { pathname, hash } = useLocation();
  const paginaAnterior = useRef(pathname);

  useEffect(() => {
    // Entre páginas el salto es inmediato: con el "scroll-behavior: smooth" de tema.css la página nueva
    // aparecía a mitad de camino y subía de a poco. La animación queda para moverse dentro de la misma.
    const mismaPagina = paginaAnterior.current === pathname;
    paginaAnterior.current = pathname;

    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }

    // La sección puede tardar en aparecer (se carga desde Firebase): se reintenta un momento
    let intentos = 0;
    let timer;
    const bajar = () => {
      const destino = document.getElementById(hash.slice(1));
      intentos += 1;
      if (destino || intentos > 20) {
        clearInterval(timer);
        destino?.scrollIntoView({ behavior: mismaPagina ? 'smooth' : 'instant', block: 'start' });
        return true;
      }
      return false;
    };
    if (bajar()) return undefined;
    timer = setInterval(bajar, 50);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  return null;
}

export default Desplazamiento;
