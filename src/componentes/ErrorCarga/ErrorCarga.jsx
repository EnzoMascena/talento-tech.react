import { Alert } from "react-bootstrap";
import styles from "./ErrorCarga.module.css";

// Aviso cuando no se pudieron traer los datos, con un botón para volver a intentarlo
export const ErrorCarga = ({ mensaje, onReintentar }) => {
  return (
    <Alert variant="danger" className={styles.alerta}>
      <p className={styles.mensaje}>{mensaje}</p>
      <button type="button" className="boton" onClick={onReintentar}>
        Reintentar
      </button>
    </Alert>
  );
};
