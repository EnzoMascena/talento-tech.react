import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
// Bootstrap va primero para que nuestros estilos (index.css y los módulos) le ganen
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* BrowserRouter conecta la app con la URL del navegador */}
    <BrowserRouter>
      {/* AuthProvider comparte la sesión; va adentro del Router porque usa useNavigate */}
      <AuthProvider>
        {/* CartProvider deja el carrito disponible en toda la app */}
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
