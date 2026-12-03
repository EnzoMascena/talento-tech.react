import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Form, Spinner } from "react-bootstrap";
import { FaUserPlus } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { validarAcceso } from "../../utils/validarAcceso";
import { traducirError } from "../../utils/traducirError";
import { PanelCuenta } from "../PanelCuenta/PanelCuenta";
import { Seo } from "../Seo/Seo";

export const Registro = () => {
  const { usuario, registrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Igual que en Login: después de crear la cuenta volvemos a la página de la que venía
  const desde = location.state?.from?.pathname;
  const destino = desde && !["/login", "/registro"].includes(desde) ? desde : "/";

  const [datos, setDatos] = useState({ email: "", password: "", confirmacion: "" });
  const [errores, setErrores] = useState({});
  const [errorFirebase, setErrorFirebase] = useState(null);
  const [enviando, setEnviando] = useState(false);

  if (usuario && !enviando) {
    return <Navigate to={destino} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos({ ...datos, [name]: value });
    setErrores({ ...errores, [name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = validarAcceso(datos);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);
    setErrorFirebase(null);
    try {
      // Firebase crea la cuenta y además deja la sesión iniciada
      await registrar(datos.email.trim(), datos.password);
      toast.success("¡Listo! Creaste tu cuenta.");
      navigate(destino, { replace: true });
    } catch (error) {
      setErrorFirebase(traducirError(error));
      setEnviando(false);
    }
  };

  return (
    <PanelCuenta
      titulo="Crear cuenta"
      bajada="Registrate con tu email para comprar más rápido."
      pie={
        <>
          ¿Ya tenés cuenta?{" "}
          <Link to="/login" state={location.state}>
            Ingresá
          </Link>
        </>
      }
    >
      <Seo titulo="Crear cuenta" descripcion="Creá tu cuenta en Pila para comprar más rápido." />

      <Form noValidate onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="registro-email">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            value={datos.email}
            onChange={handleChange}
            isInvalid={Boolean(errores.email)}
            placeholder="nombre@correo.com"
            autoComplete="email"
          />
          <Form.Control.Feedback type="invalid">{errores.email}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="registro-password">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            name="password"
            value={datos.password}
            onChange={handleChange}
            isInvalid={Boolean(errores.password)}
            autoComplete="new-password"
          />
          {/* Ayuda que se ve siempre; si hay error, abajo aparece el mensaje en rojo */}
          <Form.Text>Mínimo 6 caracteres.</Form.Text>
          <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4" controlId="registro-confirmacion">
          <Form.Label>Repetí la contraseña</Form.Label>
          <Form.Control
            type="password"
            name="confirmacion"
            value={datos.confirmacion}
            onChange={handleChange}
            isInvalid={Boolean(errores.confirmacion)}
            autoComplete="new-password"
          />
          <Form.Control.Feedback type="invalid">{errores.confirmacion}</Form.Control.Feedback>
        </Form.Group>

        {errorFirebase && <Alert variant="danger">{errorFirebase}</Alert>}

        <button type="submit" className="boton boton-oscuro w-100" disabled={enviando}>
          {enviando ? (
            <Spinner animation="border" size="sm" aria-hidden="true" />
          ) : (
            <FaUserPlus aria-hidden="true" />
          )}
          {enviando ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </Form>
    </PanelCuenta>
  );
};
