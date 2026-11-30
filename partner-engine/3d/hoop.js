// Men's Netball Premiership preview: a lit netball ring with a hanging net, a turning ball and neon light trails.
import { THREE, stage, cssColor } from "./core.js";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
export function mountHoop(el) {
  return stage(el, function (ctx) {
    var scene = ctx.scene, camera = ctx.camera, renderer = ctx.renderer;
    var pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    camera.position.set(0, 0.3, 7);
    var lime = cssColor("--lime", "#39ff7a"), violet = cssColor("--violet", "#8b5cf6");
    var g = new THREE.Group(); scene.add(g);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 20, 120), new THREE.MeshStandardMaterial({ color: 0xdedede, metalness: 1, roughness: 0.25 }));
    rim.rotation.x = Math.PI / 2.25; rim.position.y = 0.9; g.add(rim);
    var glow = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.018, 8, 120), new THREE.MeshBasicMaterial({ color: lime }));
    glow.rotation.copy(rim.rotation); glow.position.copy(rim.position); g.add(glow);
    var pts = [], N = 16, rows = 6;
    for (var r = 0; r < rows; r++) for (var i = 0; i < N; i++) {
      var a0 = i / N * Math.PI * 2, a1 = (i + 0.5) / N * Math.PI * 2, R0 = 1.15 - r * 0.09, R1 = 1.15 - (r + 1) * 0.09, y0 = -r * 0.26, y1 = -(r + 1) * 0.26;
      pts.push(Math.cos(a0) * R0, y0, Math.sin(a0) * R0, Math.cos(a1) * R1, y1, Math.sin(a1) * R1);
      pts.push(Math.cos(a1 + Math.PI / N) * R0, y0, Math.sin(a1 + Math.PI / N) * R0, Math.cos(a1) * R1, y1, Math.sin(a1) * R1);
    }
    var ng = new THREE.BufferGeometry(); ng.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    var net = new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
    net.position.y = 0.9; net.rotation.x = rim.rotation.x - Math.PI / 2; g.add(net);
    var bg = new THREE.SphereGeometry(0.62, 64, 48), bp = bg.getAttribute("position"), bc = [], v = new THREE.Vector3();
    for (var k = 0; k < bp.count; k++) { v.fromBufferAttribute(bp, k).normalize(); var s = Math.abs(Math.sin(Math.atan2(v.z, v.x) * 3)) < 0.06 || Math.abs(v.y) < 0.03 ? 0.15 : 1; bc.push(s, s, s); }
    bg.setAttribute("color", new THREE.Float32BufferAttribute(bc, 3));
    var ball = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); ball.position.set(-1.45, -0.7, 0.6); g.add(ball);
    function trail(color, rx, ry, tilt, ph) {
      var cv = [], seg = 160; for (var j = 0; j <= seg; j++) { var t = j / seg * Math.PI * 2; cv.push(new THREE.Vector3(Math.cos(t) * rx, Math.sin(t) * ry, Math.sin(t * 2 + ph) * 0.4)); }
      var m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cv, true), 300, 0.012, 6, true), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85 }));
      m.rotation.z = tilt; return m;
    }
    var t1 = trail(lime, 2.15, 1.35, 0.35, 0), t2 = trail(violet, 1.85, 1.9, -0.5, 1.4); g.add(t1, t2);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35)); var d = new THREE.PointLight(lime, 18, 12); d.position.set(-2, 2, 3); scene.add(d); var d2 = new THREE.PointLight(violet, 14, 12); d2.position.set(3, -1, 2); scene.add(d2);
    return { update: function (t, ptr) {
      g.rotation.y = Math.sin(t * 0.3) * 0.35 + ptr.x * 0.25; g.rotation.x = ptr.y * 0.1;
      t1.rotation.y = t * 0.5; t2.rotation.y = -t * 0.35; ball.rotation.y = t * 1.2; ball.rotation.x = t * 0.4;
      ball.position.y = -0.7 + Math.sin(t * 1.3) * 0.2; net.rotation.y = Math.sin(t * 2) * 0.04;
    } };
  });
}
