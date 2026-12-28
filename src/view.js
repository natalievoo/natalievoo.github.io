// The size everything is drawn at. On a phone the browser's bars slide away as you scroll, so there it is
// the tallest the window can get: nothing has to be measured or drawn again each time they move.
export const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden;pointer-events:none';
export const view = { w: 0, h: 0, seen: 0, measure() {
    if (touch && !probe.parentNode) document.body.append(probe);
    const w = document.documentElement.clientWidth, h = Math.max(innerHeight, touch ? probe.offsetHeight : 0), was = view.w + 'x' + view.h; view.w = w; view.h = h; view.seen = innerHeight; return was !== `${w}x${h}`;
} };
