import { Helmet } from "react-helmet-async";

const DESCRIPCION_GENERAL =
  "Pila, tienda online de tecnología: auriculares, teclados, monitores, notebooks y más, con envíos a todo el país.";

// Título de la pestaña ("Página | Pila") y descripción para los buscadores.
// Con React 19, Helmet funciona sin HelmetProvider: React lleva estas etiquetas al <head>.
export const Seo = ({ titulo, descripcion = DESCRIPCION_GENERAL }) => {
  return (
    <Helmet>
      <title>{`${titulo} | Pila`}</title>
      <meta name="description" content={descripcion} />
    </Helmet>
  );
};
