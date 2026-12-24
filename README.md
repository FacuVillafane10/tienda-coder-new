# Paula Foods · Tienda online de comida casera

Tienda online **en uso real** para un emprendimiento de comida casera de Córdoba: los clientes eligen del menú, arman su pedido y lo confirman por WhatsApp; la dueña administra comidas, precios y fotos desde su propio panel, sin tocar código.

**[Ver el sitio →](https://paulafoods.netlify.app/)**

![Inicio de Paula Foods](docs/inicio.jpg)

![La tienda en el celular: inicio, menú y carrito](docs/celular.jpg)

## El proyecto

Empezó como proyecto final del curso de React de Coderhouse y hoy lo usa un emprendimiento real. Sobre esa base sumé:

- **Panel de administración con login** para que la dueña cargue y edite sus comidas, con fotos que sube desde el celular.
- **Seguridad con reglas de Firestore**: el catálogo es público, pero solo su cuenta puede modificarlo.
- **Rediseño completo**, cálido y profesional, pensado primero para el celular.
- **Pedido por WhatsApp** en lugar de un checkout: es como ya trabajaba el negocio y no necesita backend ni comisiones.

| Menú con filtros por categoría | Detalle con galería de fotos |
|---|---|
| ![Menú](docs/menu.jpg) | ![Detalle de una comida](docs/detalle.jpg) |

## Funcionalidades

- **Catálogo desde Firebase**: los productos se leen de Firestore.
- **Categorías** (comida rápida, saludables, menú diario) con filtro por URL (`/categorias/:categoria`).
- **Detalle de producto** (`/product/:id`) con galería de fotos (flechas, miniaturas y deslizamiento en el celular) y selección de cantidad.
- **Carrito** global con React Context que se guarda en el navegador: agregar y quitar productos, cambiar cantidades, vaciarlo y ver el total. En el celular, una barra fija muestra el pedido en curso.
- **Pedido por WhatsApp**: arma un mensaje con cada producto, cantidad, subtotal y el total, y abre WhatsApp listo para enviarlo.
- **Panel de administración** (`/admin`) con login: la dueña edita sus comidas sin tocar código.
- Página "Nosotros" y página de error para rutas inexistentes.

## Panel de administración

Se entra por `/admin` o por el link **Administrar tienda** al pie de la página (el camino desde la app instalada, que no tiene barra de direcciones). Con email y contraseña, se puede:

- Editar nombre, precio, descripción y categoría de cada comida.
- Subir hasta **6 fotos** por comida (varias a la vez), ordenarlas y elegir cuál es la **portada**. El menú muestra la portada y el detalle muestra la galería completa.
- Agregar comidas nuevas y borrar las que ya no se hacen.
- Pausar una comida con el interruptor **Disponible**: deja de verse en la tienda sin perderla.
- Cambiar el número de WhatsApp que recibe los pedidos.

Las fotos se achican en el navegador (800 px, WebP, ~50-100 KB) y se guardan en Firestore, sin necesidad de Firebase Storage: la portada en el documento de la comida y la galería en la subcolección `productos/{id}/fotos` (un documento por foto), que se carga solo al abrir el detalle.

### Seguridad

La protección no depende de esconder la página. La dan **Firebase Authentication** y las reglas de [`firestore.rules`](firestore.rules): cualquiera puede leer el catálogo, pero solo la cuenta administradora (identificada por su UID) puede crear, modificar o borrar. Las reglas también validan los datos (precio numérico, categoría válida, tamaño de la foto) y cierran cualquier otra colección.

### Configuración (una sola vez, en la consola de Firebase)

1. **Authentication** → Método de acceso → habilitar **Correo electrónico/contraseña**.
2. **Authentication** → Usuarios → **Agregar usuario** con el email de la administradora. Copiar su **UID**.
3. Poner ese UID en la función `esAdmin()` de `firestore.rules`.
4. **Firestore Database** → **Reglas**: pegar el contenido de `firestore.rules` y **Publicar**.

## Tecnologías

- **React 18** con **Vite** y TypeScript configurado
- **React Router** para la navegación
- **Firebase**: Firestore (SDK `firestore/lite`) como base de datos y Authentication para el panel
- Diseño propio en CSS (`src/styles/tema.css`) con tipografías Fraunces y DM Sans servidas desde el propio sitio; de Bootstrap se compila solo lo que se usa (`src/styles/bootstrap-tienda.scss` y `src/admin/bootstrap-panel.scss`) y de Bootstrap Icons, solo los íconos que aparecen en el código (`npm run iconos`, corre solo antes de `dev` y `build`)

## Cómo correrlo

```bash
npm install
npm run dev
```

La app usa un proyecto de Firebase con las colecciones `productos` y `config` (documento `tienda`, con el WhatsApp). Para usar otro proyecto, cambiar la configuración en `src/assets/service/firebase.jsx`.
