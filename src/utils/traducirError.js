// Firebase devuelve errores con un código en inglés (por ejemplo "auth/invalid-credential").
// Acá los pasamos a mensajes en español para mostrarlos en pantalla o en un toast.
const MENSAJES = {
  // Authentication
  "auth/invalid-credential": "El email o la contraseña no son correctos.",
  "auth/wrong-password": "El email o la contraseña no son correctos.",
  "auth/user-not-found": "El email o la contraseña no son correctos.",
  "auth/invalid-email": "El email no tiene un formato válido.",
  "auth/email-already-in-use": "Ya existe una cuenta con ese email. Probá iniciar sesión.",
  "auth/weak-password": "La contraseña es muy débil: usá al menos 6 caracteres.",
  "auth/missing-password": "Ingresá tu contraseña.",
  "auth/user-disabled": "Esta cuenta está deshabilitada.",
  "auth/too-many-requests": "Hubo demasiados intentos. Esperá unos minutos y volvé a probar.",
  "auth/network-request-failed": "No hay conexión. Revisá tu internet y volvé a intentar.",
  "auth/operation-not-allowed": "El ingreso con email y contraseña no está habilitado en Firebase.",
  "auth/invalid-api-key": "La configuración de Firebase no es válida (revisá las variables de entorno).",
  // Firestore
  "permission-denied": "No tenés permiso para hacer esto. Revisá las reglas de Firestore y la cuenta de administrador.",
  unavailable: "No hay conexión con la base de datos. Volvé a intentar en un momento.",
  "not-found": "El producto ya no existe. Recargá la página.",
};

export const traducirError = (error) => {
  // Algunos códigos de clave inválida vienen con texto extra ("auth/api-key-not-valid.-please-...")
  if (error?.code?.startsWith("auth/api-key-not-valid")) {
    return MENSAJES["auth/invalid-api-key"];
  }
  return MENSAJES[error?.code] ?? "Ocurrió un error inesperado. Volvé a intentar.";
};
