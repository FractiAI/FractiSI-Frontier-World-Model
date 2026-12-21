// The probabilities always follow the full model's top token, even when a different token wins.
export function percent(value) {
  return value > 0 && value < 0.0005 ? '<0.05%' : `${(value * 100).toFixed(1)}%`;
}

export function tokenLabel(token) {
  if (token === ' ') return '[space]';
  if (/^_+$/.test(token.trim())) return `${token.trim().length} underscores`;
  return token.trim();
}

export function readLayer(trace, mode, layer) {
  const row = trace.layers[layer - 1];
  const selected = row[mode];
  const original = tokenLabel(trace.final.topToken);
  const changed = tokenLabel(selected.topToken);
  const last = trace.layers.length;
  const skip = mode === 'withoutLayer';
  const condition = skip ? `Without layer ${layer}` : `After layer ${layer}`;
  const note = skip
    ? `Each bar shows the chance of “${original}” with one layer skipped. Taller bars mean higher probability.`
    : `Each bar projects the chance of “${original}” after that layer. Only the last is the model’s actual prediction.`;
  return {
    original, changed, condition, note,
    probability: `Chance of “${original}”: ${percent(trace.final.targetProbability)} → ${percent(selected.targetProbability)}`,
    values: trace.layers.map((entry) => entry[mode].targetProbability),
    sliderLabel: `Layer ${layer} of ${last}`,
  };
}

function mount(root, traces) {
  const get = (selector) => root.querySelector(selector);
  const country = get('#country');
  const slider = get('#layer');
  const plot = get('.scope-plot');
  const modes = root.querySelectorAll('[data-mode]');
  let mode = 'withoutLayer';
  const bars = traces[0].layers.map(() => plot.appendChild(document.createElement('span')));

  function render() {
    const trace = traces.find((item) => item.prompt === `The capital of ${country.value} is`);
    const layer = Number(slider.value);
    const view = readLayer(trace, mode, layer);
    for (const key of ['original', 'condition', 'changed', 'probability']) {
      get(`#${key}`).textContent = view[key];
    }
    get('#mode-note').textContent = view.note;
    slider.setAttribute('aria-valuetext', view.sliderLabel);
    for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    bars.forEach((bar, i) => {
      bar.style.setProperty('--height', `${view.values[i] * 100}%`);
      bar.classList.toggle('selected', i + 1 === layer);
    });
  }

  for (const button of modes) button.addEventListener('click', () => {
    mode = button.dataset.mode;
    render();
  });
  slider.addEventListener('input', render);
  country.addEventListener('change', render);
  plot.addEventListener('click', (event) => {
    const index = bars.indexOf(event.target);
    if (index < 0) return;
    slider.value = index + 1;
    render();
  });
  render();
  get('#trace-example').hidden = true;
  get('#trace-controls').hidden = false;
}

if (typeof document !== 'undefined') {
  const root = document.getElementById('inside-ai');
  fetch('/research/inside-ai.json')
    .then((response) => {
      if (!response.ok) throw new Error(`Trace data: HTTP ${response.status}`);
      return response.json();
    })
    .then(({ traces }) => mount(root, traces))
    .catch(() => {
      root.querySelector('#trace-example').append(' Interactive replay unavailable. See the data below.');
    });
}
