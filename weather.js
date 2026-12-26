import * as T from "three";

// One shared clock, independent of the camera and the quality tier.
const wind = { value: 0 };
export function canopy() {
  const foliage = new T.MeshStandardMaterial({ color: 0x3c594f });
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = wind;
    shader.vertexShader =
      "uniform float breeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      vec3 anchor=instanceMatrix[3].xyz;
      float wave=breeze*1.4+anchor.x*.84+anchor.z;
      transformed.x += max(position.y,0.)*(.24*sin(wave)+.12*sin(2.3*wave));
    `,
      );
  };
  return foliage;
}

export function rainGlass() {
  return new T.ShaderMaterial({
    uniforms: { clock: wind },
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;}`,
    fragmentShader: `varying vec2 v;uniform float clock;
    void main(){
      float seed=fract(sin(floor(v.x*33.0)*17.37)*435.2);
      float y=fract(v.y+clock*(.09+.16*seed)+seed*4.);
      float x=fract(v.x*33.)-.5+.07*sin(v.y*18.+seed*9.);
      float streak=(1.-smoothstep(.0,.028,abs(x)))*(1.-smoothstep(.0,.36,y));
      float head=1.-smoothstep(.01,.105,length(vec2(x,(y-.01)*20.)));
      float shine=pow(max(0.,1.-abs(v.x-v.y*.33-.2)*3.),4.);
      gl_FragColor=vec4(.46,.61,.74,.035+.068*shine+step(.32,seed)*(.18*streak+.3*head));
    }`,
  });
}

// Static building details are instanced. Drops fall from the gutter in one
// draw, with a different phase per edge and a quadratic fall.
export function surroundings({
  scene,
  batch,
  box,
  plane,
  metal,
  slate,
  glow,
  halo,
  stations,
}) {
  const rails = [],
    slats = [],
    vents = [],
    panes = [],
    lamps = [],
    drains = [];
  for (const x of [-8, -4.65, 0, 4.65, 8]) {
    for (const sign of [-1, 1])
      rails.push([x + sign * 0.68, 1.83, -5.22, 0.055, 3.6, 0.11]);
    panes.push([x, 1.81, -5.12, 1.36, 3.58, 1]);
    vents.push([x, 3.89, -5.7, 1.5, 0.58, 1.04]);
    for (let j = 0; j < 7; j++)
      slats.push([x, 3.68 + j * 0.07, -5.15, 1.37, 0.026, 0.07]);
    lamps.push([x, 3.56, -5.13, 1.23, 0.035, 0.035]);
    for (let i = 0; i < 4; i++)
      rails.push([x - 0.35 + i * 0.23, 4.59, -5.72, 0.055, 0.96, 0.06]);
    for (let i = 0; i < 6; i++)
      drains.push([x - 0.6 + i * 0.24, 4.93, -4.91, 0.013, 0.13, 0.012]);
  }
  for (let i = 0; i < 4; i++)
    rails.push([0, 4.75 + i * 0.11, -5.71, 18, 0.058, 0.065]);
  vents.push([0, 5.12, -5.5, 18.6, 0.18, 1.2]);
  rails.push([0, 5.01, -4.91, 18.6, 0.1, 0.08]);
  for (const x of [-9.1, 9.1]) {
    rails.push([x, 2.5, -5.6, 0.16, 5, 0.17]);
    for (let i = 0; i < 8; i++)
      slats.push([x, 3.94 + i * 0.13, -5.48, 0.43, 0.05, 0.08]);
  }
  batch(box, metal, rails, 4);
  batch(box, slate, vents, 5);
  batch(box, metal, slats, 5);
  batch(plane, rainGlass(), panes, 4);
  batch(box, glow(0xffcd99, 1.6), lamps);
  const fall = new T.MeshBasicMaterial({
    color: 0xdce5f0,
    opacity: 0.38,
    transparent: true,
    depthWrite: false,
  });
  fall.onBeforeCompile = (s) => {
    s.uniforms.clock = wind;
    s.vertexShader =
      "uniform float clock;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      float t=fract(clock*.61+instanceMatrix[3].x*18.37);
      transformed.y-=t*t*44.;
    `,
      );
  };
  batch(box, fall, drains);
  const shadows = new T.InstancedMesh(
    plane,
    new T.MeshBasicMaterial({
      map: halo,
      color: 0x020307,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    }),
    stations.length + 5,
  );
  const temp = new T.Object3D();
  temp.rotation.x = -Math.PI / 2;
  function resize() {
    const place = (i, x, z, w, d) => {
      temp.position.set(x, 0.003, z);
      temp.scale.set(w, d, 1);
      temp.updateMatrix();
      shadows.setMatrixAt(i, temp.matrix);
    };
    stations.forEach((st, i) =>
      place(i, st.position.x, st.position.z, 6.4 * st.scale.x, 6 * st.scale.x),
    );
    [-8, -4.65, 0, 4.65, 8].forEach((x, i) => place(i + 4, x, -5.9, 4, 3.4));
    shadows.instanceMatrix.needsUpdate = true;
    shadows.computeBoundingSphere();
  }
  scene.add(shadows);
  return { resize, animate: (t) => (wind.value = t) };
}
