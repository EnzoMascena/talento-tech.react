// Componentes con styled-components para la lista del panel de gestión
import styled, { css } from "styled-components";

// Botón base de las acciones de cada producto
export const BotonAccion = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  min-height: 40px;
  padding: 0.45rem 0.95rem;
  border: 2px solid var(--tinta);
  border-radius: 999px;
  background-color: var(--blanco);
  color: var(--tinta);
  font-family: var(--fuente-titulos);
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
`;

// BotonEditar y BotonEliminar extienden a BotonAccion: heredan sus estilos y cambian los colores
export const BotonEditar = styled(BotonAccion)`
  &:hover:not(:disabled) {
    background-color: var(--carga);
  }
`;

export const BotonEliminar = styled(BotonAccion)`
  border-color: var(--alerta);
  color: var(--alerta);

  &:hover:not(:disabled) {
    background-color: var(--alerta);
    color: var(--blanco);
  }
`;

// Fila de cada producto. Con la prop $editando se resalta el que está en el formulario
// (el $ adelante hace que la prop no llegue al HTML)
export const FilaProducto = styled.li`
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.75rem 1rem;
  padding: 1rem 0.75rem;
  border-bottom: 1px solid var(--linea);

  ${({ $editando }) =>
    $editando &&
    css`
      border-left: 5px solid var(--carga);
      background-color: var(--blanco);
    `}

  /* En celulares los botones pasan abajo, debajo del nombre */
  @media (max-width: 560px) {
    grid-template-columns: 56px minmax(0, 1fr);

    & > :last-child {
      grid-column: 1 / -1;
      justify-content: flex-start;
    }
  }
`;
