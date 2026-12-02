import { NavLink, useLocation } from "react-router-dom";
import { FaSignInAlt, FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import styles from "./NavBar.module.css";

// Links de navegación. Cambian según haya sesión y según sea el administrador.
// alNavegar: función del Header que cierra el menú de celular al elegir una opción.
export const NavBar = ({ alNavegar }) => {
  const { usuario, cargandoAuth, esAdmin, cerrarSesion } = useAuth();
  const location = useLocation();

  const salir = () => {
    alNavegar();
    cerrarSesion();
  };

  return (
    <nav className={styles.nav} aria-label="Navegación principal">
      {/* NavLink es un Link que marca la página actual (aria-current="page") */}
      <ul className={styles.links}>
        <li>
          <NavLink to="/" end onClick={alNavegar}>
            Inicio
          </NavLink>
        </li>
        <li>
          <NavLink to="/productos" onClick={alNavegar}>
            Productos
          </NavLink>
        </li>
        {esAdmin && (
          <li>
            <NavLink to="/gestion" onClick={alNavegar}>
              Gestión
            </NavLink>
          </li>
        )}
      </ul>

      {/* Mientras Firebase revisa la sesión no mostramos nada, así no "parpadea" el Ingresar */}
      {!cargandoAuth && (
        <ul className={styles.cuenta}>
          {usuario ? (
            <>
              <li>
                <NavLink to="/perfil" onClick={alNavegar}>
                  <FaUserCircle aria-hidden="true" />
                  Perfil
                </NavLink>
              </li>
              <li>
                <button type="button" className={styles.salir} onClick={salir}>
                  <FaSignOutAlt aria-hidden="true" />
                  Salir
                </button>
              </li>
            </>
          ) : (
            <li>
              {/* Guardamos la página actual para volver a ella después de ingresar */}
              <NavLink to="/login" state={{ from: location }} onClick={alNavegar}>
                <FaSignInAlt aria-hidden="true" />
                Ingresar
              </NavLink>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
};
