import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaCartPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import { useCart } from "../../context/CartContext";
import { obtenerProductoPorId } from "../../services/productos";
import { Contador } from "../Contador/Contador";
import { Cargando } from "../Cargando/Cargando";
import { ErrorCarga } from "../ErrorCarga/ErrorCarga";
import { Seo } from "../Seo/Seo";
import { formatearPrecio } from "../../utils/formatearPrecio";
import styles from "./ProductoDetalle.module.css";

export const ProductoDetalle = () => {
  // Tomamos el id de la URL (/producto/:id)
  const { id } = useParams();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0); // cambia con "Reintentar" y vuelve a ejecutar el efecto
  const [cantidad, setCantidad] = useState(1);

  const { addToCart, isInCart, getCantidadActual } = useCart();

  // Pedimos a Firestore el documento con ese id (en Firestore los ids son texto, como en la URL)
  useEffect(() => {
    obtenerProductoPorId(id)
      .then((productoEncontrado) => {
        setProducto(productoEncontrado);
      })
      .catch(() => {
        setError("No pudimos cargar el producto. Revisá tu conexión y volvé a intentar.");
      })
      .finally(() => {
        setCargando(false);
      });
  }, [id, intento]);

  const reintentar = () => {
    setError(null);
    setCargando(true);
    setIntento((anterior) => anterior + 1);
  };

  if (cargando) {
    return (
      <div className="contenedor">
        <Seo titulo="Cargando producto" />
        <Cargando mensaje="Cargando detalle del producto..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="contenedor">
        <Seo titulo="Producto" />
        <ErrorCarga mensaje={error} onReintentar={reintentar} />
      </div>
    );
  }

  if (!producto) {
    return (
      <section className={`contenedor ${styles.noEncontrado}`}>
        <Seo titulo="Producto no encontrado" />
        <h1>No encontramos ese producto</h1>
        <p>Puede que ya no esté en el catálogo o que el link tenga un error.</p>
        <Link to="/productos" className="boton">
          Ver productos
        </Link>
      </section>
    );
  }

  // Cuántas unidades ya hay en el carrito y cuántas se pueden sumar sin pasar el stock
  const enCarrito = getCantidadActual(producto.id);
  const disponibles = producto.stock - enCarrito;

  const incrementar = () => {
    if (cantidad < disponibles) {
      setCantidad(cantidad + 1);
    }
  };

  const decrementar = () => {
    if (cantidad > 1) {
      setCantidad(cantidad - 1);
    }
  };

  const handleAddToCart = () => {
    addToCart(producto, cantidad);
    toast.success(
      `Agregaste ${cantidad} ${cantidad === 1 ? "unidad" : "unidades"} de "${producto.nombre}" al carrito.`,
    );
    setCantidad(1);
  };

  return (
    <section className={`contenedor ${styles.detalle}`}>
      {/* En el detalle, el título y la descripción de la pestaña son los del producto */}
      <Seo
        titulo={producto.nombre}
        descripcion={producto.descripcion || `${producto.nombre} en Pila, tienda de tecnología.`}
      />

      <Link to="/productos" className={styles.volver}>
        <FaArrowLeft aria-hidden="true" />
        Volver a productos
      </Link>

      <div className={styles.grilla}>
        <img
          src={producto.imagen}
          alt={producto.nombre}
          className={styles.imagen}
          width="400"
          height="400"
        />

        <div className={styles.info}>
          <p className={styles.categoria}>{producto.categoria}</p>
          <h1 className={styles.nombre}>{producto.nombre}</h1>
          <p className={styles.precio}>{formatearPrecio(producto.precio)}</p>
          <p className={styles.cuotas}>
            6 cuotas sin interés de {formatearPrecio(Math.ceil(producto.precio / 6))}
          </p>
          {producto.descripcion && <p className={styles.descripcion}>{producto.descripcion}</p>}

          {producto.stock === 0 ? (
            <p className={styles.sinStock}>Sin stock por el momento.</p>
          ) : (
            <>
              <p className={styles.stock}>Stock disponible: {producto.stock} unidades</p>

              {disponibles > 0 ? (
                <div className={styles.compra}>
                  <Contador
                    cantidad={cantidad}
                    onIncrementar={incrementar}
                    onDecrementar={decrementar}
                    puedeSumar={cantidad < disponibles}
                    puedeRestar={cantidad > 1}
                  />
                  <button type="button" className="boton" onClick={handleAddToCart}>
                    <FaCartPlus aria-hidden="true" />
                    Agregar al carrito
                  </button>
                </div>
              ) : (
                <p className={styles.aviso}>Ya agregaste todo el stock disponible.</p>
              )}
            </>
          )}

          {/* Cuántas unidades ya están en el carrito (aria-live lo anuncia al cambiar) */}
          <div aria-live="polite">
            {isInCart(producto.id) && (
              <p className={styles.enCarrito}>
                Ya tenés {enCarrito} en el carrito. <Link to="/carrito">Ver carrito</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
