import * as T from "three";

// Keep one draw per material. A cell only contributes its instance range if
// its full world-space extent can intersect the camera or the wet mirror.
export function makeVisibility(scene, camera) {
  const groups = [];
  const matrix = new T.Matrix4();
  const previous = new T.Matrix4();
  const frustum = new T.Frustum(),
    reflected = new T.Frustum();
  const flipY = new T.Matrix4().makeScale(1, -1, 1);
  let hadMirror;

  function add(mesh, size) {
    const cells = new Map(),
      m = new T.Matrix4(),
      bounds = new T.Box3();
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const source = mesh.instanceMatrix.array,
      colors = mesh.instanceColor.array;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      const [x, y, z] = m.elements.slice(12, 15);
      const key = [x, y, z].map((n) => Math.floor(n / size)).join("/");
      if (!cells.has(key)) cells.set(key, { box: new T.Box3(), indices: [] });
      const cell = cells.get(key);
      cell.box.union(bounds.copy(mesh.geometry.boundingBox).applyMatrix4(m));
      cell.indices.push(i);
    }
    // Reorder once. Thereafter only contiguous ranges are copied when a
    // cell enters/leaves the view, even while the camera is moving.
    const matrices = new Float32Array(source.length);
    const rgb = new Float32Array(colors.length);
    let cursor = 0;
    const chunks = [];
    for (const { box, indices } of cells.values()) {
      const start = cursor;
      for (const i of indices) {
        matrices.set(source.subarray(i * 16, i * 16 + 16), 16 * cursor);
        rgb.set(colors.subarray(i * 3, i * 3 + 3), 3 * cursor++);
      }
      chunks.push({
        box: box.expandByScalar(0.001),
        start,
        end: cursor,
        visible: false,
      });
    }
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    groups.push({ mesh, chunks, matrices, rgb });
    scene.add(mesh);
  }

  function update(mirror) {
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (mirror === hadMirror && matrix.equals(previous)) return;
    previous.copy(matrix);
    hadMirror = mirror;
    frustum.setFromProjectionMatrix(matrix);
    if (mirror) reflected.setFromProjectionMatrix(matrix.multiply(flipY));
    for (const { mesh, chunks, matrices, rgb } of groups) {
      let dest = 0,
        changed = false;
      for (const chunk of chunks) {
        const { box, start, end } = chunk;
        const visible =
          frustum.intersectsBox(box) ||
          (mirror && reflected.intersectsBox(box));
        if (chunk.visible !== visible) changed = true;
        chunk.visible = visible;
        if (!visible) continue;
        if (changed) {
          mesh.instanceMatrix.array.set(
            matrices.subarray(start * 16, end * 16),
            dest * 16,
          );
          mesh.instanceColor.array.set(
            rgb.subarray(start * 3, end * 3),
            dest * 3,
          );
        }
        dest += end - start;
      }
      mesh.count = dest;
      mesh.visible = dest !== 0;
      if (changed && dest) {
        for (const attribute of [mesh.instanceMatrix, mesh.instanceColor]) {
          attribute.clearUpdateRanges();
          attribute.addUpdateRange(0, dest * attribute.itemSize);
          attribute.needsUpdate = true;
        }
      }
    }
  }
  return { add, update };
}
