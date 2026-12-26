// The worker and the no-worker fallback share the same height field and
// byte conversion. Transfer pixels, not canvases or WebGL resources.
export function generateSurfaces() {
  const n = 256,
    length = n * n;
  const heights = new Float32Array(length);
  return ["slate", "metal", "wet"].map((type) => {
    const metal = type === "metal",
      wet = type === "wet";
    for (let y = 0; y < n; y++) {
      const stripe = metal ? Math.random() * 0.35 : 0;
      for (let x = 0; x < n; x++)
        heights[y * n + x] =
          stripe +
          Math.random() * (metal ? 0.09 : 0.25) +
          0.15 * Math.sin(x * 0.15 + Math.sin(y * 0.1) * 3) +
          0.2 * Math.cos(y * 0.076 + x * 0.05);
    }
    const pixels = () => new Uint8ClampedArray(length * 4);
    const color = pixels(),
      rough = pixels(),
      normal = pixels();
    for (let i = 0, k = 0; i < length; i++, k += 4) {
      const v = heights[i];
      color[k] = color[k + 1] = color[k + 2] = 170 + v * 90;
      rough[k] =
        rough[k + 1] =
        rough[k + 2] =
          wet ? 42 + v * 70 : metal ? 85 + v * 75 : 160 + v * 80;
      normal[k] = 128 + (heights[(i + 1) % length] - v) * 185;
      normal[k + 1] = 128 + (heights[(i + n) % length] - v) * 185;
      normal[k + 2] = color[k + 3] = rough[k + 3] = normal[k + 3] = 255;
    }
    return [color, rough, normal];
  });
}

if (typeof document === "undefined") {
  const maps = generateSurfaces();
  self.postMessage(
    maps,
    maps.flat().map((a) => a.buffer),
  );
}

export async function loadSurfaces() {
  let worker, timer;
  try {
    return await new Promise((resolve, reject) => {
      worker = new Worker(new URL("./surfaces.js", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = worker.onmessageerror = reject;
      timer = setTimeout(reject, 6000);
    });
  } catch {
    return generateSurfaces();
  } finally {
    clearTimeout(timer);
    worker?.terminate();
  }
}
