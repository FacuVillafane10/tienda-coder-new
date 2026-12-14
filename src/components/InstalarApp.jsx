import { useEffect, useState } from 'react';
import './InstalarApp.css';

// Aviso para instalar Paula Foods como app en el celular.
// Android: usa el aviso propio del navegador. iPhone: explica cómo agregarla a inicio.
const CLAVE = 'paulafoods-instalar-cerrado';
const DIAS_SIN_MOSTRAR = 30;

const yaInstalada = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

const esIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const esCelular = () => window.matchMedia('(pointer: coarse)').matches;

const cerradoHacePoco = () => {
  try {
    const cuando = Number(localStorage.getItem(CLAVE));
    return cuando > 0 && Date.now() - cuando < DIAS_SIN_MOSTRAR * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

function InstalarApp() {
  const [aviso, setAviso] = useState(null); // evento del navegador (Android)
  const [modo, setModo] = useState(null); // 'android' | 'ios'

  useEffect(() => {
    if (yaInstalada() || cerradoHacePoco() || !esCelular()) return undefined;

    const alPoderInstalar = (evento) => {
      evento.preventDefault();
      setAviso(evento);
      setModo('android');
    };
    const alInstalar = () => setModo(null);

    window.addEventListener('beforeinstallprompt', alPoderInstalar);
    window.addEventListener('appinstalled', alInstalar);

    let temporizador;
    if (esIOS()) {
      temporizador = setTimeout(() => setModo('ios'), 4000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', alPoderInstalar);
      window.removeEventListener('appinstalled', alInstalar);
      clearTimeout(temporizador);
    };
  }, []);

  const cerrar = () => {
    try {
      localStorage.setItem(CLAVE, String(Date.now()));
    } catch {
      // sin almacenamiento: se vuelve a mostrar en la próxima visita
    }
    setModo(null);
  };

  const instalar = async () => {
    if (!aviso) return;
    aviso.prompt();
    const { outcome } = await aviso.userChoice;
    setAviso(null);
    if (outcome === 'accepted') {
      setModo(null);
    } else {
      cerrar();
    }
  };

  if (!modo) return null;

  return (
    <div className="instalar-app" role="dialog" aria-label="Instalar la app de Paula Foods">
      <img className="instalar-app__icono" src="/icons/icon-192.png" alt="" />
      <div className="instalar-app__texto">
        <strong>Instalá Paula Foods en tu celular</strong>
        {modo === 'ios' ? (
          <span>
            Tocá <i className="bi bi-box-arrow-up" aria-label="Compartir"></i> y después{' '}
            <b>Agregar a inicio</b>.
          </span>
        ) : (
          <span>Pedí más rápido desde tu pantalla de inicio.</span>
        )}
      </div>
      {modo === 'android' && (
        <button type="button" className="instalar-app__boton" onClick={instalar}>
          Instalar
        </button>
      )}
      <button type="button" className="instalar-app__cerrar" onClick={cerrar} aria-label="Cerrar">
        <i className="bi bi-x-lg" aria-hidden="true"></i>
      </button>
    </div>
  );
}

export default InstalarApp;
