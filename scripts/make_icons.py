# Generates app icons (PNG) for the web app and for Android (via @capacitor/assets).
import math, sys, cairocffi as cairo
def draw(size, path, bg=True, pad=0.0):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, size, size); c = cairo.Context(s)
    if bg:
        g = cairo.LinearGradient(0, 0, size, size); g.add_color_stop_rgb(0, 0.078, 0.722, 0.651); g.add_color_stop_rgb(1, 0.059, 0.463, 0.431)
        c.set_source(g); c.rectangle(0, 0, size, size); c.fill()
    cx = cy = size / 2; r = size * (0.30 - pad)
    lw = size * (0.085 - pad * 0.15)
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(lw)
    c.set_source_rgba(1, 1, 1, 0.3); c.arc(cx, cy, r, 0, 2 * math.pi); c.stroke()
    c.set_source_rgb(1, 1, 1); c.arc(cx, cy, r, -math.pi / 2, math.pi * 1.0); c.stroke()
    # clock hand
    c.set_line_width(lw * 0.7); c.move_to(cx, cy); c.line_to(cx, cy - r * 0.55); c.stroke()
    c.move_to(cx, cy); c.line_to(cx + r * 0.42, cy + r * 0.12); c.stroke()
    c.arc(cx, cy, lw * 0.55, 0, 2 * math.pi); c.fill()
    s.write_to_png(path)
draw(512, 'src/icon-512.png'); draw(192, 'src/icon-192.png')
draw(1024, 'resources/icon-only.png')                      # full icon
draw(1024, 'resources/icon-foreground.png', bg=False, pad=0.08)  # adaptive foreground
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 1024, 1024); c = cairo.Context(s)
g = cairo.LinearGradient(0, 0, 1024, 1024); g.add_color_stop_rgb(0, 0.078, 0.722, 0.651); g.add_color_stop_rgb(1, 0.059, 0.463, 0.431)
c.set_source(g); c.paint(); s.write_to_png('resources/icon-background.png')
# splash
for name, dark in (('splash.png', False), ('splash-dark.png', True)):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 2732, 2732); c = cairo.Context(s)
    c.set_source_rgb(*((0.043, 0.071, 0.067) if dark else (0.957, 0.969, 0.965))); c.paint()
    icon = cairo.ImageSurface.create_from_png('resources/icon-only.png')
    c.translate(2732/2 - 300, 2732/2 - 300); c.scale(600/1024, 600/1024); c.set_source_surface(icon, 0, 0)
    c.arc(512, 512, 512, 0, 2*math.pi); c.clip(); c.paint()
    s.write_to_png('resources/' + name)
print('ok')
