import React, { createContext, useEffect, useState } from 'react';
import { tienePrecio, estaDisponible } from '../utils/formato';

export const CartContext = createContext();

const CLAVE_GUARDADO = 'paulafoods-carrito';

// Tope de unidades por plato: evita pedidos con cantidades cargadas por error
export const MAX_POR_PLATO = 20;

const limitar = (cantidad) => Math.min(MAX_POR_PLATO, Math.max(1, Math.round(Number(cantidad) || 1)));

// Se guarda solo lo necesario para armar el pedido.
// La foto NO se guarda: pesa hasta ~600 KB y con varios platos se llenaba el espacio
// del navegador (~5 MB), y el carrito dejaba de guardarse sin avisar.
// "nota" es la aclaración del cliente para ese plato (variedad, guarnición, etc.)
const resumirProducto = ({ id, nombre, precio, quantity, nota = '' }) => ({
  id,
  nombre,
  precio,
  quantity: limitar(quantity),
  nota: typeof nota === 'string' ? nota : '',
});

const leerCarritoGuardado = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    // Un plato sin precio no puede quedar en el carrito: saldría a $0 en el pedido.
    // resumirProducto además borra la foto de los carritos que guardó la versión anterior.
    return Array.isArray(guardado)
      ? guardado.filter((item) => item && typeof item.id === 'string' && tienePrecio(item)).map(resumirProducto)
      : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(leerCarritoGuardado);

  // El carrito no se pierde si se recarga la página
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(cart));
    } catch {
      // Almacenamiento bloqueado: el carrito sigue funcionando en memoria
    }
  }, [cart]);

  const cantidadEnCarrito = (id) => cart.find((item) => item.id === id)?.quantity || 0;

  // Agrega un producto; si ya estaba, suma la cantidad y toma el nombre y precio actuales.
  // Devuelve cuántas unidades se agregaron: 0 si no tiene precio o ya llegó al tope.
  const addToCart = (producto, cantidad = 1) => {
    if (!tienePrecio(producto)) return 0;
    const lugar = MAX_POR_PLATO - cantidadEnCarrito(producto.id);
    const agregar = Math.min(lugar, Math.max(1, Math.round(Number(cantidad) || 1)));
    if (agregar <= 0) return 0;

    setCart((prevCart) => {
      const existente = prevCart.find((item) => item.id === producto.id);
      if (existente) {
        return prevCart.map((item) =>
          item.id === producto.id
            ? { ...item, nombre: producto.nombre, precio: producto.precio, quantity: limitar((item.quantity || 1) + agregar) }
            : item
        );
      }
      return [...prevCart, resumirProducto({ ...producto, quantity: agregar })];
    });
    return agregar;
  };

  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
  };

  const updateQuantity = (id, delta) => {
    setCart((prevCart) =>
      prevCart.map((item) => (item.id === id ? { ...item, quantity: limitar((item.quantity || 1) + delta) } : item))
    );
  };

  const updateNota = (id, nota) => {
    setCart((prevCart) => prevCart.map((item) => (item.id === id ? { ...item, nota } : item)));
  };

  // Compara el carrito con los datos actuales de Firebase.
  // "actuales" es un objeto { id: producto | null } (null = la comida ya no existe);
  // los platos que no están en "actuales" no se pudieron verificar y quedan como están.
  // Actualiza nombres y precios, quita lo que ya no se puede pedir y devuelve la lista de cambios.
  const sincronizarCarrito = (actuales) => {
    const verificado = (id) => Object.prototype.hasOwnProperty.call(actuales, id);
    const sePuedePedir = (p) => Boolean(p) && estaDisponible(p) && tienePrecio(p);

    const cambios = [];
    cart.forEach((item) => {
      if (!verificado(item.id)) return;
      const actual = actuales[item.id];
      if (!sePuedePedir(actual)) {
        cambios.push({ tipo: 'quitado', nombre: item.nombre });
      } else if (actual.precio !== item.precio) {
        cambios.push({ tipo: 'precio', nombre: actual.nombre, antes: item.precio, ahora: actual.precio });
      }
    });

    // Se aplica sobre el carrito más reciente, así no se pisa una cantidad cambiada mientras se verificaba
    setCart((prevCart) =>
      prevCart.flatMap((item) => {
        if (!verificado(item.id)) return [item];
        const actual = actuales[item.id];
        if (!sePuedePedir(actual)) return [];
        if (actual.precio === item.precio && actual.nombre === item.nombre) return [item];
        return [{ ...item, nombre: actual.nombre, precio: actual.precio }];
      })
    );
    return cambios;
  };

  const getCartCount = () => cart.reduce((total, item) => total + (item.quantity || 1), 0);

  const getCartTotal = () => cart.reduce((total, item) => total + (Number(item.precio) || 0) * (item.quantity || 1), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        updateQuantity,
        updateNota,
        sincronizarCarrito,
        cantidadEnCarrito,
        getCartCount,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
