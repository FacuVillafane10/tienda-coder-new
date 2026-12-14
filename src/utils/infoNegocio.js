// Información del negocio que se muestra en el inicio ("Antes de pedir").
// Solo se muestran los puntos que tienen "texto". Los que están vacíos quedan ocultos
// hasta que Paula confirme el dato: así el sitio nunca muestra información inventada.
// Para completarlo, copiá el ejemplo del comentario en "texto" y corregilo con el dato real.
export const INFO_PEDIDOS = [
  {
    icono: 'bi-truck',
    titulo: 'Envío o retiro',
    texto: 'Te lo llevamos a tu casa, empresa o trabajo, o lo podés retirar. La zona y el costo del envío los coordinamos por WhatsApp.',
  },
  {
    icono: 'bi-clock',
    titulo: 'Días y horarios',
    // COMPLETAR. Ejemplo: 'Entregamos de lunes a viernes, de 11 a 14 h.'
    texto: '',
  },
  {
    icono: 'bi-calendar-check',
    titulo: 'Anticipación',
    // COMPLETAR. Ejemplo: 'Hacé tu pedido con al menos un día de anticipación.'
    texto: '',
  },
  {
    icono: 'bi-wallet2',
    titulo: 'Formas de pago',
    // COMPLETAR. Ejemplo: 'Efectivo o transferencia, al recibir el pedido.'
    texto: '',
  },
];

export const infoConfirmada = () => INFO_PEDIDOS.filter((item) => item.texto && item.texto.trim());
