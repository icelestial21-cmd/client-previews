// Jamaica Squash preview: a double-yellow-dot squash ball under studio light, with orbiting silver court lines.
import { THREE, stage, cssColor } from "./core.js";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
export function mountSquash(el) {
  return stage(el, function (ctx) {
    var scene = ctx.scene, camera = ctx.camera, renderer = ctx.renderer;
    var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    camera.position.set(0, 0, 6);
    var gold = cssColor("--gold", "#f2b705");
    var g = new THREE.Group(); scene.add(g);
    var ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ color: 0x0c0c0d, roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.4 }));
    g.add(ball);
    function dot(lat, lon) {
      var d = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16), new THREE.MeshStandardMaterial({ color: gold, roughness: 0.5, emissive: gold, emissiveIntensity: 0.15 }));
      d.scale.set(1, 1, 0.12); var v = new THREE.Vector3().setFromSphericalCoords(1.01, lat, lon); d.position.copy(v); d.lookAt(v.clone().multiplyScalar(2)); ball.add(d);
    }
    dot(1.3, -0.25); dot(1.3, 0.25);
    var lines = new THREE.Group(); g.add(lines);
    [[2.2, 0.0], [2.7, 0.9], [3.2, 1.9]].forEach(function (r, i) {
      var c = new THREE.Mesh(new THREE.TorusGeometry(r[0], 0.006, 6, 200), new THREE.MeshBasicMaterial({ color: i === 0 ? gold : 0xbfc4c9, transparent: true, opacity: i === 0 ? 0.9 : 0.35 }));
      c.rotation.x = Math.PI / 2.3; c.rotation.y = r[1]; lines.add(c);
    });
    scene.add(new THREE.AmbientLight(0xffffff, 0.2)); var k = new THREE.DirectionalLight(0xffffff, 2.2); k.position.set(-3, 4, 4); scene.add(k); var r2 = new THREE.DirectionalLight(gold, 0.9); r2.position.set(4, -2, 2); scene.add(r2);
    return { update: function (t, ptr) {
      ball.rotation.y = t * 0.6; ball.rotation.x = Math.sin(t * 0.4) * 0.3;
      g.rotation.y = ptr.x * 0.3; g.rotation.x = -ptr.y * 0.2; lines.rotation.z = t * 0.08;
      ball.position.y = Math.sin(t * 1.1) * 0.12;
    } };
  });
}
