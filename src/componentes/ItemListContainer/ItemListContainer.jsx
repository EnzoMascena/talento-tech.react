import { useEffect, useState } from "react";
import { obtenerProductos } from "../../services/productos";
import { ItemList } from "../ItemList/ItemList";
import { Buscador } from "../Buscador/Buscador";
import { Paginacion } from "../Paginacion/Paginacion";
import { Cargando } from "../Cargando/Cargando";
import { ErrorCarga } from "../ErrorCarga/ErrorCarga";
import { Seo } from "../Seo/Seo";
import styles from "./ItemListContainer.module.css";

const PRODUCTOS_POR_PAGINA = 6;

// Pasa el texto a minúsculas y sin tildes, para que "camara" encuentre "Cámara"
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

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
  const [busqueda, setBusqueda] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);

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

  // Al cambiar la categoría o la búsqueda volvemos a la página 1
  const cambiarCategoria = (nuevaCategoria) => {
    setCategoria(nuevaCategoria);
    setPaginaActual(1);
  };

  const cambiarBusqueda = (texto) => {
    setBusqueda(texto);
    setPaginaActual(1);
  };

  const limpiarFiltros = () => {
    setCategoria("Todas");
    setBusqueda("");
    setPaginaActual(1);
  };

  const cambiarPagina = (pagina) => {
    setPaginaActual(pagina);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Lista de categorías sin repetir, para armar los filtros
  const categorias = ["Todas", ...new Set(productos.map((producto) => producto.categoria))];

  // 1) Filtramos por categoría y por nombre (los dos filtros a la vez)
  const textoBuscado = normalizar(busqueda.trim());
  const productosFiltrados = soloDestacados
    ? productos.filter((producto) => producto.destacado)
    : productos.filter(
        (producto) =>
          (categoria === "Todas" || producto.categoria === categoria) &&
          normalizar(producto.nombre).includes(textoBuscado),
      );

  // 2) Paginamos la lista ya filtrada (en Inicio se muestran todos los destacados)
  const totalPaginas = Math.ceil(productosFiltrados.length / PRODUCTOS_POR_PAGINA);
  const desde = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const productosAMostrar = soloDestacados
    ? productosFiltrados
    : productosFiltrados.slice(desde, desde + PRODUCTOS_POR_PAGINA);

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

      {!cargando && !error && soloDestacados && <ItemList productos={productosAMostrar} />}

      {!cargando && !error && !soloDestacados && (
        <>
          <div className={styles.herramientas}>
            <Buscador valor={busqueda} onCambiar={cambiarBusqueda} />

            <div className={styles.filtros} role="group" aria-label="Filtrar por categoría">
              {categorias.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={cat === categoria ? `${styles.filtro} ${styles.activo}` : styles.filtro}
                  aria-pressed={cat === categoria}
                  onClick={() => cambiarCategoria(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* aria-live: los lectores de pantalla anuncian el resultado al filtrar */}
          <p className={styles.resultados} aria-live="polite">
            {productosFiltrados.length > 0
              ? `Mostrando ${desde + 1}–${desde + productosAMostrar.length} de ${productosFiltrados.length} ${productosFiltrados.length === 1 ? "producto" : "productos"}`
              : "No hay resultados"}
          </p>

          {productosFiltrados.length > 0 ? (
            <>
              {/* Título solo para lectores de pantalla: mantiene el orden h1 > h2 > h3 (nombre de cada producto) */}
              <h2 className="visually-hidden">Listado de productos</h2>
              <ItemList productos={productosAMostrar} />
              <Paginacion
                paginaActual={paginaActual}
                totalPaginas={totalPaginas}
                onCambiarPagina={cambiarPagina}
              />
            </>
          ) : (
            <div className={styles.sinResultados}>
              <p>
                No encontramos productos
                {busqueda.trim() && ` que coincidan con "${busqueda.trim()}"`}
                {categoria !== "Todas" && ` en ${categoria}`}.
              </p>
              <button type="button" className="boton boton-borde" onClick={limpiarFiltros}>
                Ver todos los productos
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
