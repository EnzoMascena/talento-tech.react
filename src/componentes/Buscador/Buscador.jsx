import { Form } from "react-bootstrap";
import { FaSearch } from "react-icons/fa";
import styles from "./Buscador.module.css";

// Input controlado: el texto vive en el estado del padre (ItemListContainer),
// que filtra la lista mientras se escribe
export const Buscador = ({ valor, onCambiar }) => {
  return (
    <div className={styles.buscador} role="search">
      <Form.Label htmlFor="buscador-productos" className="visually-hidden">
        Buscar productos por nombre
      </Form.Label>
      <FaSearch className={styles.icono} aria-hidden="true" />
      <Form.Control
        id="buscador-productos"
        type="search"
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        placeholder="Buscar por nombre..."
        autoComplete="off"
        className={styles.input}
      />
    </div>
  );
};
