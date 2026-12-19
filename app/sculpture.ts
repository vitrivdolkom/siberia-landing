import {
  Curve,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

// A trefoil, with three alternating overpasses and a polished metallic finish.
class Knot extends Curve<Vector3> {
  constructor() {
    super();
  }
  getPoint(u: number, p = new Vector3()) {
    const t = Math.PI * 2 * u;
    return p.set(
      Math.sin(t) + 2 * Math.sin(2 * t),
      Math.cos(t) - 2 * Math.cos(2 * t),
      -1.13 * Math.sin(3 * t),
    );
  }
}

export function sculpture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setSize(540, 540, false);
  const camera = new OrthographicCamera(-4.1, 4.1, 4.1, -4.1, 0.1, 30);
  camera.position.z = 10;
  const scene = new Scene();
  const geometry = new TubeGeometry(new Knot(), 320, 0.68, 56, true);
  const material = new ShaderMaterial({
    vertexShader: `
      varying vec3 n;
      varying vec3 p;
      void main() {
        n=normalMatrix*normal;
        p=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying vec3 p;
      float band(float value,float width) {return exp(-value*value/(width*width));}
      void main() {
        vec3 normal=normalize(n);
        vec3 r=reflect(vec3(0.,0.,-1.),normal);
        float stripe=r.y+.28*r.x+.16*sin(3.*r.z+.5*p.y);
        float shade=.44+.4*r.y+.12*r.x;
        vec3 color=mix(vec3(.012,.022,.21),vec3(.12,.35,1.35),shade);
        color+=vec3(.08,.13,.46)*band(stripe-.15,.4);
        color*=1.-.77*band(stripe+.18,.14);
        color+=vec3(.8,.93,1.)*(.8*band(stripe-.58,.105)+.7*band(stripe+.66,.038));
        color+=vec3(.38,.65,1.)*band(stripe+.74,.15);
        color+=vec3(.7,.84,1.)*pow(max(0.,dot(r,normalize(vec3(-.8,.3,.5)))),14.);
        color+=vec3(.37,.55,.91)*pow(1.-abs(normal.z),3.);
        color*=.72+.28*smoothstep(-1.1,.65,p.z);
        gl_FragColor=vec4(color,1.);
      }`,
  });
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  return {
    draw(t: number, x: number, y: number, scroll: number) {
      mesh.rotation.set(
        0.24 + 0.29 * Math.sin(t * 0.63) + y * 0.48 + scroll * 2.6,
        -0.18 + 0.34 * Math.sin(t * 0.45) + x * 0.62,
        0.44 + t * 0.18 + scroll * 2.4,
      );
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
