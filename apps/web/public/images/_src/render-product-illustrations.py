"""Render editable SVG stills and animated WebP assets.

Run with Pillow installed and pass the path to @resvg/resvg-js from an npm install.
"""
import argparse
import html
import math
import random
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
INK, STONE, BLUE, ORANGE, LIME = '#141415', '#CBC7C5', '#1D71EA', '#D94821', '#BCC658'
PAPER, SKY, LEAF = '#F4F3F2', '#E2EDFC', '#EAEECD'
EDGE = f'stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'


def rect(x, y, w, h, fill=PAPER, r=12, edge=EDGE):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {edge}/>'


def circle(x, y, r, fill=PAPER, edge=EDGE):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {edge}/>'


def path(d, fill='none', edge=EDGE):
    return f'<path d="{d}" fill="{fill}" {edge}/>'


def group(content, transform='', opacity=1):
    return f'<g transform="{transform}" opacity="{opacity:.3f}">{content}</g>'


def text(x, y, value, size=13, weight=600, anchor='middle'):
    return (f'<text x="{x}" y="{y}" font-family="Arial" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" fill="{INK}">{html.escape(value)}</text>')


def svg(content, size, view):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size[0]}" height="{size[1]}" viewBox="0 0 {view[0]} {view[1]}">{content}</svg>'


def tick(x, y, scale=1):
    return group(path('M-8 0l5 5L8-6'), f'translate({x} {y}) scale({scale})')


def badge(x, y):
    return circle(x, y, 12, LIME) + tick(x, y, .67)


def spark(x, y, r=9, color=LIME):
    return group(path(f'M0 {-r}Q2 -2 {r} 0Q2 2 0 {r}Q-2 2 {-r} 0Q-2 -2 0 {-r}Z', color),
                 f'translate({x} {y})')


def bubble(x, y, w=83, h=42, color=SKY):
    return group(path(f'M12 0h{w-24}q12 0 12 12v{h-24}q0 12-12 12H24l-12 10v-10q-12 0-12-12V12Q0 0 12 0Z', color),
                 f'translate({x} {y})')


def envelope(x, y, scale=1):
    return group(rect(0, 0, 32, 22, SKY, 5) + path('M2 4l14 10 14-10'),
                 f'translate({x} {y}) scale({scale})')


def avatar(x, y, person=0, opacity=1):
    skin = ['#A39A96', '#E2DFDD', '#746B66', '#BCB0A8'][person]
    shirt = [BLUE, LIME, BLUE, STONE][person]
    hair = [
        path('M-20-4v-7q1-16 20-16 16 1 20 17l-3 4-5-9q-13 9-32 11Z', INK),
        path('M-20-4q-5-24 17-24 22-1 23 21L8-14Q0-6-20-4Z', '#746B66'),
        path('M-19-4q-9-8-2-14-1-9 8-9 4-7 13-4 9-4 13 4 10 1 9 10 6 6-2 13l-4-10q-15 8-35 10Z', INK),
        path('M-19-2q-8-22 9-26 4-8 19-3 14 4 12 25l-5 1-1-13Q4-7-19-2Z', '#514B48'),
    ][person]
    body = path('M-26 34v-5q1-12 16-15h20q15 3 16 15v5q0 4-4 4h-44q-4 0-4-4Z', shirt)
    face = circle(0, -4, 20, skin) + hair + circle(-6, -1, 1.4, INK, '') + circle(7, -1, 1.4, INK, '') + path('M-4 7q4 4 9-1')
    return group(body + face, f'translate({x} {y})', opacity)


def window(x, y, w, h, fill=PAPER):
    return (rect(x, y, w, h, fill, 15) + path(f'M{x} {y+24}h{w}') +
            ''.join(circle(x+i, y+12, 2, INK, '') for i in (12, 21, 30)))


def team(left=.45):
    connectors = path('M225 109v25M95 162v-18q0-10 10-10h240q10 0 10 10v18M225 134v28',
                      edge=f'stroke="{INK}" stroke-width="1.5" opacity=".45"')
    return (connectors + avatar(225, 53) + text(225, 108, 'Your team', 16) + avatar(95, 211, 1, left) +
            avatar(225, 211, 2) + avatar(355, 211, 3, .45) + envelope(242, 225, .7) +
            text(95, 271, 'Awaiting invite' if left < .78 else 'Invite sent') +
            text(225, 271, 'Invite sent') + text(355, 271, 'Awaiting invite'))


def confetti(x, y, t, radius=1):
    rng = random.Random(47)
    marks = []
    for i in range(23):
        angle = rng.uniform(-2.95, -.2)
        distance = rng.uniform(42, 145)*radius
        size = rng.uniform(3, 7)
        color = ORANGE if i == 0 else [BLUE, LIME, STONE][i % 3]
        dx, dy = math.cos(angle)*distance*t, math.sin(angle)*distance*t + 16*t*t
        mark = (circle(0, 0, size/2, color, '') if i % 2 else
                rect(-size/2, -size/4, size, size*.65, color, 1.5, ''))
        marks.append(group(mark, f'translate({x+dx:.2f} {y+dy:.2f}) rotate({i*17+t*80:.2f})'))
    return ''.join(marks)


def party():
    cone = path('M93 223q-2 7 5 6l102-40-63-63Z', BLUE)
    bands = path('M108 192l12 28 16-6-19-35Z', SKY) + path('M124 159l32 47 17-7-41-53Z', LIME)
    mouth = '<ellipse cx="169" cy="157" rx="45" ry="15" transform="rotate(45 169 157)" fill="#141415" stroke="#141415" stroke-width="2"/>'
    return cone + bands + mouth + confetti(170, 156, 1, .83) + spark(239, 105, 8, SKY) + spark(268, 143, 6)


def onboarding():
    cursor = path('M197 143l52 24-22 7-9 23Z', BLUE)
    tour = (group(window(94, 68, 158, 112, SKY) + circle(173, 129, 25, LIME) + tick(173, 129, 1.3),
                  'rotate(-6 173 124)') + cursor + spark(77, 127) + spark(276, 100, 7, SKY))
    store = (rect(47, 118, 116, 79, PAPER, 9) + rect(61, 144, 38, 29, SKY, 4) +
             rect(112, 145, 30, 52, LEAF, 4) +
             path('M44 121l12-25h98l12 25q-7 14-20 3-11 10-21 0-10 10-20 0-10 10-20 0-10 10-20 0-13 11-21-3Z', BLUE))
    workspace = store + window(178, 75, 123, 110) + bubble(197, 115, 80, 39, BLUE) + spark(297, 208, 7)
    goal_icons = [
        bubble(8, 17, 52, 27, BLUE),
        rect(9, 16, 49, 31, SKY, 5) + path('M9 26h49M17 37h11'),
        path('M47 16l-7 8 5 5 8-7q2 14-13 15L24 53q-6 4-10-1-4-4 0-9l16-16q-1-13 17-11Z', SKY),
    ]
    goals = ''.join(group(rect(0, 0, 70, 82, fill, 13) + icon + badge(63, 78),
                          f'translate({x} {y}) rotate({angle} 35 41)')
                    for x, y, angle, fill, icon in zip([58, 139, 220], [106, 88, 109], [-8, 0, 8],
                                                        [SKY, PAPER, LEAF], goal_icons))
    channels = (path('M101 161h31m90-8h25v-38h16m-41 56h25v36h10') + window(131, 119, 95, 76) +
                bubble(149, 148, 59, 25, BLUE) + rect(56, 119, 46, 79, SKY, 10) +
                bubble(65, 142, 27, 19, LIME) + path('M256 114l46-19-11 37-11-10-8 8 1-14Z', BLUE) +
                path('M273 116l17-13-10 19') + envelope(257, 195, 1.2))
    brand = (window(80, 71, 161, 125) + rect(95, 111, 130, 53, SKY, 9, '') +
             rect(164, 104, 92, 25, BLUE, 8) + path('M256 116h14v37h-58v17') +
             rect(203, 166, 18, 37, LIME, 6) +
             ''.join(circle(110+i*25, 224, 8, color) for i, color in enumerate([INK, STONE, BLUE, ORANGE, LIME])))
    install = (window(54, 81, 241, 124, SKY) + rect(68, 117, 213, 37, PAPER, 8) +
               text(174, 141, '<script src="/widget.js">', 15) + circle(78, 180, 6, LIME) +
               text(93, 185, 'Live', 14, anchor='start') + spark(279, 69))
    return dict(zip(('all-done', 'tour-start', 'workspace', 'goals', 'channels', 'brand', 'install'),
                    (party(), tour, workspace, goals, channels, brand, install)))


def dashboard():
    chats = (bubble(130, 65, 91, 51, SKY) + path('M152 89h47') +
             path('M99 127h152l28 33v39q0 11-11 11H82q-11 0-11-11v-39Z', BLUE) +
             path('M72 160h67l10 18h52l10-18h67') + spark(247, 91, 7))
    tickets = (group(rect(118, 62, 114, 139, SKY, 15) + rect(146, 53, 58, 22, STONE, 7) +
                     circle(175, 110, 17, LIME) + tick(175, 110) + path('M143 147h64m-64 16h49'),
                     'rotate(-7 175 125)') + spark(245, 139))
    contacts = ''.join(group(rect(0, 0, 77, 105, fill, 13) + group(avatar(0, 0, i), 'translate(39 48) scale(.64)') +
                             path('M25 84h27'), f'translate({x} {y}) rotate({angle} 38 52)')
                       for i, (x, y, angle, fill) in enumerate([(82, 79, -10, LEAF), (188, 79, 10, SKY), (136, 68, 0, PAPER)]))
    contacts += circle(207, 168, 14, LIME) + path('M201 168h12m-6-6v12')
    agents = (path('M169 84V68') + circle(169, 63, 6, LIME) + rect(98, 111, 18, 31, BLUE, 7) +
              rect(222, 111, 18, 31, BLUE, 7) + rect(109, 83, 120, 89, SKY, 24) +
              rect(125, 105, 88, 46, PAPER, 17) + circle(151, 124, 3, INK, '') +
              circle(187, 124, 3, INK, '') + path('M162 134q7 8 14 0') + bubble(221, 61, 61, 28, LEAF) +
              ''.join(circle(x, 75, 2, INK, '') for x in [240, 251, 262]))
    knowledge = (group(rect(109, 64, 113, 132, SKY, 10), 'rotate(9 165 130)') +
                 group(rect(106, 62, 112, 131, PAPER, 10), 'rotate(-7 162 132)') +
                 path('M129 94h49m-50 17h66m-68 18h41') +
                 path('M226 161l25 24', edge=f'stroke="{INK}" stroke-width="10" stroke-linecap="round"') +
                 path('M226 161l25 24', edge=f'stroke="{BLUE}" stroke-width="6" stroke-linecap="round"') +
                 circle(214, 147, 22, LEAF) + circle(214, 147, 16, SKY))
    hooks = (path('M113 119c21-33 44-31 54-9s28 47 71 24', edge=f'stroke="{BLUE}" stroke-width="2" stroke-dasharray="5 5"') +
             circle(90, 120, 25, SKY) + circle(90, 120, 8, BLUE) + circle(258, 135, 25, LEAF) +
             circle(258, 135, 8, LIME) + path('M180 77l-35 52h26l-6 43 40-58h-27Z', LIME))
    keys = (group(rect(92, 67, 162, 110, SKY, 16) + path('M108 86h32m-32 8h18'), 'rotate(-8 173 122)') +
            path('M152 111a22 22 0 1 0 1 25h38v12h12v-12h10v-12h-60Z', LIME) +
            circle(134, 123, 6, PAPER) + spark(257, 93, 8))
    return dict(zip(('empty-chats', 'empty-tickets', 'empty-contacts', 'empty-agents',
                     'empty-knowledge', 'empty-webhooks', 'empty-api-keys'),
                    (chats, tickets, contacts, agents, knowledge, hooks, keys)))


def ease(t, start, end):
    u = max(0, min(1, (t-start)/(end-start)))
    return u*u*(3-2*u)


def ai_reply(t):
    show_reply = ease(t, .34, .48)
    reset = 1-ease(t, .82, .99)
    dots = ease(t, .04, .11)*(1-ease(t, .29, .37))
    typing = bubble(159, 99, 66, 29)
    typing += ''.join(circle(177+i*15, 113+2*math.sin(t*48+i), 2.4, BLUE, '') for i in range(3))
    reply = bubble(91, 117, 178, 40, SKY) + text(180, 142, 'On its way, arriving Friday', 12)
    return (bubble(31, 50, 150, 40, PAPER) + text(106, 75, "Where's my order?", 14) +
            group(typing, opacity=dots) + group(reply, f'translate({15*(1-show_reply):.2f} 0)', show_reply*reset) +
            group(badge(255, 175), opacity=ease(t, .49, .61)*reset))


def handoff(t):
    move = ease(t, .08, .46)
    reset = ease(t, .82, .99)
    point = move*(1-reset)
    fade = 1-ease(t, .30, .55)*(1-reset)
    ball = bubble(33, 91, 64, 32, SKY) + spark(65, 106, 7, BLUE)
    return (path('M84 108h132', edge=f'stroke="{BLUE}" stroke-width="2" stroke-dasharray="4 6"') +
            avatar(217, 106, 2) + group(ball, f'translate({point*140:.2f} 0)', fade) +
            group(badge(245, 127) + text(150, 181, 'Handed to a teammate', 14),
                  opacity=ease(t, .43, .58)*(1-reset)))


def burst(t):
    # Prime the first frame with a few small visible marks, then return to that pose.
    phase = min(1, t/.66)
    expansion = .15 + .85*(1-(1-phase)**2)
    arrival = ease(t, .9, 1)
    return (group(confetti(225, 190, expansion, 1.18), opacity=1-ease(t, .42, .72)) +
            group(confetti(225, 190, .15, 1.18), opacity=arrival))


def invite(t):
    motion = ease(t, .04, .5)
    return_to_start = ease(t, .79, .98)
    solid = .45 + .55*ease(t, .43, .58)*(1-return_to_start)
    alpha = ease(t, .03, .12)*(1-ease(t, .43, .52))
    art = team(solid)
    art += group(envelope(225-130*motion-14, 219-65*math.sin(math.pi*motion), .85), opacity=alpha)
    return art


def render(resvg, jobs):
    # Paths are passed as a JSON list on stdin to avoid shell interpolation.
    import json
    node = '''
const fs = require('node:fs');
const { Resvg } = require(process.argv[1]);
const fontFiles = ['Arial.ttf', 'Arial Bold.ttf'].map(name => '/System/Library/Fonts/Supplemental/' + name).filter(name => fs.existsSync(name));
const font = { defaultFontFamily: 'Arial', fontFiles, loadSystemFonts: !fontFiles.length };
for (const [input, output] of JSON.parse(fs.readFileSync(0, 'utf8'))) {
  const svg = fs.readFileSync(input);
  fs.writeFileSync(output, new Resvg(svg, { font }).render().asPng());
}
'''
    subprocess.run(['node', '-e', node, str(resvg)], input=json.dumps(jobs), text=True, check=True)


def export_still(resvg, folder, name, artwork, size, view):
    source = ROOT / '_src' / folder / f'{name}.svg'
    source.parent.mkdir(parents=True, exist_ok=True)
    source.write_text(svg(artwork, size, view)+'\n')
    target = ROOT / folder / f'{name}.png'
    render(resvg, [[str(source), str(target)]])
    print(f'{folder}/{name}.png {size[0]}x{size[1]}')


def export_motion(resvg, folder, name, draw, size, view):
    target = ROOT / folder / name
    count, delay = 36, 70
    with tempfile.TemporaryDirectory() as temp:
        directory = Path(temp)
        jobs, frames = [], []
        for i in range(count):
            source, png = directory / f'{i}.svg', directory / f'{i}.png'
            source.write_text(svg(draw(i/(count-1)), size, view))
            jobs.append([str(source), str(png)])
        render(resvg, jobs)
        for _, png in jobs:
            with Image.open(png) as im:
                frames.append(im.convert('RGBA'))
        webp = target.with_suffix('.webp')
        # Prefer lossless palette fidelity. Use frame optimization first and reduce frame rate
        # if needed while keeping the duration and every asset's pixel dimensions unchanged.
        for stride in (1, 2, 3):
            frames[0].save(webp, save_all=True, append_images=frames[stride::stride],
                           duration=delay*stride, loop=0, lossless=True, minimize_size=True,
                           method=6, background=(0, 0, 0, 0))
            if webp.stat().st_size < 300_000:
                break
        else:
            raise ValueError(f'{webp} exceeds 300 KB')
        with Image.open(webp) as result:
            result.convert('RGBA').save(target.with_suffix('.png'), optimize=True)
            print(f'{folder}/{name}.webp {size[0]}x{size[1]} {result.n_frames} frames {webp.stat().st_size} bytes')
        print(f'{folder}/{name}.png {size[0]}x{size[1]}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('resvg', type=Path, help='absolute path to node_modules/@resvg/resvg-js')
    args = parser.parse_args()
    for folder in ('onboarding', 'dashboard'):
        (ROOT / folder).mkdir(exist_ok=True)
    export_still(args.resvg, 'onboarding', 'invite-team', team(), (900, 700), (450, 350))
    for name, drawing in onboarding().items():
        export_still(args.resvg, 'onboarding', name, drawing, (700, 600), (350, 300))
    for name, drawing in dashboard().items():
        export_still(args.resvg, 'dashboard', name, drawing, (700, 500), (350, 250))
    export_motion(args.resvg, 'dashboard', 'anim-ai-reply', ai_reply, (600, 450), (300, 225))
    export_motion(args.resvg, 'dashboard', 'anim-handoff', handoff, (600, 450), (300, 225))
    export_motion(args.resvg, 'onboarding', 'anim-confetti', burst, (900, 600), (450, 300))
    export_motion(args.resvg, 'onboarding', 'anim-invite', invite, (600, 450), (450, 337.5))


if __name__ == '__main__':
    main()
