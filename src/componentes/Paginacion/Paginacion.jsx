import { Pagination } from "react-bootstrap";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import styles from "./Paginacion.module.css";

// Botones de páginas con el Pagination de React-Bootstrap.
// No decide nada: muestra la página actual y avisa al padre cuál se eligió.
export const Paginacion = ({ paginaActual, totalPaginas, onCambiarPagina }) => {
  // Con una sola página no hace falta mostrar la paginación
  if (totalPaginas <= 1) {
    return null;
  }

  // [1, 2, 3, ...] según la cantidad de páginas
  const paginas = Array.from({ length: totalPaginas }, (_, indice) => indice + 1);

  return (
    <nav aria-label="Páginas de productos" className={styles.paginacion}>
      <Pagination className={styles.lista}>
        <Pagination.Item
          onClick={() => onCambiarPagina(paginaActual - 1)}
          disabled={paginaActual === 1}
        >
          <FaChevronLeft aria-hidden="true" />
          <span className="visually-hidden">Página anterior</span>
        </Pagination.Item>

        {paginas.map((numero) => (
          <Pagination.Item
            key={numero}
            active={numero === paginaActual}
            activeLabel="(página actual)"
            onClick={() => onCambiarPagina(numero)}
          >
            {numero}
          </Pagination.Item>
        ))}

        <Pagination.Item
          onClick={() => onCambiarPagina(paginaActual + 1)}
          disabled={paginaActual === totalPaginas}
        >
          <FaChevronRight aria-hidden="true" />
          <span className="visually-hidden">Página siguiente</span>
        </Pagination.Item>
      </Pagination>
    </nav>
  );
};
