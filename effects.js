import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// Only imported by the Medium and High paths.
export function createEffects(renderer, scene, camera, wet) {
  const floor = new T.PlaneGeometry(55, 50);
  let mirror, composer, bloom, lens;
  mirror = new Reflector(floor, {
    multisample: 0,
    textureWidth: 1,
    textureHeight: 1,
  });
  mirror.rotation.x = -Math.PI / 2;
  const m = mirror.material;
  m.transparent = true;
  m.depthWrite = false;
  m.uniforms.grain = { value: wet.normalMap };
  m.fragmentShader =
    "uniform sampler2D grain;\n" +
    m.fragmentShader
      .replace(
        "vec4 base = texture2DProj( tDiffuse, vUv );",
        `vec2 ripple=texture2D(grain,vUv.xy/vUv.w*vec2(6.,3.)).rg-.5;
     vec4 base=texture2D(tDiffuse,vUv.xy/vUv.w+ripple*vec2(.036,.09));`,
      )
      .replace(
        "vec4( blendOverlay( base.rgb, color ), 1.0 )",
        "vec4(base.rgb,.43+ripple.x)",
      );

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  // Depth comes from the existing scene render. Blur distant highlights
  // during camera moves without rendering another depth-only scene.
  const depthTarget = composer.renderTarget2;
  composer.readBuffer = depthTarget;
  composer.writeBuffer = composer.renderTarget1;
  depthTarget.depthTexture = new T.DepthTexture(
    depthTarget.width,
    depthTarget.height,
  );
  lens = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      zMap: { value: null },
      focus: { value: 16 },
      power: { value: 0 },
      aspect: { value: 1 },
    },
    vertexShader:
      "varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse,zMap;uniform float focus,power,aspect;varying vec2 v;
       void main(){
         float z=13./(130.-texture2D(zMap,v).r*129.9);
         vec2 d=vec2(1./aspect,1.)*power*smoothstep(1.,8.,abs(focus-z));
         vec4 col=texture2D(tDiffuse,v)*2.;
         for(int i=0;i<6;i++){
          float a=float(i)*1.0472;
          col+=texture2D(tDiffuse,v+d*vec2(cos(a),sin(a)));
         }
         gl_FragColor=col*.125;
       }`,
  });
  lens.uniforms.zMap.value = depthTarget.depthTexture;
  composer.addPass(lens);
  bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.255, 0.23, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  scene.add(mirror);
  return {
    resize(w, h, dpr) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      mirror
        .getRenderTarget()
        .setSize(Math.ceil(w * dpr * 0.5), Math.ceil(h * dpr * 0.5));
    },
    render(dt, transition, reduced, aim) {
      composer.readBuffer = composer.renderTarget2;
      composer.writeBuffer = composer.renderTarget1;
      lens.enabled = !reduced && transition > 0;
      lens.uniforms.focus.value = camera.position.distanceTo(aim);
      lens.uniforms.aspect.value = camera.aspect;
      lens.uniforms.power.value = 0.003 * Math.sin(transition * Math.PI);
      composer.render(dt);
    },
    dispose() {
      scene.remove(mirror);
      mirror.dispose();
      composer.passes.forEach((p) => p.dispose());
      composer.dispose();

      floor.dispose();
    },
  };
}
