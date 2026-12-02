// Todas las operaciones con la colección "productos" de Firestore.
// Los componentes llaman a estas funciones y no hablan directamente con Firebase.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";

const productosRef = collection(db, "productos");

// Ordena por categoría y, dentro de cada una, por nombre (así se ve agrupado en el catálogo)
const ordenarProductos = (a, b) =>
  a.categoria.localeCompare(b.categoria, "es") || a.nombre.localeCompare(b.nombre, "es");

// Si Firestore no contesta (por ejemplo, con una clave mal copiada se queda reintentando),
// cortamos a los 15 segundos con un error para que la pantalla muestre "Reintentar"
const conLimiteDeTiempo = (promesa) =>
  Promise.race([
    promesa,
    new Promise((_, rechazar) =>
      setTimeout(() => rechazar(new Error("Firestore no respondió a tiempo.")), 15000),
    ),
  ]);

// Lee todos los productos. El id de cada uno es el id del documento (un texto)
export const obtenerProductos = async () => {
  const snapshot = await conLimiteDeTiempo(getDocs(productosRef));
  // Sin conexión, getDocs devuelve lo que haya en caché (nada): lo tratamos como error
  if (snapshot.empty && snapshot.metadata.fromCache) {
    throw new Error("No hay conexión con Firestore.");
  }
  const productos = snapshot.docs.map((documento) => ({ id: documento.id, ...documento.data() }));
  return productos.sort(ordenarProductos);
};

// Lee un producto. Devuelve null si no existe
export const obtenerProductoPorId = async (id) => {
  const documento = await conLimiteDeTiempo(getDoc(doc(db, "productos", id)));
  return documento.exists() ? { id: documento.id, ...documento.data() } : null;
};

// Crea un producto y lo devuelve con el id que le asignó Firestore
export const crearProducto = async (producto) => {
  const referencia = await addDoc(productosRef, producto);
  return { id: referencia.id, ...producto };
};

export const actualizarProducto = async (id, datos) => {
  await updateDoc(doc(db, "productos", id), datos);
};

export const eliminarProducto = async (id) => {
  await deleteDoc(doc(db, "productos", id));
};

// Sube de una sola vez los productos de public/data/productos.json.
// writeBatch agrupa todas las escrituras: se guardan todas o ninguna.
export const cargarCatalogoInicial = async () => {
  const respuesta = await fetch("/data/productos.json");
  if (!respuesta.ok) {
    throw new Error("No se pudo leer el archivo productos.json.");
  }
  const productos = await respuesta.json();

  const lote = writeBatch(db);
  productos.forEach((producto) => {
    // Sacamos el id numérico del JSON: doc(productosRef) le da a cada documento un id nuevo
    const datos = { ...producto };
    delete datos.id;
    lote.set(doc(productosRef), datos);
  });
  await lote.commit();

  return productos.length;
};
