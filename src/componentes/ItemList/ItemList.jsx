import { Col, Row } from "react-bootstrap";
import { Item } from "../Item/Item";
import styles from "./ItemList.module.css";

// El "organizador": recorre la lista y le pasa los datos de cada producto a Item.
// Usa la grilla de React-Bootstrap (12 columnas), pensada primero para celular:
// xs={6} = 2 por fila en celulares, md={4} = 3 en tablets y lg={3} = 4 en escritorio.
export const ItemList = ({ productos }) => {
  if (productos.length === 0) {
    return <p className="estado">No hay productos para mostrar.</p>;
  }

  return (
    <Row as="ul" className={styles.grilla}>
      {productos.map((prod, indice) => (
        <Col as="li" key={prod.id} xs={6} md={4} lg={3} className={styles.celda}>
          {/* Con el spread pasamos todas las propiedades del producto como props.
              prioridad: la primera fila (4 productos) se ve apenas carga la página */}
          <Item {...prod} prioridad={indice < 4} />
        </Col>
      ))}
    </Row>
  );
};
