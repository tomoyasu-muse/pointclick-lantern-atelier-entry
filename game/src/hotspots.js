// Hotspots: the clickable things in each scene. Every hotspot has a rect
// in scene coordinates, a label, and a stand point Mira walks to before
// acting. Exits are hotspots too, so moving between rooms is one click.
export const HOTSPOTS = {
  atelier: [
    { id: 'workbench', label: 'Workbench', x: 90, y: 300, w: 300, h: 150, sx: 240, sy: 470 },
    { id: 'cabinet', label: 'Cabinet', x: 430, y: 210, w: 150, h: 240, sx: 505, sy: 470 },
    { id: 'keyHook', label: 'Key hook', x: 640, y: 180, w: 90, h: 90, sx: 685, sy: 470 },
    { id: 'window', label: 'Window', x: 760, y: 140, w: 190, h: 170, sx: 855, sy: 470 },
    { id: 'shelves', label: 'Shelves', x: 990, y: 170, w: 180, h: 200, sx: 1080, sy: 470 },
    { id: 'doorGarden', label: 'Garden door', x: 1180, y: 220, w: 90, h: 260, sx: 1150, sy: 470 },
  ],
  garden: [
    { id: 'tobin', label: 'Old Tobin', x: 300, y: 250, w: 120, h: 230, sx: 420, sy: 480 },
    { id: 'post', label: 'Lantern post', x: 560, y: 220, w: 90, h: 260, sx: 605, sy: 480 },
    { id: 'pond', label: 'Pond', x: 700, y: 380, w: 220, h: 100, sx: 810, sy: 480 },
    { id: 'tree', label: 'Old plum tree', x: 940, y: 180, w: 170, h: 290, sx: 1025, sy: 480 },
    { id: 'gate', label: 'Shrine gate', x: 1140, y: 210, w: 120, h: 270, sx: 1130, sy: 480 },
    { id: 'doorAtelier', label: 'Atelier door', x: 20, y: 220, w: 90, h: 260, sx: 130, sy: 480 },
  ],
  shrine: [
    { id: 'shrineDark', label: 'Dark shrine', x: 420, y: 150, w: 440, h: 280, sx: 640, sy: 480 },
    { id: 'bell', label: 'Festival bell', x: 880, y: 160, w: 130, h: 200, sx: 945, sy: 480 },
    { id: 'altar', label: 'Stone altar', x: 560, y: 380, w: 160, h: 100, sx: 640, sy: 480 },
    { id: 'stoneLantern', label: 'Stone lantern', x: 180, y: 280, w: 110, h: 200, sx: 235, sy: 480 },
    { id: 'latch', label: 'Brass latch', x: 700, y: 300, w: 80, h: 60, sx: 740, sy: 480 },
    { id: 'gateBack', label: 'Garden gate', x: 20, y: 220, w: 90, h: 260, sx: 130, sy: 480 },
  ],
};

// The brass latch only exists once lantern light has revealed it.
export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => {
    if (h.id === 'latch') return !!state.flags.shrineLit && !state.flags.latchPulled;
    if (h.id === 'keyHook') return !state.flags.keyTaken;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
