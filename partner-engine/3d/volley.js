// Jamaica Volleyball preview: a spinning volleyball (three-panel stripes per cube face) with soft shadow.
import { THREE, stage, cssColor } from "./core.js";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
export function mountVolley(el) {
  return stage(el, function (ctx) {
    var scene = ctx.scene, camera = ctx.camera, renderer = ctx.renderer;
    var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    camera.position.set(0, 0.15, 5.4);
    var c1 = cssColor("--yellow", "#ffd100"), c2 = cssColor("--green", "#0b9444"), c3 = new THREE.Color("#fbfaf4"), seam = new THREE.Color("#1a1a14");
    var geo = new THREE.SphereGeometry(1, ctx.lite ? 96 : 160, ctx.lite ? 64 : 110), p = geo.getAttribute("position"), cols = [], v = new THREE.Vector3();
    var pal = [c3, c1, c2];
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z), u, face;
      if (ax >= ay && ax >= az) { face = 0; u = v.x > 0 ? v.y / ax : v.z / ax; }
      else if (ay >= az) { face = 1; u = v.y > 0 ? v.z / ay : v.x / ay; }
      else { face = 2; u = v.z > 0 ? v.x / az : v.y / az; }
      var band = Math.min(2, Math.floor((u + 1) / 2 * 3)), frac = ((u + 1) / 2 * 3) % 1;
      var edgeU = Math.min(frac, 1 - frac), edgeF = Math.min(1 - ax, 1 - ay, 1 - az, Math.abs(ax - ay), Math.abs(ay - az), Math.abs(ax - az));
      var c = pal[(band + face) % 3].clone();
      if (edgeU < 0.035 && band >= 0) c.lerp(seam, 0.55);
      if (Math.abs(Math.max(ax, ay, az) - [ax, ay, az].sort(function (a, b) { return b - a; })[1]) < 0.025) c.lerp(seam, 0.7);
      cols.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    var ball = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 }));
    ball.scale.setScalar(1.35); scene.add(ball);
    var sh = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = -1.75; sh.scale.set(1.1, 1.1, 1); scene.add(sh);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x556644, 0.9)); var d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(3, 4, 5); scene.add(d);
    return { update: function (t, ptr) {
      ball.rotation.y = t * 0.9; ball.rotation.x = 0.35 + Math.sin(t * 0.6) * 0.15 + ptr.y * 0.2; ball.rotation.z = ptr.x * 0.25;
      ball.position.y = Math.abs(Math.sin(t * 1.4)) * 0.35 - 0.1; var s = 1.15 - ball.position.y * 0.4; sh.scale.set(s, s, 1); sh.material.opacity = 0.22 - ball.position.y * 0.15;
    } };
  });
}
