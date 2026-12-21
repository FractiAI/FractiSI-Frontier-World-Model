// Editorial art only. Never replace a paper's figures or the Test Drive diagrams.
const prints = {
  world: 'Three satellites orbit one shared globe.',
  workstation: 'Pru Mendez and Daniel Ari Friedman stand before consoles and one glowing globe.',
  memory: 'An orange ribbon winds around a reel-to-reel memory bank.',
  signal: 'Two radio dishes communicate with an orbiting satellite.',
  geometry: 'Geometric solids in orbit above a vermilion horizon.',
  lab: 'A microscope surrounded by tiny orbiting worlds.',
  lens: 'Pru Mendez studies a field of planets through a telescope.',
  rhyme: 'Three boomerang shapes trace the flight of a rocket.',
};

// Use the same motif for a paper, its executive brief and its lab landing page.
function topic(slug) {
  if (/library|research|cosmic|wmap|xray|neutron/.test(slug)) return 'lens';
  if (/wet-lab|wiring|cancer|dnmt3a|sod1|inbreeding/.test(slug)) return 'lab';
  if (/theorem|mathematics|lean-|octaves|holographic/.test(slug)) return 'geometry';
  if (/memory|footprint|shared-world|continuity/.test(slug)) return 'memory';
  if (/newsroom|radar|attention|aware|symposium/.test(slug)) return 'signal';
  if (/platform|gateway|adversarial|trgm|friction/.test(slug)) return 'workstation';
  if (/rhym|goldilocks/.test(slug)) return 'rhyme';
  return 'world';
}

export function editorialPlate(slug) {
  if (slug === 'cigar-lounge-program') {
    return '<img class="editorial-plate" loading="lazy" src="/media/grand-story/wc-bachdoor.png" width="1600" height="900" alt="A lantern-lit promenade overlooking the musical ship at dusk.">';
  }
  const print = topic(slug);
  return `<img class="editorial-plate" loading="lazy" src="/media/retro-${print}.webp" width="1280" height="720" alt="${prints[print]}">`;
}
