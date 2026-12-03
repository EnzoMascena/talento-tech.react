import { Routes, Route } from "react-router-dom";
import "./App.css";
import { Layout } from "./componentes/Layout/Layout";
import { Inicio } from "./componentes/Inicio/Inicio";
import { ItemListContainer } from "./componentes/ItemListContainer/ItemListContainer";
import { ProductoDetalle } from "./componentes/ProductoDetalle/ProductoDetalle";
import { Cart } from "./componentes/Cart/Cart";
import { NoEncontrada } from "./componentes/NoEncontrada/NoEncontrada";
import { Login } from "./componentes/Login/Login";
import { Registro } from "./componentes/Registro/Registro";
import { Perfil } from "./componentes/Perfil/Perfil";
import { Gestion } from "./componentes/Gestion/Gestion";
import { RutaProtegida } from "./componentes/RutaProtegida/RutaProtegida";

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
