import { useRef, useState } from "react";
import { Col, Form, Row, Spinner } from "react-bootstrap";
import { FaPlus, FaSave, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import { subirImagen } from "../../services/imagenes";
import styles from "./FormularioProducto.module.css";

// Los inputs trabajan con texto; precio y stock se pasan a número recién al guardar
const VALORES_INICIALES = {
  nombre: "",
  categoria: "",
  precio: "",
  stock: "",
  descripcion: "",
  destacado: false,
  imagen: "",
};

// La subida a ImgBB solo aparece si está configurada la clave
const HAY_IMGBB = Boolean(import.meta.env.VITE_IMGBB_API_KEY);

// Pasa un producto de Firestore al formato del formulario
const productoAFormulario = (producto) => ({
  nombre: producto.nombre ?? "",
  categoria: producto.categoria ?? "",
  precio: String(producto.precio ?? ""),
  stock: String(producto.stock ?? ""),
  descripcion: producto.descripcion ?? "",
  destacado: Boolean(producto.destacado),
  imagen: producto.imagen ?? "",
});

// Devuelve un objeto con un mensaje por cada campo con error (vacío = todo bien)
const validarProducto = (datos) => {
  const errores = {};
  const precio = Number(datos.precio);
  const stock = Number(datos.stock);

  if (!datos.nombre.trim()) {
    errores.nombre = "El nombre es obligatorio.";
  }
  if (!datos.categoria.trim()) {
    errores.categoria = "La categoría es obligatoria.";
  }
  if (!datos.precio.trim() || !(precio > 0)) {
    errores.precio = "El precio tiene que ser mayor a 0.";
  }
  if (!datos.stock.trim() || !Number.isInteger(stock) || stock < 0) {
    errores.stock = "El stock tiene que ser un número entero, 0 o más.";
  }
  if (!datos.imagen.trim()) {
    errores.imagen = "La imagen es obligatoria: pegá una URL o subí un archivo.";
  } else if (!/^(https?:\/\/|\/)/.test(datos.imagen.trim())) {
    errores.imagen = "La URL tiene que empezar con https:// (o con / si la imagen es del proyecto).";
  }
  return errores;
};

// Formulario controlado para crear y para editar productos.
// - producto: el producto a editar (null al crear)
// - modoEdicion: cambia el título, el texto del botón y muestra "Cancelar edición"
// - categorias: las que ya existen, para sugerirlas al escribir
// - guardando: true mientras Gestion espera a Firestore (deshabilita el formulario)
// - onGuardar(producto): la función de Gestion que guarda; devuelve true si salió bien
// - onCancelar: sale del modo edición
export const FormularioProducto = ({
  producto,
  modoEdicion,
  categorias,
  guardando,
  onGuardar,
  onCancelar,
}) => {
  const [datos, setDatos] = useState(producto ? productoAFormulario(producto) : VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const inputArchivo = useRef(null);

  const ocupado = guardando || subiendoImagen;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // El checkbox de "destacado" guarda true/false; el resto, el texto escrito
    setDatos({ ...datos, [name]: type === "checkbox" ? checked : value });
    setErrores({ ...errores, [name]: undefined });
  };

  // Vacía el input de archivo (si el formulario sigue en pantalla)
  const limpiarInputArchivo = () => {
    if (inputArchivo.current) {
      inputArchivo.current.value = "";
    }
  };

  const handleArchivo = async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setErrores({ ...errores, imagen: "El archivo tiene que ser una imagen (JPG, PNG o WEBP)." });
      limpiarInputArchivo();
      return;
    }

    setSubiendoImagen(true);
    try {
      const url = await subirImagen(archivo);
      // Usamos la forma con función porque, mientras subía, el estado pudo cambiar
      setDatos((anteriores) => ({ ...anteriores, imagen: url }));
      setErrores((anteriores) => ({ ...anteriores, imagen: undefined }));
      toast.success("Imagen subida. Ya podés guardar el producto.");
    } catch {
      toast.error("No se pudo subir la imagen. Probá de nuevo o pegá una URL.");
    } finally {
      setSubiendoImagen(false);
      limpiarInputArchivo();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = validarProducto(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      toast.error("Revisá los campos marcados en rojo.");
      return;
    }

    // Lo que se guarda en Firestore: precio y stock como números
    const productoAGuardar = {
      nombre: datos.nombre.trim(),
      categoria: datos.categoria.trim(),
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      descripcion: datos.descripcion.trim(),
      destacado: datos.destacado,
      imagen: datos.imagen.trim(),
    };

    const guardado = await onGuardar(productoAGuardar);
    // Al crear, si salió bien, vaciamos el formulario para cargar otro producto
    if (guardado && !modoEdicion) {
      setDatos(VALORES_INICIALES);
    }
  };

  // Ícono y texto del botón principal según el modo y si está guardando
  let iconoBoton = modoEdicion ? <FaSave aria-hidden="true" /> : <FaPlus aria-hidden="true" />;
  let textoBoton = modoEdicion ? "Guardar cambios" : "Crear producto";
  if (guardando) {
    iconoBoton = <Spinner animation="border" size="sm" aria-hidden="true" />;
    textoBoton = "Guardando...";
  }

  return (
    <Form
      noValidate
      onSubmit={handleSubmit}
      className={modoEdicion ? `${styles.formulario} ${styles.editando}` : styles.formulario}
    >
      <h2 className={styles.titulo}>{modoEdicion ? "Editar producto" : "Nuevo producto"}</h2>
      <p className={styles.bajada}>
        {modoEdicion
          ? `Estás editando "${producto.nombre}".`
          : "Completá los datos para sumarlo al catálogo."}
      </p>

      {/* fieldset disabled deshabilita todos los campos juntos mientras se guarda */}
      <fieldset disabled={ocupado} className={styles.campos}>
        <Form.Group className="mb-3" controlId="producto-nombre">
          <Form.Label>Nombre</Form.Label>
          <Form.Control
            name="nombre"
            value={datos.nombre}
            onChange={handleChange}
            isInvalid={Boolean(errores.nombre)}
          />
          <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="producto-categoria">
          <Form.Label>Categoría</Form.Label>
          <Form.Control
            name="categoria"
            value={datos.categoria}
            onChange={handleChange}
            isInvalid={Boolean(errores.categoria)}
            list="categorias-existentes"
            placeholder="Por ejemplo: Audio"
          />
          <datalist id="categorias-existentes">
            {categorias.map((categoria) => (
              <option key={categoria} value={categoria} />
            ))}
          </datalist>
          <Form.Control.Feedback type="invalid">{errores.categoria}</Form.Control.Feedback>
        </Form.Group>

        <Row className="g-3 mb-3">
          <Col xs={6}>
            <Form.Group controlId="producto-precio">
              <Form.Label>Precio ($)</Form.Label>
              <Form.Control
                type="number"
                name="precio"
                min="1"
                step="any"
                inputMode="decimal"
                value={datos.precio}
                onChange={handleChange}
                isInvalid={Boolean(errores.precio)}
              />
              <Form.Control.Feedback type="invalid">{errores.precio}</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col xs={6}>
            <Form.Group controlId="producto-stock">
              <Form.Label>Stock</Form.Label>
              <Form.Control
                type="number"
                name="stock"
                min="0"
                step="1"
                inputMode="numeric"
                value={datos.stock}
                onChange={handleChange}
                isInvalid={Boolean(errores.stock)}
              />
              <Form.Control.Feedback type="invalid">{errores.stock}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <Form.Group className="mb-3" controlId="producto-descripcion">
          <Form.Label>Descripción</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            name="descripcion"
            value={datos.descripcion}
            onChange={handleChange}
          />
        </Form.Group>

        <Form.Group className="mb-3" controlId="producto-imagen">
          <Form.Label>Imagen (URL)</Form.Label>
          <Form.Control
            type="url"
            name="imagen"
            value={datos.imagen}
            onChange={handleChange}
            isInvalid={Boolean(errores.imagen)}
            placeholder="https://..."
          />
          <Form.Control.Feedback type="invalid">{errores.imagen}</Form.Control.Feedback>
        </Form.Group>

        {HAY_IMGBB && (
          <Form.Group className="mb-3" controlId="producto-archivo">
            <Form.Label>O subí un archivo a ImgBB</Form.Label>
            <Form.Control type="file" accept="image/*" ref={inputArchivo} onChange={handleArchivo} />
            {subiendoImagen && (
              <Form.Text className={styles.subiendo}>
                <Spinner animation="border" size="sm" aria-hidden="true" /> Subiendo imagen...
              </Form.Text>
            )}
          </Form.Group>
        )}

        {/* En modo edición muestra la imagen actual; al crear, la vista previa de la URL */}
        {datos.imagen.trim() && (
          <div className={styles.vistaPrevia}>
            <img src={datos.imagen} alt="" width="88" height="88" />
            <p>{modoEdicion ? "Imagen actual" : "Vista previa"}</p>
          </div>
        )}

        <Form.Check
          type="switch"
          id="producto-destacado"
          name="destacado"
          label="Destacado (se muestra en el inicio)"
          checked={datos.destacado}
          onChange={handleChange}
        />
      </fieldset>

      <div className={styles.botones}>
        <button type="submit" className="boton boton-oscuro" disabled={ocupado}>
          {iconoBoton}
          {textoBoton}
        </button>

        {modoEdicion && (
          <button type="button" className="boton boton-borde" onClick={onCancelar} disabled={ocupado}>
            <FaTimes aria-hidden="true" />
            Cancelar edición
          </button>
        )}
      </div>
    </Form>
  );
};
