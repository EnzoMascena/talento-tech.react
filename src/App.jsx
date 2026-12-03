import { lazy } from "react";
import { Routes, Route } from "react-router-dom";
import "./App.css";
import { Layout } from "./componentes/Layout/Layout";
import { Inicio } from "./componentes/Inicio/Inicio";
import { ItemListContainer } from "./componentes/ItemListContainer/ItemListContainer";
import { ProductoDetalle } from "./componentes/ProductoDetalle/ProductoDetalle";
import { Cart } from "./componentes/Cart/Cart";
import { NoEncontrada } from "./componentes/NoEncontrada/NoEncontrada";
import { RutaProtegida } from "./componentes/RutaProtegida/RutaProtegida";

// Carga diferida (React.lazy): estas páginas no hacen falta para recorrer la tienda,
// así que se descargan recién cuando alguien entra. Como nuestros componentes usan
// export const (no export default), le indicamos a lazy cuál es el componente.
// El <Suspense> que muestra "Cargando..." mientras tanto está en el Layout.
const Login = lazy(() =>
  import("./componentes/Login/Login").then((modulo) => ({ default: modulo.Login })),
);
const Registro = lazy(() =>
  import("./componentes/Registro/Registro").then((modulo) => ({ default: modulo.Registro })),
);
const Perfil = lazy(() =>
  import("./componentes/Perfil/Perfil").then((modulo) => ({ default: modulo.Perfil })),
);
const Gestion = lazy(() =>
  import("./componentes/Gestion/Gestion").then((modulo) => ({ default: modulo.Gestion })),
);

function App() {
  return (
    <Routes>
      {/* Ruta contenedora: el Layout (Header + Footer) se ve en todas las páginas */}
      <Route element={<Layout />}>
        <Route path="/" element={<Inicio />} />
        <Route
          path="/productos"
          element={<ItemListContainer mensaje="Todos los productos" />}
        />
        <Route path="/producto/:id" element={<ProductoDetalle />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        {/* Rutas protegidas: RutaProtegida decide si se puede entrar */}
        <Route
          path="/perfil"
          element={
            <RutaProtegida>
              <Perfil />
            </RutaProtegida>
          }
        />
        <Route
          path="/gestion"
          element={
            <RutaProtegida soloAdmin>
              <Gestion />
            </RutaProtegida>
          }
        />
        {/* Cualquier otra URL muestra la página de "no encontrada" */}
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;
