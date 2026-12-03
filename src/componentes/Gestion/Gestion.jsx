import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Modal, Spinner } from "react-bootstrap";
import { FaCloudUploadAlt, FaEdit, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import {
  actualizarProducto,
  cargarCatalogoInicial,
  crearProducto,
  eliminarProducto,
  obtenerProductos,
} from "../../services/productos";
import { formatearPrecio } from "../../utils/formatearPrecio";
import { traducirError } from "../../utils/traducirError";
import { FormularioProducto } from "../FormularioProducto/FormularioProducto";
import { Cargando } from "../Cargando/Cargando";
import { ErrorCarga } from "../ErrorCarga/ErrorCarga";
import { Seo } from "../Seo/Seo";
import { BotonEditar, BotonEliminar, FilaProducto } from "./Gestion.styled";
import styles from "./Gestion.module.css";

// Panel del administrador: crear, editar y eliminar productos de Firestore (CRUD)
export const Gestion = () => {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  // null = el formulario crea un producto nuevo; con un producto = lo edita
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Producto que se muestra en el Modal de confirmación antes de eliminar
  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const formularioRef = useRef(null);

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

  const recargar = () => {
    setError(null);
    setCargando(true);
    setIntento((anterior) => anterior + 1);
  };

  // Mientras se guarda o se elimina, los botones de la lista quedan deshabilitados
  const ocupado = guardando || eliminando || cargandoCatalogo;
  const categorias = [...new Set(productos.map((producto) => producto.categoria))];

  // ----- Crear y editar -----

  const editar = (producto) => {
    setProductoAEditar(producto);
    // En celulares el formulario queda arriba de la lista: lo llevamos a la vista
    formularioRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelarEdicion = () => {
    setProductoAEditar(null);
  };

  // La llama FormularioProducto. Devuelve true si se guardó, para que el formulario se limpie.
  const guardarProducto = async (datos) => {
    setGuardando(true);
    try {
      if (productoAEditar) {
        await actualizarProducto(productoAEditar.id, datos);
        // Actualizamos la lista en pantalla sin volver a pedir todo a Firestore
        setProductos((lista) =>
          lista.map((producto) =>
            producto.id === productoAEditar.id ? { ...producto, ...datos } : producto,
          ),
        );
        toast.success(`Guardaste los cambios de "${datos.nombre}".`);
        setProductoAEditar(null);
      } else {
        const nuevo = await crearProducto(datos);
        setProductos((lista) => [...lista, nuevo]);
        toast.success(`Agregaste "${datos.nombre}" al catálogo.`);
      }
      return true;
    } catch (error) {
      toast.error(traducirError(error));
      return false;
    } finally {
      setGuardando(false);
    }
  };

  // ----- Eliminar (con confirmación) -----

  const pedirConfirmacion = (producto) => {
    setProductoAEliminar(producto);
    setMostrarModal(true);
  };

  const cerrarModal = () => {
    if (!eliminando) {
      setMostrarModal(false);
    }
  };

  const confirmarEliminacion = async () => {
    setEliminando(true);
    try {
      await eliminarProducto(productoAEliminar.id);
      setProductos((lista) => lista.filter((producto) => producto.id !== productoAEliminar.id));
      // Si justo se estaba editando ese producto, el formulario vuelve a "crear"
      if (productoAEditar?.id === productoAEliminar.id) {
        setProductoAEditar(null);
      }
      toast.success(`Eliminaste "${productoAEliminar.nombre}" del catálogo.`);
      setMostrarModal(false);
    } catch (error) {
      toast.error(traducirError(error));
    } finally {
      setEliminando(false);
    }
  };

  // ----- Catálogo inicial (cuando la colección está vacía) -----

  const cargarCatalogo = async () => {
    setCargandoCatalogo(true);
    try {
      const cantidad = await cargarCatalogoInicial();
      toast.success(`Cargaste ${cantidad} productos al catálogo.`);
      recargar(); // volvemos a leer la colección para tener los ids que creó Firestore
    } catch (error) {
      toast.error(traducirError(error));
    } finally {
      setCargandoCatalogo(false);
    }
  };

  // ----- Lista de productos (según el estado de la carga) -----

  let lista;
  if (cargando) {
    lista = <Cargando mensaje="Cargando productos..." />;
  } else if (error) {
    lista = <ErrorCarga mensaje={error} onReintentar={recargar} />;
  } else if (productos.length === 0) {
    lista = (
      <div className={styles.vacio}>
        <p>
          Todavía no hay productos en Firestore. Podés crearlos con el formulario o subir los 12
          productos de ejemplo de Pila.
        </p>
        <button type="button" className="boton" onClick={cargarCatalogo} disabled={ocupado}>
          {cargandoCatalogo ? (
            <Spinner animation="border" size="sm" aria-hidden="true" />
          ) : (
            <FaCloudUploadAlt aria-hidden="true" />
          )}
          {cargandoCatalogo ? "Cargando catálogo..." : "Cargar catálogo inicial"}
        </button>
      </div>
    );
  } else {
    lista = (
      <ul className={styles.lista}>
        {productos.map((producto) => (
          <FilaProducto key={producto.id} $editando={productoAEditar?.id === producto.id}>
            <img
              src={producto.imagen}
              alt=""
              width="64"
              height="64"
              className={styles.miniatura}
              loading="lazy"
            />

            <div className={styles.info}>
              <Link to={`/producto/${producto.id}`} className={styles.nombre}>
                {producto.nombre}
              </Link>
              <p className={styles.detalle}>
                {producto.categoria} · {formatearPrecio(producto.precio)} · Stock: {producto.stock}
              </p>
              {producto.destacado && <span className={styles.etiqueta}>Destacado</span>}
            </div>

            <div className={styles.acciones}>
              <BotonEditar
                type="button"
                onClick={() => editar(producto)}
                disabled={ocupado}
                aria-label={`Editar ${producto.nombre}`}
              >
                <FaEdit aria-hidden="true" />
                Editar
              </BotonEditar>
              <BotonEliminar
                type="button"
                onClick={() => pedirConfirmacion(producto)}
                disabled={ocupado}
                aria-label={`Eliminar ${producto.nombre}`}
              >
                <FaTrash aria-hidden="true" />
                Eliminar
              </BotonEliminar>
            </div>
          </FilaProducto>
        ))}
      </ul>
    );
  }

  return (
    <section className={`contenedor ${styles.seccion}`}>
      <Seo titulo="Gestión de productos" descripcion="Panel para administrar el catálogo de Pila." />

      <div className={styles.encabezado}>
        <h1 className={styles.titulo}>Gestión de productos</h1>
        {!cargando && !error && (
          <p className={styles.resumen}>
            {productos.length} {productos.length === 1 ? "producto" : "productos"} en el catálogo
          </p>
        )}
      </div>

      <div className={styles.grilla}>
        <div ref={formularioRef} className={styles.columnaFormulario}>
          {/* La key cambia al elegir otro producto: React vuelve a crear el formulario
              y así arranca con los datos de ese producto (o vacío, al crear) */}
          <FormularioProducto
            key={productoAEditar?.id ?? "nuevo"}
            producto={productoAEditar}
            modoEdicion={productoAEditar !== null}
            categorias={categorias}
            guardando={guardando}
            onGuardar={guardarProducto}
            onCancelar={cancelarEdicion}
          />
        </div>

        <div>
          <h2 className={styles.subtitulo}>Catálogo</h2>
          {lista}
        </div>
      </div>

      <Modal show={mostrarModal} onHide={cerrarModal} centered contentClassName={styles.dialogo}>
        <Modal.Header closeButton={!eliminando} closeLabel="Cerrar">
          <Modal.Title className={styles.dialogoTitulo}>¿Eliminar producto?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Vas a eliminar <strong>{productoAEliminar?.nombre}</strong> del catálogo. Esta acción no
          se puede deshacer.
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="boton boton-borde"
            onClick={cerrarModal}
            disabled={eliminando}
          >
            Cancelar
          </button>
          <BotonEliminar type="button" onClick={confirmarEliminacion} disabled={eliminando}>
            {eliminando ? (
              <Spinner animation="border" size="sm" aria-hidden="true" />
            ) : (
              <FaTrash aria-hidden="true" />
            )}
            {eliminando ? "Eliminando..." : "Sí, eliminar"}
          </BotonEliminar>
        </Modal.Footer>
      </Modal>
    </section>
  );
};
