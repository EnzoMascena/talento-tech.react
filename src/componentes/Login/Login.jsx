import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Alert, Form, Spinner } from "react-bootstrap";
import { FaSignInAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { validarAcceso } from "../../utils/validarAcceso";
import { traducirError } from "../../utils/traducirError";
import { PanelCuenta } from "../PanelCuenta/PanelCuenta";
import { Seo } from "../Seo/Seo";

export const Login = () => {
  const { usuario, iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // A dónde volver después de ingresar: la página que guardó RutaProtegida o el link "Ingresar".
  // Si no hay ninguna (o era el mismo login/registro), vamos al inicio.
  const desde = location.state?.from?.pathname;
  const destino = desde && !["/login", "/registro"].includes(desde) ? desde : "/";

  // Formulario controlado: el estado de React tiene siempre lo que está escrito en los inputs
  const [datos, setDatos] = useState({ email: "", password: "" });
  const [errores, setErrores] = useState({});
  const [errorFirebase, setErrorFirebase] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Si ya hay una sesión iniciada, no tiene sentido mostrar el formulario
  if (usuario && !enviando) {
    return <Navigate to={destino} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos({ ...datos, [name]: value });
    // Al corregir un campo, borramos su mensaje de error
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
      await iniciarSesion(datos.email.trim(), datos.password);
      toast.success("¡Hola de nuevo! Iniciaste sesión.");
      navigate(destino, { replace: true });
    } catch (error) {
      setErrorFirebase(traducirError(error));
      setEnviando(false);
    }
  };

  return (
    <PanelCuenta
      titulo="Ingresar"
      bajada="Entrá con tu email y tu contraseña."
      pie={
        <>
          ¿No tenés cuenta?{" "}
          <Link to="/registro" state={location.state}>
            Registrate
          </Link>
        </>
      }
    >
      <Seo titulo="Ingresar" descripcion="Ingresá a tu cuenta de Pila con tu email y contraseña." />

      {/* noValidate: desactivamos los globitos del navegador y mostramos nuestros mensajes */}
      <Form noValidate onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="login-email">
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

        <Form.Group className="mb-4" controlId="login-password">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control
            type="password"
            name="password"
            value={datos.password}
            onChange={handleChange}
            isInvalid={Boolean(errores.password)}
            autoComplete="current-password"
          />
          <Form.Control.Feedback type="invalid">{errores.password}</Form.Control.Feedback>
        </Form.Group>

        {errorFirebase && <Alert variant="danger">{errorFirebase}</Alert>}

        <button type="submit" className="boton boton-oscuro w-100" disabled={enviando}>
          {enviando ? (
            <Spinner animation="border" size="sm" aria-hidden="true" />
          ) : (
            <FaSignInAlt aria-hidden="true" />
          )}
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
      </Form>
    </PanelCuenta>
  );
};
