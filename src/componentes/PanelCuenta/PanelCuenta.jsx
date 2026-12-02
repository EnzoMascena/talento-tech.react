import styles from "./PanelCuenta.module.css";

// Tarjeta que comparten Login, Registro y Perfil: título, bajada, el contenido (children)
// y un pie opcional (por ejemplo, el link para pasar de Login a Registro)
export const PanelCuenta = ({ titulo, bajada, pie, children }) => {
  return (
    <section className={`contenedor ${styles.pagina}`}>
      <div className={styles.panel}>
        <h1 className={styles.titulo}>{titulo}</h1>
        {bajada && <p className={styles.bajada}>{bajada}</p>}

        {children}

        {pie && <p className={styles.pie}>{pie}</p>}
      </div>
    </section>
  );
};
