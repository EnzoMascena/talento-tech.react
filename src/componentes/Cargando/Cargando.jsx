import { Spinner } from "react-bootstrap";
import styles from "./Cargando.module.css";

// Indicador de carga reutilizable: el Spinner de React-Bootstrap con un texto que lo explica
export const Cargando = ({ mensaje = "Cargando..." }) => {
  return (
    <div className={styles.cargando} role="status">
      <Spinner animation="border" className={styles.spinner} aria-hidden="true" />
      <p>{mensaje}</p>
    </div>
  );
};
