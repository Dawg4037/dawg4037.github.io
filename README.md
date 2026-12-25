# dawg4037.com

Personal site. Static HTML, no build step, no CMS, no database.
Served from GitHub Pages.

Previously WordPress on Flux — the rewrite removed roughly everything
that could break.

## Structure

```
.
├── index.html               # homepage, with the network map
├── whatiuse/index.html      # hardware, CRT and photo build log
├── mission-control/index.html  # how-to guide for the dashboard
├── 404.html
├── CNAME                    # custom domain for GitHub Pages
├── css/style.css            # site styles
├── css/crt.css              # CRT terminal component
├── js/netmap.js             # draws the patch cables, handles clicks
├── js/crt.js                # CRT terminal driver
├── fonts/                   # served from here, not from Google
└── img/
```

## Design

The rack after dark. Colour comes from the patch cables: one per network zone.

- Type: Saira Semi Condensed for headings, Atkinson Hyperlegible Next for text, VT323 on screens
- Signature elements: the clickable network map (homepage) and the CRT terminal (What I Use)
- The map stays vague on purpose: no addresses, VLAN numbers or hostnames

## The CRT component

Drop a `.crt` block on any page, include `css/crt.css` and `js/crt.js`, and put
the boot script in a JSON block inside it:

```html
<div class="crt" data-loop="7000">
  <div class="screen booting">
    <div class="screen-inner"></div>
    <div class="mask"></div>
    <div class="scanlines"></div>
    <div class="roll"></div>
    <div class="glare"></div>
    <div class="vignette"></div>
  </div>
  <div class="chin">…</div>

  <script type="application/json">
  [
    ["line of text", "dim", 0]
  ]
  </script>
</div>
```

Each line is `[text, class, speed]`.
`class` is `""`, `"dim"`, `"warn"` or `"hi"`. `speed` is ms per character;
`0` prints the line instantly. A `"\f"` line waits, then clears the screen. `data-loop` is the pause before it restarts
(`0` to run once).

## Local preview

No build. Serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy

Push to `main`. GitHub Pages does the rest.
