const layers = window.shopLayers;
const $ = (s) => document.querySelector(s);
const room = $('#room'),
  main = $('main'),
  label = $('#label'),
  modal = $('dialog'),
  search = $('input');
const items = [
  [
    '校园画框',
    [
      ['cau-guide', '农大生存指南 · CAU', '校历、常用入口和校园生活指南'],
      ['cau-logistics-lookup', '农大后勤速查', '拖动时间轴，看看食堂和教室几点开门'],
      ['cau-freshman-pe-score-calculator', '农大体育课成绩计算器', '估算身体运动功能课程总成绩'],
      ['cau-one-day', '农大的一天', '从清晨到熄灯，逛一遍东校区'],
    ],
  ],
  ['挂钟', [['minimal-clock', '极简时钟', '一块安静的大字时钟']]],
  [
    '旧皮球',
    [
      ['pe-score-calculator', '体测成绩计算器', '查单项得分，计算总成绩和等级'],
      ['cau-freshman-pe-score-calculator', '农大体育课成绩计算器', '估算身体运动功能课程总成绩'],
    ],
  ],
  ['玻璃展柜', [['section-lab', '截面实验室', '切开立体，观察截面与相贯线']]],
  ['数学书', [['calculus-cheatsheet', '高等数学必背手册', '公式速查和自测']]],
  ['老电脑', [['taylor-lab', '泰勒逼近', '逐阶逼近函数，对照误差曲线']]],
  ['熔岩灯', [['metaball-liquid', '元球液体', '拖动、融合、分离发光的液滴']]],
  ['牛顿摆', [['physics-playground', '物理实验场', '从双摆到弹弓，动手玩 13 个实验']]],
  ['胶片相机', [['cau-one-day', '农大的一天', '翻看校园影像，走过九个时间点']]],
  ['关节木偶', [['verlet-sandbox', 'Verlet 沙盒', '摆弄粒子和连杆，观察约束的作用']]],
  ['街机', [['helix-jump', '螺旋坠落', '转动螺旋塔，让小球穿过缺口']]],
  ['收银机', [['projects', '公开项目索引', '打开图纸风格的原版导航，含脚本项目']]],
];
// 一个项目可能出现在多个物件中。目录只显示一次，保留所有搜索入口。
const catalog = new Map();
for (const item of items) {
  for (const p of item[1]) {
    const id = p[0];
    if (!catalog.has(id)) catalog.set(id, { p, item, aliases: [] });
    catalog.get(id).aliases.push({ item, p });
  }
}
const all = [...catalog.values()];
const normalize = (text) => text.normalize('NFKC').toLowerCase();
const keywords = {
  'calculus-cheatsheet': '高数 微积分',
  'taylor-lab': '展开式 级数',
  'pe-score-calculator': '体育 国家 北京中考',
  'cau-logistics-lookup': '校车 班车 浴室 食堂',
};
let audio,
  audible = false,
  timer;
function ring(notes = [523, 784]) {
  if (!audible || !window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((f, i) => {
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime + i * 0.09;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(0.075, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.66);
  });
}
$('#sound').onclick = (e) => {
  audible = !audible;
  e.currentTarget.setAttribute('aria-pressed', audible);
  e.currentTarget.title = audible ? '关闭音效' : '开启音效';
  $('#waves').setAttribute('d', audible ? 'M16 8q4 4 0 8m3-12q8 8 0 16' : 'M16 9l6 6m0-6-6 6');
  ring();
};
function tip(b, msg, delay) {
  clearTimeout(timer);
  timer = null;
  const r = b.getBoundingClientRect();
  label.hidden = false;
  label.textContent = msg;
  label.style.left =
    Math.max(6, Math.min(innerWidth - label.offsetWidth - 6, r.left + (r.width - label.offsetWidth) / 2)) +
    'px';
  label.style.top = (r.top < 105 ? r.bottom + 5 : r.top - 49) + 'px';
  if (delay) timer = setTimeout(hide, delay);
}
function hide() {
  clearTimeout(timer);
  timer = null;
  label.hidden = true;
}
main.onscroll = hide;
function show(title, entries = all) {
  hide();
  ring();
  $('h2').textContent = title;
  search.hidden = entries !== all;
  $('#back').hidden = entries === all;
  search.value = '';

  function render() {
    const list = $('#list');
    list.replaceChildren();
    const words = normalize(search.value.trim()).split(/\s+/);
    for (const entry of entries) {
      const [id, name] = entry.p;
      const aliases = entry.aliases || [entry];
      const text = normalize(
        [keywords[id], ...aliases.map((a) => a.item[0] + ' ' + a.p.join(' '))].join(' ')
      );
      if (!words.every((word) => text.includes(word))) continue;
      const match = aliases.find((a) => words.some((word) => word && a.item[0].includes(word))) || entry;
      const a = document.createElement('a');
      a.href =
        location.protocol === 'file:' ? '../' + id + '/index.html' : 'https://wtsswt.github.io/' + id + '/';
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML =
        '<span class="thumb"></span><span><b>' + name + '</b><small>' + match.p[2] + '</small></span>';
      if (layers) {
        const { x, y, w, h } = layers.bounds(match.item[0]);
        const scale = 52 / Math.min(w, h);
        Object.assign(a.firstChild.style, {
          backgroundSize: layers.width * scale + 'px ' + layers.height * scale + 'px',
          backgroundPosition: 25 - (x + w / 2) * scale + 'px ' + (25 - (y + h / 2) * scale) + 'px',
        });
      }
      a.onclick = () => ring([659, 988]);
      list.append(a);
    }
    if (!list.children.length) list.textContent = '没有找到，换个词试试。';
  }

  search.oninput = render;
  render();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  const focusTarget = search.hidden ? $('#close') : search;
  focusTarget.focus({ preventScroll: true });
}
function openCatalog() {
  show('项目目录 · ' + all.length);
}
$('#catalog').onclick = openCatalog;
$('#back').onclick = openCatalog;
$('#close').onclick = () => modal.close();
modal.onclick = (e) => {
  const r = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    modal.close();
};
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || modal.open) return;
  if (e.key === '/') {
    e.preventDefault();
    openCatalog();
  }
});
let last;
function unwrapGift() {
  const pool = all.filter((v) => v !== last && v.p[0] !== 'projects');
  last = pool[Math.floor(Math.random() * pool.length)];
  show('抽到了「' + last.item[0] + '」', [last]);
}
let pets = 0;
const extras = [
  ['摸摸店长', () => ['喵？', '呼噜噜……', '店长翻了个身。', '今天也不营业，喵。'][pets++ % 4]],
  ['按一下铃', () => (audible ? '叮咚！' : '叮咚！右下角可以打开音效')],
  ['拆礼物', unwrapGift],
];
if (layers)
  for (const item of [...items, ...extras]) {
    const [name, data] = item,
      b = document.createElement('button'),
      project = Array.isArray(data);
    const title = project ? name + ' · ' + (data.length > 1 ? data.length + ' 个项目' : data[0][1]) : name;
    b.className = 'spot';
    b.setAttribute('aria-label', title);
    layers.mountSprite(b, name);
    b.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') tip(b, title);
    };
    b.onpointerleave = () => {
      if (!timer) hide();
    };
    b.onfocus = () => {
      if (b.matches(':focus-visible')) tip(b, title);
    };
    b.onblur = hide;
    b.onclick = () => {
      if (project)
        show(
          name,
          data.map((p) => ({ p, item }))
        );
      else {
        const msg = data();
        if (msg) {
          ring(name === '摸摸店长' ? [440, 554, 440] : [988, 1318]);
          tip(b, msg, 1900);
        }
      }
    };
    room.append(b);
  }
for (let i = 0; i < 36; i++) {
  const d = document.createElement('i');
  d.className = 'dust';
  Object.assign(d.style, {
    left: Math.random() * 98 + '%',
    top: Math.random() * 93 + 6 + '%',
    animationDelay: -Math.random() * 7 + 's',
  });
  room.append(d);
}
// 保存视口中心在插画中的相对位置，软键盘与转屏不再强制居中。
let cx = 0.5,
  cy = 0.5;
function remember() {
  if (modal.open) return;
  if (room.offsetWidth > main.clientWidth) cx = (main.scrollLeft + main.clientWidth / 2) / room.offsetWidth;
  if (room.offsetHeight > main.clientHeight)
    cy = (main.scrollTop + main.clientHeight / 2) / room.offsetHeight;
}
function restore() {
  main.scrollLeft = cx * room.offsetWidth - main.clientWidth / 2;
  main.scrollTop = cy * room.offsetHeight - main.clientHeight / 2;
  hide();
}
restore();
main.addEventListener('scroll', remember);
window.addEventListener('resize', restore);
modal.addEventListener('close', restore);
const swipe = $('#swipe');
if (room.offsetWidth > innerWidth + 80) {
  swipe.hidden = false;
  setTimeout(() => (swipe.hidden = true), 3600);
  main.addEventListener('pointerdown', () => (swipe.hidden = true), { once: true });
}
function fallback() {
  document.body.classList.add('no-art');
  if (!modal.open) openCatalog();
}
const shelves = $('#room img'),
  art = new Image();
art.onerror = shelves.onerror = fallback;
art.src = 'shop.webp';
if (!layers || (shelves.complete && !shelves.naturalWidth)) fallback();
search.onkeydown = (e) => {
  if (e.isComposing) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    modal.close();
  } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
    e.preventDefault();
    $('#list a')?.focus();
  }
};
