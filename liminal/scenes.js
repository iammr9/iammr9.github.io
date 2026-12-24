'use strict';
// Scene data stays separate from the input, rendering and camera.
// x is measured from the left edge of a 557px room, y from the ceiling.
const TRANSFER = {
  places: ['Concourse', 'Terminal hall', 'Reservoir', 'Concourse'],
  start: [61, 46, 507, 482],
  facing: [1, 1, -1, -1],
  people: [
    ['visitor', 'Visitor', 'Local input'],
    ['elder', 'Older sister', 'Signal 01'],
    ['younger', 'Younger sister', 'Signal 02'],
    ['watcher', 'The Watcher', 'Duplicate address'],
    ['veil', 'The Veil', 'Unbound reflection']
  ],
  spots: [
    [['board',104,117,'Read'], ['elder',173,139,'Talk'], ['gate',273,103,'Passage'], ['kiosk',448,135,'Route']],
    [['younger',158,143,'Talk'], ['exit',499,120,'Door']],
    [['drain',57,127,'Exit']],
    [['elder',188,139,'Talk'], ['younger',356,143,'Talk'], ['return',273,104,'Enter']]
  ],
  terminals: [54,115,175,237,297,358,418],
  faults: [4,1,6],
  gates: ['02','03','08'],
  // Only interaction hints for this build. A future dialogue can use room,
  // progress and character ID without changing the map or sprite sheets.
  talk(id, room, progress) {
    if (room === 3) return id === 'elder' ? 'There. Between us.' : 'Go ahead. I’ll hold it open.'
    if (id === 'elder') return progress ? 'It’s open. The middle one.' : 'See the number over the seats? Punch it in at the machine on the right.'
    return progress === 3 ? 'The door at the end just opened.' :
      'Hold Trace. Six screens should say zero. Unplug the other one.\nAnd keep checking. It moves.'
  }
}
