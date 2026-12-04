/* eslint-disable react-refresh/only-export-components */
// Igual que CartContext: el contexto, el custom hook y el Provider en un solo archivo.
import { createContext, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { toast } from "react-toastify";
import { auth } from "../firebase/config";

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
};

// Los mails de los administradores salen de las variables de entorno.
// Puede haber más de uno, separados por coma; los pasamos a minúsculas para comparar.
const EMAILS_ADMIN = (import.meta.env.VITE_ADMIN_EMAIL ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  // true hasta que Firebase nos dice si había una sesión guardada (al cargar o recargar la página)
  const [cargandoAuth, setCargandoAuth] = useState(true);
  // true desde que la persona toca "Salir" hasta que Firebase cierra la sesión
  const [saliendo, setSaliendo] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // onAuthStateChanged avisa cada vez que alguien inicia o cierra sesión.
    // Devuelve una función para dejar de escuchar, que React ejecuta al desmontar.
    const dejarDeEscuchar = onAuthStateChanged(auth, (usuarioActual) => {
      setUsuario(usuarioActual);
      setCargandoAuth(false);
    });
    return dejarDeEscuchar;
  }, []);

  const esAdmin = Boolean(usuario?.email) && EMAILS_ADMIN.includes(usuario.email.toLowerCase());

  // Las dos devuelven una promesa: el formulario la espera para mostrar el error si falla
  const registrar = (email, password) => createUserWithEmailAndPassword(auth, email, password);

  const iniciarSesion = (email, password) => signInWithEmailAndPassword(auth, email, password);

  // Cerrar sesión tiene dos pasos: primero volvemos al inicio y, recién cuando el inicio
  // ya está en pantalla, cerramos la sesión en Firebase (el useEffect de abajo).
  // Si cerráramos la sesión antes, /perfil o /gestion (RutaProtegida) llegarían a ver
  // "sin usuario" y nos mandarían a /login en vez de al inicio.
  const cerrarSesion = () => {
    setSaliendo(true);
    navigate("/");
  };

  useEffect(() => {
    if (!saliendo || location.pathname !== "/") return;
    signOut(auth)
      .then(() => toast.info("Cerraste sesión. ¡Hasta pronto!"))
      .catch(() => toast.error("No pudimos cerrar la sesión. Volvé a intentar."))
      .finally(() => setSaliendo(false));
  }, [saliendo, location.pathname]);

  return (
    <AuthContext.Provider
      value={{ usuario, cargandoAuth, esAdmin, registrar, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  );
};
