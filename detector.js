// Detector de sistema compartido (el mismo que usa la página de StemLab).
// Devuelve "win", "arm" (Mac con Apple Silicon), "intel" (Mac con Intel), "movil", o null si es Mac y no se sabe cuál.
// En Mac el navegador no dice el chip: se averigua por la placa de video.
// Solo los chips Apple Silicon entienden texturas ASTC; Chrome y Edge además lo dicen directo.
async function detectar() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod|Android/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "movil";
  if (/Windows/i.test(ua)) return "win";
  if (!/Mac/i.test(ua)) return null;
  try {
    const v = await navigator.userAgentData?.getHighEntropyValues?.(["architecture"]);
    if (v?.architecture === "arm") return "arm";
    if (v?.architecture === "x86") return "intel";
  } catch (e) {}
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (gl) {
      if ((gl.getSupportedExtensions() || []).includes("WEBGL_compressed_texture_astc")) return "arm";
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const placa = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
      if (/Apple M\d/i.test(placa)) return "arm";
      if (/Intel|AMD|Radeon|NVIDIA/i.test(placa)) return "intel";
    }
  } catch (e) {}
  return null;
}

// Instaladores con nombre fijo: .../releases/latest/download/<nombre> siempre baja la última versión.
const APPS = {
  stemlab: {
    base: "https://github.com/Fendnerd/stemlab-descargas/releases/latest/download/",
    archivos: { arm: "StemLab-Mac-AppleSilicon.dmg", intel: "StemLab-Mac-Intel.dmg", win: "StemLab-Windows.exe" },
  },
  jazzchart: {
    base: "https://github.com/Fendnerd/jazzchart-descargas/releases/latest/download/",
    archivos: { arm: "JazzChart-Mac-AppleSilicon.dmg", intel: "JazzChart-Mac-Intel.dmg", win: "JazzChart-Windows.exe" },
  },
};
const TEXTOS = {
  arm: "Para tu Mac con Apple Silicon (M1, M2, M3…)",
  intel: "Para tu Mac con Intel",
  win: "Para tu Windows",
};
const enlace = (app, os) => APPS[app].base + APPS[app].archivos[os];
