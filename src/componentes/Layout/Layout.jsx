import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { FaTimes } from "react-icons/fa";
import { Header } from "../Header/Header";
import { Footer } from "../Footer/Footer";
import { ScrollAlInicio } from "../ScrollAlInicio/ScrollAlInicio";
import { Cargando } from "../Cargando/Cargando";
import styles from "./Layout.module.css";

// Botón para cerrar cada aviso: el de react-toastify dice "close" en inglés
const CerrarAviso = ({ closeToast }) => (
  <button
    type="button"
    className="Toastify__close-button Toastify__close-button--light"
    onClick={closeToast}
    aria-label="Cerrar aviso"
  >
    <FaTimes aria-hidden="true" />
  </button>
);

export const Layout = () => {
  return (
    <div className={styles.layout}>
      <ScrollAlInicio />
      <Header />

      <main className={styles.main}>
        {/* Acá se renderiza el componente de la ruta activa.
            Suspense muestra el spinner mientras se descarga una página con carga diferida
            (Login, Registro, Perfil y Gestión): el header y el footer quedan en su lugar. */}
        <Suspense
          fallback={
            <div className="contenedor">
              <Cargando mensaje="Cargando página..." />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <Footer />

      {/* Contenedor único de los avisos (toasts) de toda la app */}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        newestOnTop
        closeButton={CerrarAviso}
        aria-label="Avisos (Alt+T)"
      />
    </div>
  );
};
