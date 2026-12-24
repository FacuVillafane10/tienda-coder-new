import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/fuentes.css';
import './styles/bootstrap-tienda.scss';
import './styles/iconos/iconos.css';
import './styles/tema.css';
import App from './App.jsx';
import InstalarApp from './components/InstalarApp.jsx';
import { obtenerMenu } from './utils/menu';

// El menú se empieza a pedir ya, sin esperar a que React dibuje la página
if (/^\/(categorias\/|$)/.test(window.location.pathname)) {
  obtenerMenu().catch(() => {}); // el error lo muestra ItemListContainer
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <InstalarApp />
  </React.StrictMode>
);

// Service worker: permite instalar el sitio como app en el celular
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
