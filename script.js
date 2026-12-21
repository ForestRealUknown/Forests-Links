const BIO = "Write your bio here.";

const LINKS = {
  Discord: "https://discord.com",
  TikTok: "https://www.tiktok.com",
  YouTube: "https://www.youtube.com",
  Roblox: "https://www.roblox.com",
};

const $ = (id) => document.getElementById(id);
$("bio").textContent = BIO;

for (const [name, level] of [["Python", 99], ["JavaScript", 70], ["C++", 60], ["HTML", 20]]) {
  $("skills").insertAdjacentHTML("beforeend", `
    <div class="row"><span>${name}</span><span>${level}%</span></div>
    <div class="bar"><i style="width:${level}%"></i></div>`);
}

for (const [name, url] of Object.entries(LINKS)) {
  const link = Object.assign(document.createElement("a"), { href: url, textContent: name, target: "_blank", rel: "noopener" });
  $("socials").append(link);
}

const FORESTIFY_APP_ID = "1573649325693870130";
const GIST_ID = "";

function showSongs(songs) {
  $("songs").replaceChildren(...songs.map((song) => {
    const row = document.createElement("div");
    const text = document.createElement("div");
    const title = Object.assign(document.createElement("b"), { textContent: song.title });
    const artist = Object.assign(document.createElement("div"), { textContent: song.artist, className: "mute" });
    row.className = "song";
    text.append(title, artist);
    row.append(text);
    return row;
  }));
}

const NOTHING = "Rn Forest isnt listening to music";

function showNothing() {
  $("status").textContent = NOTHING;
  showSongs([]);
}

async function checkSong() {
  if (!GIST_ID) return;
  try {
    const gist = await (await fetch("https://api.github.com/gists/" + GIST_ID)).json();
    const now = JSON.parse(gist.files["now.json"].content);
    if (now.appId !== FORESTIFY_APP_ID || !now.song || !now.playing) return showNothing();
    $("status").textContent = "Playing now on Forestify";
    showSongs([{ title: now.song, artist: "" }]);
  } catch {
    showNothing();
  }
}

showNothing();
checkSong();
setInterval(checkSong, 90000);

const canvas = $("forest");
const ctx = canvas.getContext("2d");
const hand = $("hand");
const fingers = [...hand.querySelectorAll(".f")];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = { x: -999, y: -999, smoothX: -999, lean: 0, speed: 0 };
let width, height, sharpness, trees, deer, rabbits, burrows;
let lastTime = 0;

const random = (min, max) => min + Math.random() * (max - min);

function oval(x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

function line(points, thickness, color, pen = ctx) {
  pen.strokeStyle = color;
  pen.lineWidth = thickness;
  pen.lineCap = pen.lineJoin = "round";
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
}

function makePine(h, color, tipColor) {
  const image = document.createElement("canvas");
  const w = h * 0.55;
  image.width = w * sharpness;
  image.height = h * sharpness;
  const pen = image.getContext("2d");
  pen.scale(sharpness, sharpness);
  const mid = w / 2;

  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(mid, h * 0.02);
  pen.lineTo(mid + h * 0.016, h);
  pen.lineTo(mid - h * 0.016, h);
  pen.fill();
  for (let i = 0; i < 900; i++) {
    const y = random(h * 0.1, h);
    const x = mid + random(-1, 1) * (y / h) * h * 0.013;
    line([[x, y], [x + random(-0.8, 0.8), y + random(3, 11)]], random(0.4, 1.1), Math.random() < 0.3 ? tipColor : "#0b0f0c", pen);
  }

  const spray = (x0, y0, x1, y1, size) => {
    line([[x0, y0], [x1, y1]], 0.8, color, pen);
    const angle = Math.atan2(y1 - y0, x1 - x0);
    for (let t = 0; t <= 1; t += 0.09) {
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      for (const side of [-1, 1]) {
        const a = angle + side * random(0.5, 1.1);
        const n = size * (1 - t * 0.5) * random(0.6, 1.2);
        const needle = Math.random() < 0.16 ? tipColor : color;
        line([[x, y], [x + Math.cos(a) * n, y + Math.sin(a) * n + n * 0.3]], 0.55, needle, pen);
      }
    }
  };

  for (let y = h * 0.03; y < h * 0.93; y += h * random(0.01, 0.015)) {
    const reach = (y / h) * w * random(0.24, 0.47);
    for (const side of [-1, 1]) {
      const endX = mid + side * reach;
      const endY = y + reach * random(0.15, 0.4);
      line([[mid, y], [endX, endY]], Math.max(0.6, h * 0.0028 * (1 - reach / w)), color, pen);
      for (let t = 0.1; t <= 1; t += 0.11) {
        const x = mid + (endX - mid) * t;
        const by = y + (endY - y) * t;
        const length = h * 0.032 * (1 - t * 0.5);
        spray(x, by, x + side * length * random(0.5, 1), by + length * random(0.1, 0.8), h * 0.009);
      }
      spray(endX - side * 8, endY - 3, endX + side * 6, endY, h * 0.008);
    }
  }
  return { image, w, h };
}

function buildWorld() {
  width = innerWidth;
  height = innerHeight;
  sharpness = Math.min(Math.max(devicePixelRatio, 1.5), 2.5);
  canvas.width = width * sharpness;
  canvas.height = height * sharpness;

  trees = [];
  const layers = [
    ["#34564c", "#44685c", 0.55, 80],
    ["#1b332b", "#2c4b40", 0.78, 125],
    ["#06100c", "#152a21", 1.0, 200],
  ];
  layers.forEach(([color, tip, size, gap], depth) => {
    const kinds = [1, 2, 3].map(() => makePine(height * size, color, tip));
    for (let x = -40; x < width + 90; x += gap * random(0.7, 1.3)) {
      const pine = kinds[Math.floor(random(0, 3))];
      trees.push({ pine, depth, x, scale: random(0.7, 1.05), bend: 0, velocity: 0, phase: random(0, 7) });
    }
  });

  makeSoil();
  makeAnimals();
  makeSun();
  makeMolten();
  deer = { x: Math.max(100, width * 0.17), facing: 1, running: false };
  const edge = Math.min(120, width * 0.18);
  burrows = [[0.12, 0.42], [0.87, 0.47], [0.23, 0.77], [0.76, 0.75]].map(([across, depth]) =>
    ({ x: Math.max(edge, Math.min(width - edge, width * across)), depth }));

  rabbits = [0, 1, 2].map((at) => ({ at, next: at, t: 0, x: burrows[at].x, home: at * 2, facing: 1, running: false, size: 1.2 }));
}

function scare(animal, y, dt, { range, speed, left, right }) {
  const clamp = (x) => Math.max(left, Math.min(right, x));
  if (!animal.running && Math.hypot(mouse.x - animal.x, mouse.y - y) < range) {
    const away = mouse.x < animal.x ? 1 : -1;
    const distance = (right - left) * 0.6;
    let target = clamp(animal.x + away * distance);

    if (Math.abs(target - animal.x) < range) target = clamp(animal.x - away * distance);
    animal.target = target;
    animal.facing = target > animal.x ? 1 : -1;
    animal.running = true;
  }
  if (animal.running) {
    const step = speed * dt;
    if (Math.abs(animal.target - animal.x) <= step) {
      animal.x = animal.target;
      animal.running = false;
    } else {
      animal.x += animal.facing * step;
    }
  }
  animal.x = clamp(animal.x);
}

let art;

function sprite(x, y, w, h, paint) {
  const image = document.createElement("canvas");
  const detail = sharpness * 2;
  image.width = w * detail;
  image.height = h * detail;
  const pen = image.getContext("2d");
  pen.scale(detail, detail);
  pen.translate(-x, -y);
  paint(pen);
  return { image, x, y, w, h };
}
const place = (part) => ctx.drawImage(part.image, part.x, part.y, part.w, part.h);

function blob(pen, x, y, rx, ry, color, angle = 0) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  pen.fill();
}

function furry(pen, d, [top, middle, bottom], [x, y, w, h], flow = Math.PI, hairs = 2600) {
  const path = new Path2D(d);
  const shade = pen.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, top);
  shade.addColorStop(0.55, middle);
  shade.addColorStop(1, bottom);
  pen.fillStyle = shade;
  pen.fill(path);
  let placed = 0;
  for (let i = 0; i < hairs * 3 && placed < hairs; i++) {
    const px = random(x, x + w);
    const py = random(y, y + h);
    if (!pen.isPointInPath(path, px * pen.getTransform().a + pen.getTransform().e, py * pen.getTransform().d + pen.getTransform().f)) continue;
    placed++;
    const tone = (py - y) / h + random(-0.25, 0.25);
    const angle = flow + random(-0.3, 0.3);
    const color = Math.random() < 0.45 ? (tone < 0.5 ? middle : bottom) : (tone < 0.5 ? top : middle);
    line([[px, py], [px + Math.cos(angle) * 4, py + Math.sin(angle) * 4 + 1]], 0.45, color, pen);
  }
}

function eye(pen, x, y, r, tilt = 0) {
  pen.save();
  pen.translate(x, y);
  pen.rotate(tilt);
  blob(pen, 0, 0, r * 1.9, r * 1.35, "#e8cfaa55");
  const almond = new Path2D(`M${-r * 1.35} 0Q${-r * 0.2} ${-r * 1.25} ${r * 1.3} ${-r * 0.15}Q${r * 0.1} ${r} ${-r * 1.35} 0Z`);
  const iris = pen.createRadialGradient(0, r * 0.25, 0, 0, 0, r * 1.2);
  iris.addColorStop(0, "#4a2a14");
  iris.addColorStop(0.55, "#1c0e07");
  iris.addColorStop(1, "#070302");
  pen.fillStyle = iris;
  pen.fill(almond);
  pen.strokeStyle = "#1a0d06";
  pen.lineWidth = r * 0.22;
  pen.stroke(almond);
  blob(pen, r * 0.4, -r * 0.35, r * 0.24, r * 0.18, "#fffd", -0.4);
  blob(pen, -r * 0.45, r * 0.3, r * 0.4, r * 0.14, "#b9d8e855", 0.2);
  for (let i = 0; i < 6; i++) {
    const lx = -r * 0.7 + i * r * 0.34;
    line([[lx, -r * 0.7], [lx + r * 0.55, -r * 1.15]], 0.25, "#160a04", pen);
  }
  pen.restore();
}

function blink(x, y, r, color, time) {
  if (time % 4200 < 140) {
    blob(ctx, x, y, r * 1.45, r, color);
    line([[x - r * 1.3, y], [x, y + r * 0.4], [x + r * 1.3, y]], 0.7, "#2a160b");
  }
}

function tine(pen, [x0, y0], [cx, cy], [x1, y1], thick, base, tip) {
  let last = [x0, y0];
  for (let i = 1; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    const next = [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1];
    const w = thick * (1 - t * 0.82);
    line([last, next], w, t > 0.8 ? tip : base, pen);
    line([[last[0] - w * 0.2, last[1]], [next[0] - w * 0.2, next[1]]], w * 0.3, "#f3e2c055", pen);
    if (i % 3 === 0 && t < 0.6) blob(pen, next[0] + random(-w, w) / 3, next[1], 0.5, 0.8, "#3b291877");
    last = next;
  }
}

function antler(pen, offset, base, tip) {
  pen.save();
  pen.translate(offset, 0);
  tine(pen, [56, -136], [28, -160], [48, -190], 6, base, tip);
  tine(pen, [48, -190], [58, -204], [74, -202], 2.6, base, tip);
  tine(pen, [52, -143], [66, -146], [70, -163], 3.4, base, tip);
  tine(pen, [43, -160], [52, -170], [56, -184], 3, base, tip);
  tine(pen, [41, -171], [30, -176], [27, -192], 2.6, base, tip);
  blob(pen, 56, -135, 4.2, 2.2, base, -0.4);
  pen.restore();
}
function makeAnimals() {
  const coat = ["#7a4a28", "#b57a47", "#e6c9a2"];
  const rabbitFur = ["#9d8c7c", "#cbbcab", "#f4ede3"];
  art = {
    deerBody: sprite(-72, -116, 140, 78, (pen) => {
      furry(pen, "M-52-84C-48-104-20-97 4-95C24-97 36-106 48-100C60-84 52-60 32-53C8-57-14-50-34-53C-52-55-60-68-52-84Z", coat, [-60, -106, 120, 56], Math.PI, 4200);
      furry(pen, "M-50-86Q-70-96-66-76Q-60-64-50-70Z", ["#f4eadc", "#fff8ee", "#d9c6ab"], [-70, -96, 22, 32], 2, 250);
    }),
    deerHead: sprite(14, -212, 108, 172, (pen) => {
      antler(pen, 11, "#5d4630", "#a8936f");
      furry(pen, "M24-92C40-100 44-120 52-134L70-128C62-112 62-90 50-68Q36-64 24-92Z", coat, [24, -134, 46, 70], 1.9, 1700);
      furry(pen, "M50-136C60-143 72-136 79-126L93-117Q97-110 88-107L68-111C54-111 46-126 50-136Z", coat, [46, -142, 51, 35], 2.8, 900);
      furry(pen, "M52-134Q32-139 30-156Q49-154 59-137Z", ["#6e4123", "#a16b3f", "#c99a6e"], [30, -156, 30, 24], 3.9, 300);
      blob(pen, 43, -144, 10, 4, "#e8bfa5", 0.6);
      blob(pen, 91, -113, 4.5, 4, "#1d120c");
      blob(pen, 92, -115, 1.4, 1, "#fff7");
      line([[78, -110], [88, -109]], 0.8, "#3a2214", pen);
      eye(pen, 66, -126, 3, 0.25);
      antler(pen, 0, "#80603f", "#eadcbc");
    }),
    rabbitBody: sprite(-42, -46, 74, 54, (pen) => {
      furry(pen, "M-28-6C-34-28-14-42 6-35C20-30 24-12 16-2Q-6 4-28-6Z", rabbitFur, [-34, -42, 58, 46]);
      furry(pen, "M-26-18a9 9 0 1 0-.1 0ZM-27-27a8 8 0 1 1-.1 0Z", ["#fff", "#f7f3ee", "#ddd3c7"], [-36, -28, 20, 20], 3.6, 350);
      furry(pen, "M-20-20C-6-30 8-18 2-6Q-12 2-20-6Z", rabbitFur, [-22, -28, 28, 30], 2.4, 500);
      furry(pen, "M-16-4Q4-8 14-1Q10 5-14 3Z", rabbitFur, [-16, -8, 32, 13], 3.1, 200);
    }),
    rabbitHead: sprite(-6, -80, 50, 66, (pen) => {
      for (const [x, tilt] of [[9, -0.35], [20, 0.08]]) {
        pen.save();
        pen.translate(x, -38);
        pen.rotate(tilt);
        furry(pen, "M-4 0C-9-14-6-34 0-36C7-34 9-14 4 0Z", rabbitFur, [-9, -37, 18, 38], 4.7, 420);
        blob(pen, 0, -18, 2.4, 13, "#dfa19c");
        pen.restore();
      }
      furry(pen, "M3-30C6-46 28-47 34-34Q38-24 28-19Q10-14 3-30Z", rabbitFur, [2, -46, 37, 30], 2.9, 1000);
      eye(pen, 23, -33, 3.2, -0.1);
      blob(pen, 34, -28, 2, 1.6, "#c4716e");
      for (const dy of [-6, -1, 4]) line([[31, -25], [42, -25 + dy]], 0.3, "#fff", pen);
    }),
  };
}

function softShadow(x, y, size) {
  const shade = ctx.createRadialGradient(x, y, 0, x, y, size);
  shade.addColorStop(0, "#0008");
  shade.addColorStop(1, "#0000");
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.18);
  ctx.translate(-x, -y);
  blob(ctx, x, y, size, size, shade);
  ctx.restore();
}

const limbHairs = Array.from({ length: 170 }, () => [Math.random(), random(-1.15, 1.15), random(2, 4.5), Math.random()]);

function limbFur([x0, y0], [x1, y1], w0, w1, [dark, main, light]) {
  const length = Math.hypot(x1 - x0, y1 - y0) || 1;
  const dx = (x1 - x0) / length;
  const dy = (y1 - y0) / length;
  const count = Math.min(limbHairs.length, Math.round(length * (w0 + w1) * 0.55));
  for (let i = 0; i < count; i++) {
    const [t, side, size, shade] = limbHairs[i];
    const w = w0 + (w1 - w0) * t;
    const x = x0 + dx * length * t - dy * w * side;
    const y = y0 + dy * length * t + dx * w * side;
    const color = side < -0.35 ? light : side > 0.35 ? dark : shade < 0.5 ? main : shade < 0.75 ? dark : light;
    line([[x, y], [x + dx * size - dy * side * 0.9, y + dy * size + dx * side * 0.9]], 0.5, color);
  }
}

function taper([x0, y0], [x1, y1], w0, w1, color, bulge = 0) {
  const angle = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
  const nx = Math.cos(angle);
  const ny = Math.sin(angle);
  const mx = x0 + (x1 - x0) * 0.35;
  const my = y0 + (y1 - y0) * 0.35;
  const mid = (w0 + w1) / 2 + bulge;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0 + nx * w0, y0 + ny * w0);
  ctx.quadraticCurveTo(mx + nx * mid, my + ny * mid, x1 + nx * w1, y1 + ny * w1);
  ctx.lineTo(x1 - nx * w1, y1 - ny * w1);
  ctx.quadraticCurveTo(mx - nx * mid, my - ny * mid, x0 - nx * w0, y0 - ny * w0);
  ctx.fill();
  blob(ctx, x0, y0, w0, w0, color);
  blob(ctx, x1, y1, w1, w1, color);
}

function leg(hipX, hind, swing, lift, [dark, main, light]) {
  const hip = [hipX, -72];
  const foot = [hipX + swing + (hind ? -2 : 2), -5 - lift];
  const upper = hind ? [hipX + 7 + swing * 0.4, -53 - lift * 0.2] : [hipX + swing * 0.3, -54];
  const joint = hind ? [hipX - 10 + swing * 0.6, -33 - lift * 0.6] : [hipX + 2 + swing * 0.55 + lift * 0.4, -32 - lift * 0.7];
  const colors = [dark, main, light];
  const top = hind ? 11 : 8;
  taper(hip, upper, top, 5, main, hind ? 3 : 1);
  taper(upper, joint, 5, 2.8, main, 0.8);
  taper(joint, foot, 2.7, 1.8, main);
  limbFur(hip, upper, top + 1, 5, colors);
  limbFur(upper, joint, 5, 2.8, colors);
  limbFur(joint, foot, 2.8, 2, colors);
  line([[joint[0] + 1, joint[1] + 2], [foot[0] + 0.8, foot[1] - 3]], 0.9, light);
  ctx.fillStyle = "#1b100a";
  ctx.beginPath();
  ctx.moveTo(foot[0] - 2.2, foot[1]);
  ctx.lineTo(foot[0] + 2.2, foot[1] - 1);
  ctx.lineTo(foot[0] + 5.5, foot[1] + 5);
  ctx.lineTo(foot[0] - 2.5, foot[1] + 5);
  ctx.fill();
}

function drawDeer(y, time) {
  const stride = deer.running ? time / 70 : 0;
  const swing = (phase) => (deer.running ? Math.sin(stride + phase) * 18 : 0);
  const farCoat = ["#452a18", "#6a4127", "#8d6a4a"];
  const nearCoat = ["#764a2b", "#a96f40", "#d9b58a"];
  const lift = (phase) => (deer.running ? Math.max(0, Math.cos(stride + phase)) * 14 : 0);
  const jump = deer.running ? Math.abs(Math.sin(stride / 2)) * 18 : 0;
  const breathe = Math.sin(time / 700);
  const size = Math.min(1.35, width / 850 + 0.4);
  softShadow(deer.x, y, 75 * size);
  ctx.save();
  ctx.translate(deer.x, y - jump);
  ctx.scale(deer.facing * size, size);
  leg(-28, true, swing(0.6), lift(0.6), farCoat);
  leg(32, false, swing(Math.PI + 0.6), lift(Math.PI + 0.6), farCoat);
  place(art.deerBody);
  leg(-38, true, swing(0), lift(0), nearCoat);
  leg(26, false, swing(Math.PI), lift(Math.PI), nearCoat);
  ctx.translate(36, -82);
  ctx.rotate(deer.running ? 0.1 : Math.sin(time / 1300) * 0.05);
  ctx.translate(-36, 82 + breathe);
  place(art.deerHead);
  blink(66, -126, 3, "#a96f40", time);
  ctx.restore();
}

function drawRabbit(rabbit, y, time) {
  const hop = rabbit.running ? Math.abs(Math.sin(time / 90)) : 0;
  softShadow(rabbit.x, y, 42);
  ctx.save();
  ctx.translate(rabbit.x, y - hop * 24);
  ctx.scale(rabbit.facing * rabbit.size, rabbit.size);
  ctx.rotate(-hop * 0.15);
  place(art.rabbitBody);
  ctx.translate(12, -24);
  ctx.rotate(Math.sin(time / 600 + rabbit.home) * 0.05 + hop * 0.12);
  ctx.translate(-12, 24 + Math.sin(time / 250 + rabbit.home) * 0.5);
  place(art.rabbitHead);
  blink(23, -33, 3.2, "#cbbcab", time + rabbit.home * 7);
  ctx.restore();
}

function tunnel(a, b, groundY) {
  const [from, to] = [burrows[Math.min(a, b)], burrows[Math.max(a, b)]];
  const y0 = groundY + height * from.depth - 22;
  const y1 = groundY + height * to.depth - 22;
  const dip = (y0 + y1) / 2 + height * (a + b === 1 ? 0.2 : 0.07);
  return [[from.x, y0], [(from.x + to.x) / 2, dip], [to.x, y1]];
}

function pointOn([p0, c, p1], t) {
  return [0, 1].map((i) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * c[i] + t * t * p1[i]);
}

function drawWarren(groundY) {
  const room = Math.min(105, width * 0.15);
  for (const [color, wide] of [["#5a4130", 70], ["#24160f", 62], ["#0b0604", 52]]) {
    for (let a = 0; a < burrows.length; a++) {
      for (let b = a + 1; b < burrows.length; b++) {
        const [p0, c, p1] = tunnel(a, b, groundY);
        ctx.strokeStyle = color;
        ctx.lineWidth = wide;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(...p0);
        ctx.quadraticCurveTo(...c, ...p1);
        ctx.stroke();
      }
    }
    for (const burrow of burrows) {
      const y = groundY + height * burrow.depth - 22;
      oval(burrow.x, y, room + (wide - 52) / 2, 48 + (wide - 52) / 2, color);
    }
  }

  for (const burrow of burrows) {
    const y = groundY + height * burrow.depth + 20;
    for (let i = 0; i < 70; i++) {
      const x = burrow.x + Math.sin(i * 12.9) * room * 0.75;
      line([[x - 7, y + (i % 7)], [x + 7, y + ((i * 3) % 7)]], 1, i % 2 ? "#8c7442" : "#6b5630");
    }
  }
}

function moveRabbit(rabbit, groundY, dt) {
  const floor = (i) => groundY + height * burrows[i].depth + 20;
  if (!rabbit.running) {
    rabbit.x = burrows[rabbit.at].x;
    if (Math.hypot(mouse.x - rabbit.x, mouse.y - (floor(rabbit.at) - 25)) < 95) {
      const taken = rabbits.filter((r) => r !== rabbit).map((r) => r.next);
      const distance = (i) => Math.hypot(mouse.x - burrows[i].x, mouse.y - floor(i));
      const free = burrows.map((_, i) => i)
        .filter((i) => i !== rabbit.at && !taken.includes(i))
        .sort((a, b) => distance(b) - distance(a));
      if (free.length) Object.assign(rabbit, { next: free[0], t: 0, running: true });
    }
    return floor(rabbit.at);
  }
  const path = tunnel(rabbit.at, rabbit.next, groundY);
  const forward = rabbit.at < rabbit.next;
  const length = Math.hypot(path[2][0] - path[0][0], path[2][1] - path[0][1]) + 80;
  rabbit.t = Math.min(1, rabbit.t + (950 * dt) / length);
  const [x, y] = pointOn(path, forward ? rabbit.t : 1 - rabbit.t);
  rabbit.facing = burrows[rabbit.next].x > burrows[rabbit.at].x ? 1 : -1;
  rabbit.x = x;
  rabbit.size = 1.2 - Math.sin(rabbit.t * Math.PI) * 0.45;
  if (rabbit.t === 1) Object.assign(rabbit, { at: rabbit.next, running: false, size: 1.2 });
  return y + 40 - Math.sin(rabbit.t * Math.PI) * 18;
}

const SUN = 62;
let sunDisc, sunCorona;

const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const top = hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u;
  const bottom = hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u;
  return top * (1 - v) + bottom * v;
}
const layered = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.15 + noise(x * 9, y * 9) * 0.08;

function makeSun() {
  if (sunDisc) return;
  const size = 1024;
  sunDisc = document.createElement("canvas");
  sunDisc.width = sunDisc.height = size;
  const pen = sunDisc.getContext("2d");
  const picture = pen.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px / size) * 2 - 1;
      const y = (py / size) * 2 - 1;
      const r = Math.hypot(x, y);
      if (r > 1) continue;
      const depth = Math.sqrt(1 - r * r);
      const u = x / (0.55 + depth), v = y / (0.55 + depth);
      const swirl = layered(u * 6, v * 6);
      const grain = layered(u * 34 + swirl * 4, v * 34 + swirl * 4);
      const spot = Math.max(0, layered(u * 3 + 9, v * 3 + 4) - 0.66) * 3;
      const heat = 0.45 + depth * 0.45 + (grain - 0.5) * 0.75 + (swirl - 0.5) * 0.35 - spot;
      const i = (py * size + px) * 4;
      picture.data[i] = 255;
      picture.data[i + 1] = 95 + heat * 150;
      picture.data[i + 2] = 10 + Math.pow(Math.max(0, heat), 3) * 170;
      picture.data[i + 3] = Math.min(1, (1 - r) * 120) * 255;
    }
  }
  pen.putImageData(picture, 0, 0);

  sunCorona = document.createElement("canvas");
  sunCorona.width = sunCorona.height = size;
  const air = sunCorona.getContext("2d");
  air.translate(size / 2, size / 2);
  const edge = size * 0.17;
  for (let i = 0; i < 1400; i++) {
    const angle = random(0, Math.PI * 2);
    const reach = edge + Math.pow(noise(Math.cos(angle) * 5 + 7, Math.sin(angle) * 5 + 7), 2) * size * 0.34;
    const fade = air.createRadialGradient(0, 0, edge, 0, 0, reach);
    fade.addColorStop(0, "#ffd07a30");
    fade.addColorStop(1, "#ffb04000");
    const bend = angle + random(-0.25, 0.25);
    air.strokeStyle = fade;
    air.lineWidth = random(1, 5);
    air.beginPath();
    air.moveTo(Math.cos(angle) * edge, Math.sin(angle) * edge);
    air.quadraticCurveTo(Math.cos(bend) * reach * 0.6, Math.sin(bend) * reach * 0.6,
      Math.cos(angle) * reach, Math.sin(angle) * reach);
    air.stroke();
  }

  for (const start of [0.6, 2.5, 4.4]) {
    for (let k = 0; k < 14; k++) {
      const a0 = start + random(-0.04, 0.04), a1 = start + 0.35 + random(-0.04, 0.04);
      const high = edge * random(1.25, 1.6);
      air.strokeStyle = "#ff8a3055";
      air.lineWidth = random(0.8, 2.5);
      air.beginPath();
      air.moveTo(Math.cos(a0) * edge, Math.sin(a0) * edge);
      air.quadraticCurveTo(Math.cos((a0 + a1) / 2) * high, Math.sin((a0 + a1) / 2) * high,
        Math.cos(a1) * edge, Math.sin(a1) * edge);
      air.stroke();
    }
  }
}

function drawSun(x, y, time) {
  const t = calm ? 0 : time;
  const glow = ctx.createRadialGradient(x, y, SUN * 0.9, x, y, SUN * 4.5);
  glow.addColorStop(0, "#ffd27a90");
  glow.addColorStop(0.25, "#ffab4a35");
  glow.addColorStop(1, "#ff903000");
  oval(x, y, SUN * 4.5, SUN * 4.5, glow);

  const reach = SUN / 0.34;
  ctx.save();
  ctx.translate(x, y);
  for (const turn of [t / 30000, -t / 47000]) {
    ctx.save();
    ctx.rotate(turn);
    ctx.drawImage(sunCorona, -reach, -reach, reach * 2, reach * 2);
    ctx.restore();
  }
  ctx.rotate(t / 90000);
  ctx.drawImage(sunDisc, -SUN, -SUN, SUN * 2, SUN * 2);
  ctx.restore();
}

function drawEarth(groundY, time) {
  const middle = groundY + height * 2.1;
  if (middle - height * 1.1 > height) return;
  const t = calm ? 0 : time;

  const layers = [
    [1.1, "#7a2410", "#c2481a"],
    [0.9, "#e0661c", "#ffa52e"],
    [0.72, "#ffd45a", "#fffbe6"],
  ];
  for (const [size, edge, deep] of layers) {
    const ry = height * size;
    const color = ctx.createLinearGradient(0, middle - ry, 0, middle - ry + height * 0.35);
    color.addColorStop(0, edge);
    color.addColorStop(1, deep);
    ctx.shadowColor = deep;
    ctx.shadowBlur = 40;
    oval(width / 2, middle, width * 1.1, ry, color);
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.clip();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.55;
    ctx.translate((t / (90 * size)) % 1024, middle - ry);
    ctx.fillStyle = moltenPattern;
    ctx.fillRect(-1100, 0, width + 2200, height);
    ctx.restore();
  }

  const top = middle - height * 1.1;
  for (let i = 0; i < 26; i++) {
    const x = hash(i, 1) * width;
    const y = top + height * (0.04 + hash(i, 2) * 0.16);
    line([[x, y], [x + 18, y + 10], [x + 30, y + 4], [x + 52, y + 18]], 2, "#ffb347aa");
  }
  for (let i = 0; i < 70; i++) {
    const rise = (t / 9000 + hash(i, 3)) % 1;
    const x = hash(i, 4) * width + Math.sin(t / 900 + i) * 8;
    oval(x, top + height * (0.55 - rise * 0.5), 1 + hash(i, 5) * 3, 1 + hash(i, 5) * 3, "#ffd27a99");
  }
}

let moltenPattern;
const lava = [];
const sparks = [];
let lavaWait = 0;

function makeMolten() {
  if (moltenPattern) return;
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const pen = tile.getContext("2d");
  const picture = pen.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const warp = layered(x / 60, y / 60) * 3;
      const vein = Math.pow(1 - Math.abs(layered(x / 45 + warp, y / 45) - 0.5) * 2, 7);
      picture.data.set([255 * vein, 150 * vein, 40 * vein, 255], (y * 512 + x) * 4);
    }
  }
  pen.putImageData(picture, 0, 0);

  const big = document.createElement("canvas");
  big.width = big.height = 1024;
  const out = big.getContext("2d");
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    out.setTransform(sx, 0, 0, sy, 512, 512);
    out.drawImage(tile, -512, -512);
  }
  moltenPattern = ctx.createPattern(big, "repeat");
}

function molten(x, y, r) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
  glow.addColorStop(0, "#fffbe0");
  glow.addColorStop(0.25, "#ffb22e");
  glow.addColorStop(0.5, "#ff4a0a66");
  glow.addColorStop(1, "#ff200000");
  oval(x, y, r * 3, r * 3, glow);
}

function launch() {
  const aimed = mouse.x > -900;
  const targetX = aimed ? mouse.x : random(width * 0.1, width * 0.9);
  const targetY = aimed ? mouse.y : random(height * 0.3, height * 0.7);
  const x = targetX + random(-width * 0.25, width * 0.25);
  const y = height + 30;
  const flight = 0.9, gravity = 900;
  lava.push({
    x, y, age: 0, flight, gravity, r: random(10, 17), tail: [],
    vx: (targetX - x) / flight,
    vy: (targetY - y - 0.5 * gravity * flight ** 2) / flight,
  });
}

function drawLava(dt) {
  lavaWait -= dt;
  if (lavaWait <= 0) {
    launch();
    lavaWait = 1;
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = lava.length - 1; i >= 0; i--) {
    const ball = lava[i];
    ball.age += dt;
    ball.vy += ball.gravity * dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    ball.tail.push([ball.x, ball.y]);
    if (ball.tail.length > 14) ball.tail.shift();
    ball.tail.forEach(([x, y], n) => molten(x, y, (ball.r * (n + 1)) / 22));
    molten(ball.x, ball.y, ball.r);
    if (ball.age >= ball.flight) {
      for (let n = 0; n < 45; n++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(60, 380);
        sparks.push({ x: ball.x, y: ball.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: random(0.4, 1) });
      }
      lava.splice(i, 1);
    }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const spark = sparks[i];
    spark.life -= dt;
    if (spark.life <= 0) {
      sparks.splice(i, 1);
      continue;
    }
    spark.vy += 600 * dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    line([[spark.x, spark.y], [spark.x - spark.vx * 0.03, spark.y - spark.vy * 0.03]], spark.life * 3, "#ffa733");
  }
  ctx.restore();
}

function drawTrees(groundY, time, dt) {
  const reach = Math.max(130, width * 0.13);
  for (const tree of trees) {
    const h = tree.pine.h * tree.scale;
    const w = tree.pine.w * tree.scale;
    const distance = tree.x - mouse.smoothX;
    let target = calm ? 0 : Math.sin(time / 1800 + tree.phase) * 4;
    if (!calm && mouse.x > -900 && mouse.y < groundY) {
      target += Math.tanh(distance / 40) * Math.exp(-((distance / reach) ** 2)) * reach * (0.8 + tree.depth * 0.25);
    }
    tree.velocity += ((target - tree.bend) * 45 - tree.velocity * 11) * dt;
    tree.bend += tree.velocity * dt;
    if (groundY < 0) continue;

    const slices = 32;
    const sourceHeight = tree.pine.image.height / slices;
    for (let i = 0; i < slices; i++) {
      const fromBottom = 1 - (i + 0.5) / slices;
      const x = tree.x - w / 2 + tree.bend * (0.45 + 0.55 * fromBottom);
      ctx.drawImage(tree.pine.image, 0, i * sourceHeight, tree.pine.image.width, sourceHeight,
        x, groundY + 8 - h + (i * h) / slices, w, h / slices + 0.7);
    }
  }
}

const LIP = 50;
let soilImage, blades;

function makeSoil() {
  soilImage = document.createElement("canvas");
  const tall = height * 1.7 + LIP;
  soilImage.width = width * sharpness;
  soilImage.height = tall * sharpness;
  const pen = soilImage.getContext("2d");
  pen.scale(sharpness, sharpness);

  const dot = (x, y, rx, ry, color, angle = 0) => {
    pen.fillStyle = color;
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    pen.fill();
  };

  const layers = pen.createLinearGradient(0, LIP, 0, tall);
  [[0, "#35261a"], [0.08, "#3f2b1c"], [0.25, "#2b1c13"], [0.55, "#21150f"], [1, "#0c0806"]]
    .forEach(([stop, color]) => layers.addColorStop(stop, color));
  pen.fillStyle = layers;
  pen.fillRect(0, LIP, width, tall);

  for (let i = 0; i < width * height * 0.022; i++) {
    const light = Math.random() < 0.4;
    dot(random(0, width), random(LIP, tall), random(0.4, 1.8), random(0.4, 1.3), light ? "#a07a5830" : "#00000055");
  }

  for (let i = 0; i < width / 6; i++) {
    const x = random(0, width);
    const y = random(LIP + 25, tall);
    const r = 2 + Math.random() ** 4 * 17;
    const angle = random(-0.4, 0.4);
    dot(x + 2, y + 3, r, r * 0.66, "#00000070", angle);
    const stone = pen.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r);
    stone.addColorStop(0, "#8a796a");
    stone.addColorStop(1, "#3a2e26");
    dot(x, y, r, r * 0.66, stone, angle);
  }

  const root = (x, y, angle, thickness) => {
    if (thickness < 0.5) return;
    const nextX = x + Math.cos(angle) * random(10, 20);
    const nextY = y + Math.sin(angle) * random(10, 20);
    line([[x, y], [nextX, nextY]], thickness, "#6b4c30", pen);
    root(nextX, nextY, angle + random(-0.5, 0.5), thickness * 0.83);
    if (Math.random() < 0.3) root(nextX, nextY, angle + random(-1.2, 1.2), thickness * 0.5);
  };
  for (let x = 40; x < width; x += random(110, 210)) root(x, LIP, Math.PI / 2 + random(-0.4, 0.4), random(4, 7));

  const greens = ["#1d3b27", "#285034", "#335f3e"];
  for (let i = 0; i < width * 2; i++) {
    dot(random(0, width), LIP + random(-3, 9), random(1, 4), random(1, 3), greens[i % 3]);
  }
  for (let x = 0; x < width; x += 0.8) {
    const h = random(8, 24);
    const lean = random(-7, 7);
    pen.strokeStyle = greens[Math.floor(random(0, 3))];
    pen.lineWidth = random(0.8, 1.8);
    pen.beginPath();
    pen.moveTo(x, LIP + 4);
    pen.quadraticCurveTo(x, LIP - h * 0.6, x + lean, LIP - h);
    pen.stroke();
  }

  blades = Array.from({ length: Math.round(width / 1.8) }, () => ({
    x: random(0, width),
    h: random(12, 48),
    top: Math.random() < 0.05 ? (Math.random() < 0.3 ? "flower" : "seed") : "",
    w: random(1.5, 3.5),
    lean: random(-9, 9),
    color: ["#2f5a39", "#427a4c", "#5b9661", "#78ad72"][Math.floor(random(0, 4))],
  }));
}

function drawGround(top, time) {
  ctx.drawImage(soilImage, 0, top - LIP, width, soilImage.height / sharpness);

  for (const blade of blades) {
    const dx = blade.x - mouse.x;
    const near = Math.abs(mouse.y - top) < 80 ? Math.max(0, 1 - Math.abs(dx) / 70) : 0;
    const wind = calm ? 0 : Math.sin(time / 900 + blade.x / 60) * 3;
    const bend = blade.lean + wind + Math.sign(dx) * near * 22;
    const tipX = blade.x + bend;
    const tipY = top + 3 - blade.h;
    ctx.fillStyle = blade.color;
    ctx.beginPath();
    ctx.moveTo(blade.x - blade.w / 2, top + 5);
    ctx.quadraticCurveTo(blade.x - blade.w / 2, top - blade.h * 0.6, tipX, tipY);
    ctx.quadraticCurveTo(blade.x + blade.w, top - blade.h * 0.55, blade.x + blade.w / 2, top + 5);
    ctx.fill();

    ctx.strokeStyle = "#cfe8b055";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(blade.x, top + 4);
    ctx.quadraticCurveTo(blade.x, top - blade.h * 0.55, tipX, tipY);
    ctx.stroke();
    if (blade.top === "seed") {
      for (let i = 0; i < 4; i++) oval(tipX + (i % 2 ? 2 : -2), tipY + i * 3, 1.4, 2.6, "#b9b47a", i % 2 ? 0.5 : -0.5);
    }
    if (blade.top === "flower") {
      for (let i = 0; i < 5; i++) oval(tipX + Math.cos(i * 1.26) * 3, tipY + Math.sin(i * 1.26) * 3, 2.6, 1.6, "#f1f5ee", i * 1.26);
      oval(tipX, tipY, 1.6, 1.6, "#e8c75a");
    }
  }
}

function drawHand(dt) {
  mouse.speed *= Math.exp(-dt * 6);
  mouse.lean *= Math.exp(-dt * 9);
  const spread = Math.min(mouse.speed / 25, 1);
  const tilt = Math.max(-25, Math.min(25, mouse.lean));
  fingers.forEach((finger, i) => (finger.style.transform = `rotate(${[-12, -2, 9, 18, -28][i] * spread}deg)`));
  hand.style.transform = `translate(${mouse.x}px, ${mouse.y}px) rotate(${tilt}deg)`;
}

function frame(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.033);
  lastTime = time;

  const page = Math.max(0, Math.min(3, scrollY / height));
  const groundY = height * (page < 1 ? 1.12 - 0.28 * page : 0.84 - 0.72 * (page - 1));
  const jumped = mouse.x < -900 || mouse.smoothX < -900;
  mouse.smoothX = jumped ? mouse.x : mouse.smoothX + (mouse.x - mouse.smoothX) * (1 - Math.exp(-dt * 14));

  ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0);
  ctx.clearRect(0, 0, width, height);
  drawSun(width * 0.8, height * 0.15 - scrollY * 0.2, time);
  drawTrees(groundY, time, dt);
  drawGround(groundY, time);

  const deerOpacity = Math.max(0, 1 - Math.abs(page - 1) * 2.5);
  if (deerOpacity > 0) {
    scare(deer, groundY - 80, dt, { range: 130, speed: 620, left: 100, right: width - 100 });
    ctx.globalAlpha = deerOpacity;
    drawDeer(groundY, time);
    ctx.globalAlpha = 1;
  }

  drawEarth(groundY, time);
  const warrenOpacity = Math.max(0, Math.min(1, 1 - (page - 2.1) * 2.5));
  if (warrenOpacity > 0) {
    ctx.globalAlpha = warrenOpacity;
    drawWarren(groundY);
    for (const rabbit of rabbits) {
      const y = moveRabbit(rabbit, groundY, dt);
      drawRabbit(rabbit, y, time);
    }
    ctx.globalAlpha = 1;
  }
  if (page > 2.6 && !calm) drawLava(dt);
  else lava.length = sparks.length = 0;

  drawHand(dt);
  requestAnimationFrame(frame);
}

addEventListener("pointerdown", (e) => Object.assign(mouse, { x: e.clientX, y: e.clientY }));
addEventListener("pointermove", (e) => {
  const moved = mouse.x < -900 ? 0 : e.clientX - mouse.x;
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.lean += moved * 0.4;
  mouse.speed = Math.min(40, mouse.speed + Math.abs(moved));
  if (e.pointerType === "mouse") document.documentElement.classList.add("hand");
});

const forgetMouse = () => (mouse.x = mouse.y = -999);
document.documentElement.addEventListener("pointerleave", forgetMouse);
addEventListener("pointercancel", forgetMouse);
addEventListener("pointerup", (e) => e.pointerType !== "mouse" && forgetMouse());

let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildWorld, 200);
});

buildWorld();
requestAnimationFrame(frame);
