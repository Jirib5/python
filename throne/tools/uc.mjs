// 3B motoru (three.js, MIT) yalnız kullandığımız parçalarıyla tek dosyaya indirir: www/js/uc/three.js
// Kullanım: npm install && npm run uc   (yalnız three sürümü ya da aşağıdaki liste değişince gerekir)
import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";
const KOK = new URL("../", import.meta.url).pathname, CIK = KOK + "www/js/uc/three.js";
const AL = ["WebGLRenderer", "Scene", "PerspectiveCamera", "OrthographicCamera", "Mesh", "Points", "Group", "InstancedMesh", "BufferGeometry", "InstancedBufferGeometry", "BufferAttribute", "InstancedBufferAttribute", "MeshLambertMaterial", "MeshBasicMaterial", "MeshPhongMaterial", "MeshDepthMaterial", "ShaderMaterial",
  "DirectionalLight", "HemisphereLight", "Fog", "Color", "Vector2", "Vector3", "Vector4", "Matrix4", "Quaternion", "Euler", "Raycaster", "Plane", "DataTexture", "CanvasTexture", "DataUtils", "Object3D",
  "CylinderGeometry", "ConeGeometry", "SphereGeometry", "IcosahedronGeometry", "BoxGeometry", "PlaneGeometry", "LatheGeometry", "TorusGeometry", "CircleGeometry", "ExtrudeGeometry", "Shape",
  "RedFormat", "HalfFloatType", "LinearFilter", "LinearMipmapLinearFilter", "RepeatWrapping", "MirroredRepeatWrapping", "ClampToEdgeWrapping", "SRGBColorSpace", "LinearSRGBColorSpace", "NoColorSpace", "ACESFilmicToneMapping", "PCFShadowMap", "BackSide", "DoubleSide", "AdditiveBlending", "RGBADepthPacking", "DynamicDrawUsage"];
const surum = JSON.parse(await readFile(KOK + "node_modules/three/package.json", "utf8")).version, hak = (await readFile(KOK + "node_modules/three/LICENSE", "utf8")).trim();
await build({ stdin: { contents: `export { ${AL.join(", ")} } from "three";`, resolveDir: KOK }, outfile: CIK, bundle: true, minify: true, format: "esm", target: "es2022", charset: "utf8", legalComments: "none", logLevel: "warning" });
await writeFile(CIK, `/*! three.js ${surum} (yalnız kullanılan parçalar)\n${hak}\n*/\n` + await readFile(CIK, "utf8"));
console.log("uc/three.js hazır:", surum, Math.round((await readFile(CIK)).length / 1000), "kB");
