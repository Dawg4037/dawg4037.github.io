/* dawg4037.com: the network map.
   Draws a patch cable from each switch port to its zone. Click a port or a
   zone and the cable lights up and the firewall's screen says what it's for.
   The map is deliberately vague: no addresses, no VLAN numbers, no hostnames. */

(function () {
  var map = document.querySelector('.netmap');
  if (!map) return;

  var svg   = map.querySelector('.cables');
  var lcd   = map.querySelector('.lcd-text');
  var ports = Array.prototype.slice.call(map.querySelectorAll('.port'));
  var zones = Array.prototype.slice.call(map.querySelectorAll('.zone button'));
  var idle  = lcd.textContent;
  var NS    = 'http://www.w3.org/2000/svg';
  var on    = -1;

  function box(el) {
    var a = el.getBoundingClientRect(), b = map.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  }
  function add(parent, tag, attrs) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }
  function cable(color, d, plugs, index) {
    var g = add(svg, 'g', { 'class': 'cable' + (index === on ? ' on' : ''), style: '--c:' + color });
    ['edge', 'jacket', 'shine', 'pulse'].forEach(function (c) { add(g, 'path', { 'class': c, d: d }); });
    plugs.forEach(function (p) { add(g, 'rect', { x: p[0], y: p[1], width: p[2], height: p[3], rx: 3 }); });
    return g;
  }

  function draw() {
    svg.textContent = '';
    var loom = getComputedStyle(map.querySelector('.zones')).gridTemplateColumns.split(' ').length === 1;

    // firewall to switch: one short trunk
    var a = box(map.querySelector('#fw-lan')), b = box(map.querySelector('#sw-up'));
    var ax = a.x + a.w / 2, bx = b.x + b.w / 2, ay = a.y + a.h * .62, by = b.y + b.h * .3;
    cable('#a79fbd', 'M' + ax + ',' + ay + ' C' + (ax + 30) + ',' + (ay + 40) + ' ' + (bx + 30) + ',' + (by - 40) + ' ' + bx + ',' + by,
      [[ax - 9, ay - 6, 18, 14], [bx - 9, by - 8, 18, 14]], -2).classList.add('on-always');

    ports.forEach(function (port, i) {
      var j = box(port.querySelector('.jack')), z = box(zones[i]);
      var x = j.x + j.w / 2, y = j.y + j.h * .5, color = getComputedStyle(port).getPropertyValue('--c').trim();
      if (loom) {
        var lane = 6 + (5 - i) * 9.5, bus = j.y + j.h + 26 + i * 8, row = z.y + z.h / 2, r = 8;
        cable(color,
          'M' + x + ',' + y + ' V' + (bus - r) + ' Q' + x + ',' + bus + ' ' + (x > lane ? x - r : x + r) + ',' + bus +
          ' H' + (x > lane ? lane + r : lane - r) + ' Q' + lane + ',' + bus + ' ' + lane + ',' + (bus + r) +
          ' V' + (row - r) + ' Q' + lane + ',' + row + ' ' + (lane + r) + ',' + row + ' H' + (z.x + 2),
          [[x - 10, y - 5, 20, 20], [z.x - 9, row - 9, 18, 18]], i);
      } else {
        var zx = z.x + 30, zy = z.y, drop = zy - y;
        cable(color,
          'M' + x + ',' + y + ' C' + x + ',' + (y + drop * .72) + ' ' + zx + ',' + (y + drop * .42) + ' ' + zx + ',' + (zy - 6),
          [[x - 11, y - 5, 22, 22], [zx - 11, zy - 14, 22, 24]], i);
      }
    });
  }

  function select(i) {
    on = (i === on) ? -1 : i;
    ports.forEach(function (p, n) { p.setAttribute('aria-pressed', String(n === on)); });
    zones.forEach(function (z, n) { z.setAttribute('aria-pressed', String(n === on)); });
    if (on < 0) map.removeAttribute('data-on'); else map.setAttribute('data-on', on);
    lcd.textContent = on < 0 ? idle : zones[on].getAttribute('data-say');
    draw();
  }

  ports.forEach(function (p, i) { p.addEventListener('click', function () { select(i); }); });
  zones.forEach(function (z, i) { z.addEventListener('click', function () { select(i); }); });

  new ResizeObserver(draw).observe(map);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();
