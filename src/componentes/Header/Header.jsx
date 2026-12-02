import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "react-bootstrap";
import { FaBars, FaTimes } from "react-icons/fa";
import { NavBar } from "../NavBar/NavBar";
import { CartWidget } from "../CartWidget/CartWidget";
import styles from "./Header.module.css";

export const Header = () => {
  // En pantallas chicas los links van en un menú que se abre con el botón hamburguesa
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = () => setMenuAbierto(false);

  return (
    // Navbar de React-Bootstrap: expand="lg" muestra los links en fila desde 992px.
    // role="banner" porque, si no, Bootstrap le pone role="navigation" al <header>.
    <Navbar
      as="header"
      role="banner"
      expand="lg"
      expanded={menuAbierto}
      onToggle={setMenuAbierto}
      className={styles.header}
    >
      <div className={`contenedor ${styles.contenido}`}>
        <Link to="/" className={styles.logo} aria-label="Pila, ir al inicio" onClick={cerrarMenu}>
          <svg className={styles.icono} viewBox="0 0 40 22" aria-hidden="true">
            <rect x="1.5" y="1.5" width="33" height="19" rx="5" fill="none" stroke="currentColor" strokeWidth="3" />
            <rect x="35.5" y="7" width="3.5" height="8" rx="1.5" fill="currentColor" />
            <rect x="5.5" y="5.5" width="7" height="11" rx="1.5" fill="#ffd23f" />
            <rect x="14.5" y="5.5" width="7" height="11" rx="1.5" fill="#ffd23f" />
            <rect x="23.5" y="5.5" width="7" height="11" rx="1.5" fill="#ffd23f" />
          </svg>
          pila
        </Link>

        <div className={styles.acciones}>
          <CartWidget onClick={cerrarMenu} />
          <Navbar.Toggle
            aria-controls="menu-principal"
            aria-expanded={menuAbierto}
            label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            className={styles.hamburguesa}
          >
            {menuAbierto ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </Navbar.Toggle>
        </div>

        {/* En celulares se despliega debajo; en escritorio se ve siempre, al lado del logo */}
        <Navbar.Collapse id="menu-principal" className={styles.menu}>
          <NavBar alNavegar={cerrarMenu} />
        </Navbar.Collapse>
      </div>
    </Navbar>
  );
};
