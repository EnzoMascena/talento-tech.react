import { Link } from "react-router-dom";
import { FaShoppingCart } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import styles from "./CartWidget.module.css";

// onClick (opcional): el Header lo usa para cerrar el menú de celular al ir al carrito
export const CartWidget = ({ onClick }) => {
  // Leemos la cantidad directamente del contexto: se actualiza sola al agregar o quitar productos
  const { getCartQuantity } = useCart();
  const totalItems = getCartQuantity();

  return (
    // El nombre accesible sale del propio texto ("Carrito 3 productos"): así coincide con lo que se ve
    <Link to="/carrito" onClick={onClick} className={styles.widget}>
      <FaShoppingCart className={styles.icono} aria-hidden="true" />
      <span className={styles.texto}>Carrito</span>
      {/* La key cambia con el número, así React vuelve a montar el span y se repite la animación */}
      <span
        key={totalItems}
        className={totalItems > 0 ? styles.contador : `${styles.contador} ${styles.vacio}`}
      >
        {totalItems}
      </span>
      <span className="visually-hidden"> {totalItems === 1 ? "producto" : "productos"}</span>
    </Link>
  );
};
