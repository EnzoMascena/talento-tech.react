// Sube una imagen a ImgBB (como en la clase 11) y devuelve su URL pública.
// Solo se usa si existe la variable VITE_IMGBB_API_KEY; si no, se pega la URL a mano.
export const subirImagen = async (archivo) => {
  const formData = new FormData();
  formData.append("image", archivo);

  const respuesta = await fetch(
    `https://api.imgbb.com/1/upload?key=${import.meta.env.VITE_IMGBB_API_KEY}`,
    { method: "POST", body: formData },
  );
  const resultado = await respuesta.json();

  if (!respuesta.ok || !resultado.success) {
    throw new Error("ImgBB no pudo guardar la imagen.");
  }
  return resultado.data.url;
};
