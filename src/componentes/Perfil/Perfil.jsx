import { Link } from "react-router-dom";
import { FaSignOutAlt, FaTools } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { PanelCuenta } from "../PanelCuenta/PanelCuenta";
import { Seo } from "../Seo/Seo";
import styles from "./Perfil.module.css";

// Firebase guarda las fechas como texto: las mostramos en formato argentino
const formatearFecha = (fecha) =>
  new Date(fecha).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });

// Página protegida: RutaProtegida garantiza que acá siempre hay un usuario
export const Perfil = () => {
  const { usuario, esAdmin, cerrarSesion } = useAuth();

  return (
    <PanelCuenta titulo="Mi perfil" bajada="Estos son los datos de tu cuenta en Pila.">
      <Seo titulo="Mi perfil" descripcion="Los datos de tu cuenta en Pila." />

      <div className={styles.encabezado}>
        <span className={styles.avatar} aria-hidden="true">
          {usuario.email.charAt(0).toUpperCase()}
        </span>
        <p className={styles.email}>{usuario.email}</p>
      </div>

      <dl className={styles.datos}>
        <div className={styles.dato}>
          <dt>Tipo de cuenta</dt>
          <dd>{esAdmin ? "Administrador" : "Cliente"}</dd>
        </div>
        <div className={styles.dato}>
          <dt>Cuenta creada</dt>
          <dd>{formatearFecha(usuario.metadata.creationTime)}</dd>
        </div>
        <div className={styles.dato}>
          <dt>Último ingreso</dt>
          <dd>{formatearFecha(usuario.metadata.lastSignInTime)}</dd>
        </div>
      </dl>

      <div className={styles.acciones}>
        {esAdmin && (
          <Link to="/gestion" className="boton">
            <FaTools aria-hidden="true" />
            Ir a Gestión
          </Link>
        )}
        <button type="button" className="boton boton-borde" onClick={cerrarSesion}>
          <FaSignOutAlt aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
    </PanelCuenta>
  );
};
