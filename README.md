# Pila: e-commerce de tecnología

Proyecto final del curso **React JS de Talento Tech**.

Pila es una tienda online ficticia de tecnología. Tiene catálogo con búsqueda, filtros y paginación, detalle de producto, carrito de compras, cuentas de usuario y un panel para que el administrador cargue, edite y elimine productos. Los productos y los usuarios están en **Firebase** (Firestore y Authentication).

**Deploy:** https://talento-tech-react-seven.vercel.app

## Funcionalidades

**Tienda**
- Inicio con productos destacados y catálogo completo en `/productos`.
- Búsqueda por nombre mientras se escribe (sin distinguir mayúsculas ni tildes), combinada con el filtro por categoría.
- Paginación de 6 productos por página. Al cambiar la búsqueda o la categoría se vuelve a la página 1.
- Detalle de cada producto con selector de cantidad limitado por el stock disponible.
- Mientras se cargan los datos se ve un spinner; si Firestore falla, un aviso con el botón "Reintentar".

**Carrito**
- Estado global con Context API (`CartContext`), guardado en `localStorage` para no perderlo al recargar.
- Agregar, eliminar un producto, vaciar el carrito y finalizar la compra (simulada), cada acción con su aviso (toast).
- El ícono del carrito en el header muestra la cantidad de unidades en tiempo real.

**Cuentas de usuario**
- Registro e inicio de sesión con email y contraseña (Firebase Authentication).
- Formularios controlados con validaciones y los errores de Firebase traducidos al español.
- Después de ingresar, se vuelve a la página de la que venía la persona.
- `/perfil` muestra los datos de la cuenta y permite cerrar sesión.

**Panel de gestión (solo administrador)**
- `/gestion` está protegida: sin sesión manda a `/login` y, si la cuenta no es la del administrador, vuelve al inicio.
- Crear, editar y eliminar productos en Firestore (CRUD). La lista se actualiza sin recargar la página.
- El mismo formulario sirve para crear y para editar, con validaciones debajo de cada campo.
- Imagen por URL o, si está configurada la clave de ImgBB, subiendo un archivo.
- Confirmación con un modal antes de eliminar.
- Si la colección está vacía, un botón carga los 12 productos de ejemplo de una sola vez.

**Diseño y accesibilidad**
- Mobile-first: 2 productos por fila en celular, 3 en tablet y 4 en escritorio. En celular, el menú se abre con un botón hamburguesa.
- Título y descripción propios en cada página (en el detalle, los del producto).
- Etiquetas `aria-label` en los botones que solo tienen ícono y avisos en español para lectores de pantalla.
- Las páginas de login, registro, perfil y gestión se descargan recién cuando se visitan (`React.lazy`).

## Tecnologías

- **React 19** con **Vite**
- **React Router** para la navegación
- **Context API** para el carrito y la sesión
- **Firebase** (API modular): Firestore como base de datos y Authentication para los usuarios
- **React-Bootstrap** y **Bootstrap**: grilla, formularios, navbar, spinner, alertas, modal y paginación
- **styled-components** para los botones y las filas del panel de gestión
- **CSS Modules** para el resto de los estilos (una hoja por componente)
- **React Icons**, **React Toastify** (avisos) y **React Helmet Async** (SEO)
- **ImgBB** (opcional) para subir imágenes

## Requisitos

- Node.js **20.19 o superior** (si usás Node 22, la versión 22.13 o superior).
- Un proyecto de Firebase (ver más abajo cómo configurarlo).

## Instalación

```bash
git clone https://github.com/EnzoMascena/talento-tech.react.git pila-ecommerce
cd pila-ecommerce
npm install
cp .env.example .env   # y completar los valores
npm run dev
```

## Variables de entorno

Las claves no están escritas en el código: Vite las lee del archivo `.env`, que no se sube al repositorio. En `.env.example` están los nombres.

| Variable | Para qué sirve |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Configuración de la app web de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Configuración de la app web de Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Configuración de la app web de Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Configuración de la app web de Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Configuración de la app web de Firebase |
| `VITE_FIREBASE_APP_ID` | Configuración de la app web de Firebase |
| `VITE_ADMIN_EMAIL` | Mail de la cuenta administradora (la única que entra a `/gestion`). Si hay varias, separadas por coma |
| `VITE_IMGBB_API_KEY` | Opcional. Clave de [ImgBB](https://api.imgbb.com/) para subir imágenes desde el panel |

Las variables que empiezan con `VITE_` terminan dentro del código que descarga el navegador. Con la configuración de Firebase no hay problema, porque no es secreta: lo que protege los datos son las reglas de Firestore.

Sin las variables de Firebase la app no arranca (la pantalla queda en blanco y la consola muestra `auth/invalid-api-key`).

## Configuración de Firebase

1. Entrar a la [consola de Firebase](https://console.firebase.google.com/) y crear un proyecto (Google Analytics es opcional).
2. En la página del proyecto, agregar una **app web** (ícono `</>`). Firebase muestra un objeto `firebaseConfig`: copiar cada valor a su variable del `.env`.
3. **Authentication** > Comenzar > Método de acceso > habilitar **Correo electrónico/contraseña**.
4. **Firestore Database** > Crear base de datos > elegir una ubicación (por ejemplo `southamerica-east1`) > modo **producción**.
5. En Firestore > **Reglas**, pegar el contenido de [`firestore.rules`](firestore.rules), reemplazar `admin@ejemplo.com` por el mail del administrador (en minúsculas, el mismo de `VITE_ADMIN_EMAIL`; si hay varios, separados por coma dentro de la lista) y **Publicar**. Así cualquiera puede ver el catálogo, pero solo el administrador puede modificarlo.
6. Correr la app (`npm run dev`), entrar a `/registro` y crear la cuenta con el mail del administrador. Conviene hacerlo enseguida: Firebase no deja crear dos cuentas con el mismo mail.
7. Con esa cuenta, ir a **Gestión** y tocar **Cargar catálogo inicial**: se suben los 12 productos de `public/data/productos.json`. Ese archivo solo se usa para esta carga; después todo se lee de Firestore.

### Deploy en Vercel o Netlify

Los dos detectan Vite solos (comando `npm run build`, carpeta `dist`). Antes de publicar hay que cargar las mismas variables del `.env` en la configuración del proyecto (Vercel: Settings > Environment Variables; Netlify: Site configuration > Environment variables) y volver a publicar.

Como es una SPA, al recargar en una ruta como `/carrito` el servidor tiene que devolver `index.html`. De eso se encargan `vercel.json` (Vercel) y `public/_redirects` (Netlify).

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Versión de producción en `dist/` |
| `npm run preview` | Sirve la versión de producción para probarla |
| `npm run lint` | Revisa el código con ESLint |

## Rutas

| Ruta | Vista | Acceso |
| --- | --- | --- |
| `/` | Inicio con productos destacados | Público |
| `/productos` | Catálogo con búsqueda, filtros y paginación | Público |
| `/producto/:id` | Detalle de un producto | Público |
| `/carrito` | Carrito de compras | Público |
| `/login` y `/registro` | Ingresar y crear cuenta | Público |
| `/perfil` | Datos de la cuenta | Con sesión |
| `/gestion` | Panel de productos (CRUD) | Solo administrador |
| `*` | Página no encontrada | Público |

## Estructura de carpetas

```
public/
├── data/                   productos.json (carga inicial) y nosotros.json (equipo)
├── images/                 ilustraciones de productos y fotos del equipo
└── _redirects              rutas de la SPA en Netlify
src/
├── componentes/            una carpeta por componente, con su .jsx y su .module.css
│   ├── Layout/  Header/  NavBar/  CartWidget/  Footer/  Directorio/  TarjetaContacto/
│   ├── Inicio/  ItemListContainer/  ItemList/  Item/  Buscador/  Paginacion/
│   ├── ProductoDetalle/  Contador/  Cart/
│   ├── Login/  Registro/  Perfil/  PanelCuenta/  RutaProtegida/
│   ├── Gestion/            panel CRUD (Gestion.jsx, Gestion.styled.js)
│   ├── FormularioProducto/ formulario para crear y editar
│   └── Cargando/  ErrorCarga/  Seo/  NoEncontrada/  ScrollAlInicio/
├── context/
│   ├── AuthContext.jsx     sesión: usuario, esAdmin, registrar, iniciarSesion, cerrarSesion
│   └── CartContext.jsx     carrito
├── firebase/config.js      conexión con Firebase (db y auth)
├── services/
│   ├── productos.js        lectura y escritura de la colección "productos"
│   └── imagenes.js         subida de imágenes a ImgBB
├── utils/                  formatearPrecio, traducirError, validarAcceso
├── App.jsx                 rutas (con carga diferida de las páginas de cuenta y gestión)
├── App.css                 clases de utilidad (botones, contenedor)
├── index.css               estilos globales, variables de color y ajustes de Bootstrap
└── main.jsx                BrowserRouter, AuthProvider y CartProvider
firestore.rules             reglas de seguridad de Firestore
.env.example                nombres de las variables de entorno
vercel.json                 rutas de la SPA en Vercel
```
