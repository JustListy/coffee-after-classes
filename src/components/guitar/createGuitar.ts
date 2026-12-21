import {
  BoxGeometry, CanvasTexture, CylinderGeometry, Euler, ExtrudeGeometry, Group,
  Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry,
  Quaternion, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry, Vector3,
} from 'three';
import type { BufferGeometry, Material, Texture } from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
const nutY = 3.07;
const bridgeY = -2.72;
const fretboardEnd = -1.13;

function bodyOutline() {
  const shape = new Shape();
  shape.moveTo(0, -4.17);
  shape.bezierCurveTo(0.82, -4.19, 1.49, -3.92, 1.49, -3.20);
  shape.bezierCurveTo(1.49, -2.49, 1.08, -2.00, 1.14, -1.52);
  shape.bezierCurveTo(1.17, -1.18, 1.48, -0.89, 1.39, -0.53);
  shape.bezierCurveTo(1.34, -0.24, 1.14, -0.11, 0.96, -0.35);
  shape.bezierCurveTo(0.78, -0.60, 0.78, -0.98, 0.48, -1.14);
  shape.quadraticCurveTo(0.37, -1.20, 0.23, -1.16);
  shape.lineTo(-0.25, -1.05);
  shape.bezierCurveTo(-0.63, -0.98, -0.84, -0.56, -0.92, -0.05);
  shape.bezierCurveTo(-0.95, 0.17, -1.11, 0.22, -1.28, 0.10);
  shape.bezierCurveTo(-1.54, -0.10, -1.44, -0.94, -1.26, -1.43);
  shape.bezierCurveTo(-1.08, -1.99, -1.49, -2.52, -1.52, -3.14);
  shape.bezierCurveTo(-1.54, -3.91, -0.79, -4.17, 0, -4.17);
  shape.closePath();
  return shape;
}

function guardOutline() {
  const shape = new Shape();
  shape.moveTo(-0.43, -1.17);
  shape.quadraticCurveTo(-0.53, -1.02, -0.48, -0.89);
  shape.quadraticCurveTo(-0.46, -0.81, -0.35, -0.86);
  shape.lineTo(-0.24, -1.12);
  shape.lineTo(0.26, -1.12);
  shape.bezierCurveTo(0.64, -1.22, 0.81, -0.87, 0.99, -0.51);
  shape.quadraticCurveTo(1.12, -0.34, 1.15, -0.59);
  shape.bezierCurveTo(1.25, -1.01, 0.97, -1.42, 0.94, -1.75);
  shape.bezierCurveTo(0.85, -2.11, 1.01, -2.64, 1.08, -3.08);
  shape.quadraticCurveTo(1.16, -3.38, 1.01, -3.38);
  shape.quadraticCurveTo(0.89, -3.31, 0.63, -3.00);
  shape.quadraticCurveTo(0.40, -2.75, 0.03, -2.73);
  shape.bezierCurveTo(-0.49, -2.75, -0.79, -2.58, -0.73, -2.20);
  shape.lineTo(-0.43, -1.17);
  shape.closePath();
  return shape;
}

function headOutline() {
  const shape = new Shape();
  shape.moveTo(-0.17, 3.03);
  shape.quadraticCurveTo(-0.31, 3.15, -0.31, 3.34);
  shape.lineTo(-0.34, 4.22);
  shape.quadraticCurveTo(-0.36, 4.34, -0.23, 4.44);
  shape.lineTo(-0.02, 4.57);
  shape.quadraticCurveTo(0.08, 4.60, 0.16, 4.52);
  shape.lineTo(0.40, 4.30);
  shape.lineTo(0.37, 3.48);
  shape.quadraticCurveTo(0.30, 3.27, 0.18, 3.15);
  shape.lineTo(0.17, 3.03);
  shape.closePath();
  return shape;
}

function roundedRectangle(width: number, height: number, radius: number) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  shape.closePath();
  return shape;
}

function neckOutline() {
  const shape = new Shape();
  shape.moveTo(-0.265, fretboardEnd);
  shape.lineTo(0.265, fretboardEnd);
  shape.lineTo(0.172, nutY);
  shape.lineTo(-0.172, nutY);
  shape.closePath();
  return shape;
}

function makeWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#cfae86';
  context.fillRect(0, 0, canvas.width, canvas.height);
  let seed = 42;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 360; i++) {
    const x = random() * 256;
    const drift = (random() - 0.5) * 14;
    context.strokeStyle = i % 3 === 0 ? `rgba(255,242,210,${random() * .22})` : `rgba(89,54,26,${random() * .18})`;
    context.lineWidth = random() * 1.3 + .2;
    context.beginPath();
    context.moveTo(x, 0);
    context.bezierCurveTo(x + drift, 164, x - drift, 338, x, 512);
    context.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(1.2, .22);
  return texture;
}

function makeBrandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.fillStyle = '#202020';
  context.font = 'italic bold 112px Georgia, serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('Palker', 256, 76, 480);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createGuitar() {
  const group = new Group();
  const parts = new Map<Material, BufferGeometry[]>();
  const woodTexture = makeWoodTexture();
  const brandTexture = makeBrandTexture();

  const cream = new MeshPhysicalMaterial({ color: '#d8c39d', roughness: .24, metalness: .035, clearcoat: .83, clearcoatRoughness: .18 });
  const white = new MeshPhysicalMaterial({ color: '#e8e8e0', roughness: .37, metalness: .02, clearcoat: .28 });
  const wood = new MeshStandardMaterial({ color: woodTexture ? '#ffffff' : '#d0aa82', map: woodTexture, roughness: .43 });
  const black = new MeshStandardMaterial({ color: '#101013', roughness: .43, metalness: .13 });
  const blackMetal = new MeshStandardMaterial({ color: '#252529', roughness: .28, metalness: .83 });
  const steel = new MeshStandardMaterial({ color: '#bfc3c6', roughness: .31, metalness: .88 });
  const fabric = new MeshStandardMaterial({ color: '#151515', roughness: .96 });
  const bright = new MeshStandardMaterial({ color: '#d0d1c9', roughness: .67 });
  const charmGreen = new MeshStandardMaterial({ color: '#7d8848', roughness: .83 });
  const charmGrey = new MeshStandardMaterial({ color: '#9b9491', roughness: .9 });
  const charmRed = new MeshStandardMaterial({ color: '#924b48', roughness: .8 });
  const brand = new MeshStandardMaterial({ map: brandTexture, transparent: true, alphaTest: .15, roughness: .62, depthWrite: false });

  function part(geometry: BufferGeometry, material: Material, position: Point, rotation: Point = [0, 0, 0], quaternion?: Quaternion) {
    const matrix = new Matrix4().compose(
      new Vector3(...position),
      quaternion ?? new Quaternion().setFromEuler(new Euler(...rotation)),
      new Vector3(1, 1, 1),
    );
    geometry.applyMatrix4(matrix);
    const normalized = geometry.index ? geometry.toNonIndexed() : geometry;
    if (normalized !== geometry) geometry.dispose();
    const list = parts.get(material) ?? [];
    list.push(normalized);
    parts.set(material, list);
  }

  function extrude(shape: Shape, depth: number, bevel: number, material: Material, position: Point, rotation: Point = [0, 0, 0]) {
    const geometry = new ExtrudeGeometry(shape, {
      depth,
      steps: 1,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: material === cream ? 6 : 3,
      curveSegments: material === cream ? 32 : 16,
    });
    const rounded = material === cream || material === wood ? toCreasedNormals(geometry, Math.PI / 3) : geometry;
    if (rounded !== geometry) geometry.dispose();
    part(rounded, material, position, rotation);
  }

  function block(width: number, height: number, depth: number, material: Material, position: Point, rotation: Point = [0, 0, 0]) {
    part(new BoxGeometry(width, height, depth), material, position, rotation);
  }

  function rod(start: Point, end: Point, radius: number, material: Material, segments = 8) {
    const from = new Vector3(...start);
    const to = new Vector3(...end);
    const direction = to.clone().sub(from);
    const orientation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize());
    part(new CylinderGeometry(radius, radius, direction.length(), segments), material,
      from.add(to).multiplyScalar(.5).toArray(), [0, 0, 0], orientation);
  }

  function disc(x: number, y: number, z: number, radius: number, depth: number, material: Material) {
    rod([x, y, z - depth / 2], [x, y, z + depth / 2], radius, material, 18);
  }

  function screw(x: number, y: number, z: number, radius = .023) {
    disc(x, y, z, radius, .024, blackMetal);
    block(radius * 1.2, .006, .005, steel, [x, y, z + .013], [0, 0, .65]);
  }

  function ring(x: number, y: number, z: number, radius: number, material: Material, rotation: Point = [0, 0, 0]) {
    part(new TorusGeometry(radius, radius * .19, 6, 18), material, [x, y, z], rotation);
  }

  extrude(bodyOutline(), .39, .061, cream, [0, 0, -.205]);
  extrude(guardOutline(), .014, .009, black, [0, 0, .250]);
  extrude(guardOutline(), .014, .003, white, [0, 0, .268]);

  // Гриф и накладка имеют общий плавный конус; лады рассчитаны по равномерной темперации.
  extrude(neckOutline(), .215, .028, wood, [0, 0, .009]);
  extrude(neckOutline(), .047, .008, wood, [0, 0, .275]);
  extrude(headOutline(), .167, .025, wood, [0, 0, .023]);
  extrude(roundedRectangle(.345, .065, .012), .035, .007, bright, [0, nutY - .01, .328]);

  const scale = nutY - bridgeY;
  const fretY = (fret: number) => nutY - scale * (1 - 2 ** (-fret / 12));
  const fretWidth = (y: number) => .345 + ((nutY - y) / (nutY - fretboardEnd)) * .185;
  for (let fret = 1; fret <= 22; fret++) {
    const y = fretY(fret);
    const halfWidth = fretWidth(y) / 2;
    rod([-halfWidth, y, .332], [halfWidth, y, .332], .013, steel, 8);
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21].includes(fret)) {
      const markerY = (fretY(fret - 1) + y) / 2;
      if (fret === 12) {
        disc(-.105, markerY, .331, .026, .008, black);
        disc(.105, markerY, .331, .026, .008, black);
      } else disc(fret < 12 ? -.105 : .105, markerY, .331, .026, .008, black);
    }
  }

  // Два закрытых чёрных хамбакера с монтажными ушками.
  for (const y of [-1.43, -2.32]) {
    extrude(roundedRectangle(.74, .40, .05), .040, .012, blackMetal, [0, y, .282]);
    extrude(roundedRectangle(.65, .34, .034), .092, .015, black, [0, y, .310]);
    for (const x of [-.40, .40]) screw(x, y, .292, .034);
  }

  extrude(roundedRectangle(.79, .50, .043), .050, .013, blackMetal, [0, -2.87, .258]);
  for (let string = 0; string < 6; string++) {
    const x = (string - 2.5) * .096;
    block(.084, .27, .075, blackMetal, [x, -2.82, .338]);
    disc(x, -3.03, .325, .022, .013, steel);
    rod([x, -3.07, .331], [x, bridgeY, .371], .010, blackMetal);
    // Струны идут от седел через верхний порожек.
    const nutX = (string - 2.5) * .050;
    const tunerY = 3.28 + string * .204;
    const radius = .0068 - string * .00065;
    rod([x, -2.99, .366], [x, bridgeY, .414], radius, steel, 6);
    rod([x, bridgeY, .414], [nutX, nutY, .375], radius, steel, 6);
    rod([nutX, nutY, .375], [-.18, tunerY, .267], radius, steel, 6);
  }

  // Единственная ручка громкости, переключатель и наклонный выходной разъём.
  disc(.64, -2.47, .316, .177, .06, blackMetal);
  disc(.64, -2.47, .368, .145, .12, black);
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8;
    const x = .64 + Math.cos(angle) * .124;
    const y = -2.47 + Math.sin(angle) * .124;
    disc(x, y, .432, .008, .006, bright);
  }
  extrude(roundedRectangle(.045, .31, .019), .007, .003, black, [.89, -2.88, .285], [0, 0, .37]);
  rod([.93, -2.94, .298], [.83, -2.78, .415], .015, steel);
  extrude(roundedRectangle(.075, .112, .025), .043, .01, black, [.82, -2.76, .415], [0, 0, .37]);

  const jack = new Shape();
  jack.absellipse(0, 0, .18, .37, 0, Math.PI * 2, false, 0);
  extrude(jack, .026, .012, blackMetal, [.80, -3.57, .245], [0, 0, .42]);
  ring(.80, -3.57, .283, .064, steel);
  disc(.80, -3.57, .284, .045, .007, black);
  screw(.68, -3.83, .28, .018);
  screw(.92, -3.31, .28, .018);
  for (const [x, y] of [[-.46,-1.02],[.40,-1.12],[1.12,-.63],[.97,-1.55],[.92,-2.18],[1.01,-3.26],[.31,-2.88],[-.60,-2.53],[-.59,-1.92]]) screw(x,y,.285);

  // Шесть колков расположены в один ряд, с отдельными валами и лопастями.
  for (let tuner = 0; tuner < 6; tuner++) {
    const y = 3.28 + tuner * .204;
    disc(-.18, y, .223, .084, .045, blackMetal);
    disc(-.18, y, .266, .044, .085, black);
    rod([-.32, y, .06], [-.54, y, .06], .042, blackMetal, 12);
    extrude(roundedRectangle(.21, .13, .045), .080, .015, black,
      [-.51, y, .017], [0, 0, tuner % 2 ? -.13 : .13]);
    disc(-.20, y, -.025, .072, .06, blackMetal);
  }
  if (brandTexture) part(new PlaneGeometry(.96, .23), brand, [.19, 3.84, .219], [0, 0, Math.PI / 2]);

  // Демпфер, кольца и небольшой декоративный брелок.
  extrude(roundedRectangle(.47, .18, .059), .325, .032, fabric, [0, 3.02, .037], [0, 0, -.07]);
  ring(.295, 2.93, .15, .066, blackMetal, [0, .7, 0]);
  for (let link = 0; link < 4; link++) {
    ring(.36 + link * .023, 2.81 - link * .108, .155, .062, blackMetal, [0, link % 2 ? 1.05 : .18, -.15]);
  }
  const charm = new Shape();
  charm.moveTo(-.11, .13);
  charm.quadraticCurveTo(-.20, .05, -.14, -.08);
  charm.quadraticCurveTo(-.20, -.20, -.05, -.24);
  charm.quadraticCurveTo(.04, -.33, .15, -.22);
  charm.quadraticCurveTo(.24, -.11, .13, .04);
  charm.quadraticCurveTo(.18, .14, .06, .16);
  charm.quadraticCurveTo(-.02, .23, -.11, .13);
  charm.closePath();
  extrude(charm, .018, .013, charmGreen, [.43, 2.18, .105], [0, 0, -.22]);
  extrude(roundedRectangle(.145, .20, .055), .008, .012, charmGrey, [.43, 2.15, .137], [0, 0, -.36]);
  extrude(roundedRectangle(.115, .038, .012), .005, .004, charmRed, [.40, 2.22, .158], [0, 0, -.20]);

  // Крепление грифа и шесть втулок сквозного крепления струн на задней стороне.
  extrude(roundedRectangle(.60, .47, .065), .018, .008, black,
    [0, -1.08, -.267], [0, Math.PI, 0]);
  for (const x of [-.20, .20]) {
    for (const y of [-.91, -1.25]) disc(x, y, -.285, .038, .018, blackMetal);
  }
  for (let string = 0; string < 6; string++) {
    const x = (string - 2.5) * .111;
    disc(x, -2.94, -.27, .045, .019, blackMetal);
    disc(x, -2.94, -.282, .023, .007, black);
  }

  // Группируем статическую геометрию по материалам. Это уменьшает количество draw calls.
  for (const [material, geometries] of parts) {
    const merged = mergeGeometries(geometries);
    geometries.forEach((geometry) => geometry.dispose());
    if (merged) {
      const mesh = new Mesh(merged, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  }

  return group;
}

export function disposeGuitar(group: Group) {
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  group.traverse((item) => {
    if (item instanceof Mesh) {
      item.geometry.dispose();
      const materialList: Material[] = Array.isArray(item.material) ? item.material : [item.material];
      materialList.forEach((material) => materials.add(material));
    }
  });
  for (const material of materials) {
    if (material instanceof MeshStandardMaterial && material.map) textures.add(material.map);
    material.dispose();
  }
  textures.forEach((texture) => texture.dispose());
}
