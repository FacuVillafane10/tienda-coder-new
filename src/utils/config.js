import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from '../assets/service/firebase';

// Número que se usa si todavía no se cargó ninguno desde el panel
export const WHATSAPP_POR_DEFECTO = '5493512417327';

export const configRef = () => doc(db, 'config', 'tienda');

// Lo piden el pie, el carrito y el panel: se descarga una vez y se reutiliza unos minutos
const VIGENCIA_MS = 5 * 60 * 1000;
let guardado = null; // { cuando, numero }

// El panel lo llama después de guardar el número
export const olvidarWhatsApp = () => {
  guardado = null;
};

export const obtenerWhatsApp = async () => {
  if (guardado && Date.now() - guardado.cuando < VIGENCIA_MS) return guardado.numero;
  try {
    const snap = await getDoc(configRef());
    const numero = snap.exists() ? snap.data().whatsapp : null;
    guardado = { cuando: Date.now(), numero: numero || WHATSAPP_POR_DEFECTO };
    return guardado.numero;
  } catch {
    return WHATSAPP_POR_DEFECTO;
  }
};
