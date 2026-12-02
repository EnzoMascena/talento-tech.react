import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Cargando } from "../Cargando/Cargando";

// Envuelve las páginas que necesitan una sesión iniciada.
// - Sin sesión: manda a /login y guarda de qué página venía, para volver después de ingresar.
// - Con soloAdmin: además tiene que ser el administrador; si no lo es, vuelve al inicio.
export const RutaProtegida = ({ children, soloAdmin = false }) => {
  const { usuario, cargandoAuth, esAdmin } = useAuth();
  const location = useLocation();

  // Mientras Firebase revisa si hay una sesión guardada, esperamos. Si redirigiéramos ahora,
  // al recargar /gestion nos echaría aunque estemos logueados.
  if (cargandoAuth) {
    return (
      <div className="contenedor">
        <Cargando mensaje="Verificando tu sesión..." />
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (soloAdmin && !esAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};
