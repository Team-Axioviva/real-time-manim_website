# Club PHormation and Real-Time Manim website

A static, five-page scaffold. Plain HTML and shared CSS; no build step.

## Structure

```text
pages/
  en_US/
    real_time_manim.html           Real-Time Manim product page
    wiki.html                      Dynamic Markdown wiki and note reader
    mindmap.html                   Stand-alone wiki graph (Architecture panel)
  zh_CN/
    real_time_manim.html           Chinese product page (en_US twin)
    wiki.html  mindmap.html        Localized wiki shell
  zh_HK/  de_DE/  es_ES/  fr_FR/  hi_IN/  ja_JP/  ko_KR/  pt_BR/  ru_RU/
                                   Localized wiki.html + mindmap.html shells
wiki/
  agent/                           Agent-facing reference (see AGENTS.md, llms.txt)
assets/
  css/main.css                    Shared minimal layout
  js/
    news.js                       Org newsroom -> category distribution + latest stories
  videos/
    export-window.mp4             Export page demo clip (supplied separately)
docs/
  architecture.md                 Layout and implementation guidance
reference_for_real_time_manim/
  slogan.mp4                      Existing design/reference material
```

The Real-Time Manim desktop page is implemented with its own stylesheet
(`assets/css/real-time-manim.css`) and clipboard script
(`assets/js/real-time-manim.js`). The live homepage currently runs: the hero
opening, the top-bar hand-off, the stack section, the export page, the live wiki
architecture graph, and the full-screen collage last. The stack's
Python/C/Vulkan marks are assembled by
`assets/js/stack-particles.js` from `assets/images/python.svg`,
`assets/images/c.svg` and `assets/images/vulkan.svg`; the three marks are
enlarged and overlap (Python tilted top-left, C centre-right, Vulkan V
bottom-left), with no frames, no captions and no numbering — the design note on
the right carries the names and roles. The marks stay drawn as particles (the
SVGs are hidden sampling targets; reduced motion or no JS shows them) until the
export page reuses them. The marks form from the hero's big M, and
`assets/js/export-particles.js` continues the same batch: it takes the settled
stack dots (`window.rtmStackDots()`), flies them right into a monitor built from
its own normalized point set (bezel, chin, neck, base, LED), and leaves the
screen interior to a real DOM video slot. The clip is
`assets/videos/export-window.mp4` (1920×1080, 60 fps, 12 s, muted, no audio):
when it ends the monitor compresses from both sides into a horizontal line, the
video fades, and the line unfolds into the nine export routes from
`wiki/agent/runtime.md`:
`fast_record_scene`, `record_scene`, `start_record`/`stop_record`,
`enable_fast_record`, `Timeline.render_mp4`, `FrameServer.export_frames`,
`FrameServer.save_frame`, `FramePreview` and `export_srt`. Without a clip the
page still demonstrates the same collapse on a short timer, and
`window.rtmExportDots()` exposes the final list dots.
`assets/js/architecture-particles.js` continues the same batch into the fourth
page: it takes those dots, slides them down, and closes them into a two-ring
frame with corner brackets around the wiki graph window. The frame is drawn
behind the page content, so it never covers the graph toolbar. The fourth page
is the wiki architecture graph, back from the old homepage:
`assets/js/architecture-graph.js` and `assets/js/vendor/d3.v7.min.js` read the
RTM Wiki manifest (cdn.jsdelivr.net, with raw.githubusercontent.com as the
mirror) and render the interactive note map with search, drag/zoom, refresh,
recenter, fullscreen, hover tooltips and the right-click local graph. Wheel zoom
is click-armed: a click inside the graph gives it the wheel, while a click or
wheel outside releases it, so an unarmed graph lets the page scroll normally;
the wiki's mind-map panel drops the focus when it closes. Both
particle scenes also run on phones: the narrow layout stacks the copy,
monitor/list and graph, and the fixed particle canvases follow the live DOM
rects, so the monitor bezel and graph frame stay aligned at any width. Only
`prefers-reduced-motion` removes the canvases.
The fifth and last page is a full-screen collage:
`assets/images/feature-collage.jpg`, a 3416×1578 mosaic of 351 frames — one
from every sample clip in the RTM wiki — arranged 21×17. Each clip was sampled
at four points (18/38/58/78%), scored for non-black content, and the best frame
kept; failed CDN loads were retried and fall back to raw.githubusercontent.com.
The six unused cells at the end of the grid are a closing label block, not empty
frames. `assets/js/collage-reveal.js` slices the JPEG into its 21×17 cells and
scrubs the tiles with the scroll: the page pins for two extra screens, every cell
has a random slot in the sequence with no row or column leading, and only opacity
changes — no scale or translate. Scrolling up fades the tiles out again. The copy
is a static overlay on top, centred, with no background scrim — just text shadows.
The headline uses
a Magic UI-style two-layer morph (`assets/js/collage-morph.js`): every feature /
test / demo, one frame, cross-fading through blur and opacity with a 1.2s hold.
The eyebrow and lead say test suite/tests, and the caption links to the full-size
JPEG.
A sixth page closes the document after the collage: `.news-section` carries the
org newsroom's two GitHub Discussions categories. `assets/js/news.js` reads
`https://team-axioviva.github.io/news/manifest.json` at runtime and draws the
category distribution as one bar plus **two separate indexes** — Announcements
and Show and tell, each with its own count and GitHub category link, up to four
stories, and a “No posts yet.” line until the first post lands. Every row opens
the matching locale's `news.html?post=<slug>`, and the All news link sits in the
head. The script re-reads the manifest every ten minutes and when the tab comes
back (the org site's scheduled deploy keeps the manifest fresh); the markup is a
static link without JS, and a failed fetch hides both indexes and shows a note.
The section is at the page end, after the collage.
`assets/js/scroll-snap.js` adds a gentle magnetic settle at the opening,
the stack content (40px from the top), the export content (96px from the top,
below the open bar), the architecture page, the news page and the page bottom; it
only acts after the wheel stops within ~150px of one of those. The particle background is
`assets/js/network-background.js`, wheel speed is capped by
`assets/js/scroll-speed.js` (and wheel events inside the graph are left to D3 so
zoom and page scroll do not fight), and the magnetic settle is
`assets/js/scroll-snap.js`. The older content sections (slogan, real-life,
next generation, starts-from, architecture, Manteraction) were removed on
2026-10-26 and kept verbatim in `pages/en_US/real_time_manim_full.html`, which
loads its own frozen assets (`real-time-manim.full.css`,
`real-time-manim.full.js`, `hero-particles.full.js`,
`network-background.full.js`). The full page still contains the architecture
graph whose notes come from the separate real-time-manim repository
(`RTM-Wiki/`), served over cdn.jsdelivr.net with raw.githubusercontent.com as a
fallback. `pages/en_US/wiki.html` provides the same-origin dynamic Markdown
reader for graph-node clicks. The same shell is repeated for every RTM-Wiki
locale (currently **en_US, zh_CN, zh_HK, de_DE, es_ES, fr_FR, hi_IN, ja_JP,
ko_KR, pt_BR, ru_RU**), with a matching `mindmap.html` in each
`pages/{locale}/` folder. The globe menu is built from `WIKI_LANGUAGES` in
`assets/js/wiki.js`: native language names, the current locale marked, a
scrollable list, and arrow/Home/End keyboard movement. The taskbar's Try entry leaves the site for the snippet collection,
https://github.com/Team-Axioviva/rtm-50-snippets — 50 commented, one-idea-per-file
scenes that each render their own MP4. The two sites cross-link: the hero social
pill and the sticky banner carry the Team Axioviva mark
(`assets/images/axioviva-mark-white.png`) to the org home page of the matching
locale, and the taskbar's Manteraction entry opens the org home page's
Manteraction section. Mobile layout is implemented for the
product and wiki surfaces.

`pages/zh_CN/real_time_manim.html` is the Chinese twin of the product page
(same stylesheet and scripts, copy translated, graph pointed at the zh_CN
RTM-Wiki). The shared scripts localize only when the page asks: the copy
button and the graph read `data-ui` on `<html>` (English default), and
`collage-morph.js` cycles whatever `data-words` the heading carries. The two
taskbars link to each other — 中文 on the English page, English on the Chinese
one.

The RTM page uses the supplied logo, Times New Roman, a black background,
off-white foreground, and charcoal controls. Social icons are 20 px, based on
the approximate icon sizes on https://hermes-agent.nousresearch.com/.
GitHub and PyPI SVGs come from Simple Icons v14 (CC0), with an off-white fill:
https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/github.svg and
https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/pypi.svg. The Python and C
marks in the stack section are the same source, also off-white:
https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/python.svg and
.../c.svg. The Vulkan mark is the public-domain Vulkan V bug from Wikimedia
Commons, recoloured off-white:
https://commons.wikimedia.org/wiki/File:Vulkan_Logo_(Bug).svg.

## Deployment

Serve this directory as the static site root; `index.html` redirects to
`pages/en_US/real_time_manim.html`. Relative links support a domain root or a
subdirectory deployment. GitHub Pages deploys through
`.github/workflows/pages.yml`, which publishes only `index.html`, `pages/` and
`assets/`; the live site is
https://team-axioviva.github.io/real-time-manim_website/.

See [architecture notes](docs/architecture.md) before extending the site.
