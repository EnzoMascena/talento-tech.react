import { useEffect, useState } from "react";
import { obtenerProductos } from "../../services/productos";
import { ItemList } from "../ItemList/ItemList";
import { Cargando } from "../Cargando/Cargando";
import { ErrorCarga } from "../ErrorCarga/ErrorCarga";
import { Seo } from "../Seo/Seo";
import styles from "./ItemListContainer.module.css";

// El "cerebro": consigue los productos de Firestore y decide cuáles mostrar.
// - mensaje: el título de la sección
// - soloDestacados: si es true, muestra solo los productos con "destacado": true (lo usa Inicio)
// - children: contenido extra que se muestra al lado del título (por ejemplo, un link)
export const ItemListContainer = ({ mensaje, soloDestacados = false, children }) => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0); // cambia con "Reintentar" y vuelve a ejecutar el efecto
  const [categoria, setCategoria] = useState("Todas");

  // Pedimos los productos al montar el componente y en cada reintento
  useEffect(() => {
    obtenerProductos()
      .then((datos) => {
        setProductos(datos);
      })
      .catch(() => {
        setError("No pudimos cargar los productos. Revisá tu conexión y volvé a intentar.");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [intento]);

  const reintentar = () => {
    setError(null);
    setCargando(true);
    setIntento((anterior) => anterior + 1);
  };

  // Lista de categorías sin repetir, para armar los filtros
  const categorias = ["Todas", ...new Set(productos.map((producto) => producto.categoria))];

  let productosAMostrar = productos;
  if (soloDestacados) {
    productosAMostrar = productos.filter((producto) => producto.destacado);
  } else if (categoria !== "Todas") {
    productosAMostrar = productos.filter((producto) => producto.categoria === categoria);
  }

  // En /productos el título es el principal de la página (h1); en Inicio es una sección (h2)
  const Titulo = soloDestacados ? "h2" : "h1";

  return (
    <section className={`contenedor ${styles.seccion}`}>
      {/* En Inicio el título de la pestaña lo pone Inicio; acá, la página /productos */}
      {!soloDestacados && (
        <Seo
          titulo="Productos"
          descripcion="Catálogo completo de Pila: audio, periféricos, computación y gadgets, con envíos a todo el país."
        />
      )}

      <div className={styles.encabezado}>
        <Titulo className={styles.titulo}>{mensaje}</Titulo>
        {children}
      </div>

      {cargando && <Cargando mensaje="Cargando productos..." />}

      {error && <ErrorCarga mensaje={error} onReintentar={reintentar} />}

      {!cargando && !error && (
        <>
          {!soloDestacados && (
            <div className={styles.filtros} role="group" aria-label="Filtrar por categoría">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={cat === categoria ? `${styles.filtro} ${styles.activo}` : styles.filtro}
                  aria-pressed={cat === categoria}
                  onClick={() => setCategoria(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <ItemList productos={productosAMostrar} />
        </>
      )}
    </section>
  );
};
