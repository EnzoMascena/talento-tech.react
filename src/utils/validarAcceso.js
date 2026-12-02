const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Revisa los datos de los formularios de Login y Registro.
// Devuelve un objeto con un mensaje por cada campo con error (vacío = todo bien).
// La confirmación solo se revisa si el formulario la tiene (Registro).
export const validarAcceso = ({ email, password, confirmacion }) => {
  const errores = {};

  if (!email.trim()) {
    errores.email = "Ingresá tu email.";
  } else if (!EMAIL_VALIDO.test(email.trim())) {
    errores.email = "Ese email no es válido. Ejemplo: nombre@correo.com";
  }

  if (!password) {
    errores.password = "Ingresá tu contraseña.";
  } else if (password.length < 6) {
    errores.password = "La contraseña tiene que tener 6 caracteres o más.";
  }

  if (confirmacion !== undefined) {
    if (!confirmacion) {
      errores.confirmacion = "Repetí la contraseña.";
    } else if (confirmacion !== password) {
      errores.confirmacion = "Las contraseñas no coinciden.";
    }
  }

  return errores;
};
