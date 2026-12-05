(() => {
  const figure = document.querySelector('.corpus-mix');
  const modes = figure.querySelector('.mix-modes');
  const wheel = figure.querySelector('.mix-wheel');
  const arcs = wheel.querySelector('.mix-arcs');
  const value = wheel.querySelector('.wheel-value');
  const name = wheel.querySelector('.wheel-name');
  const panels = [...figure.querySelectorAll('[data-unit]')];
  const remembered = new Map();
  let buttons = [];
  let panel;

  function select(index) {
    remembered.set(panel, index);
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      arcs.children[i].classList.toggle('selected', i === index);
    });
    value.textContent = buttons[index].querySelector('b').textContent;
    name.textContent = buttons[index].querySelector('span').textContent;
  }

  function show(view) {
    panel = panels.find(item => item.dataset.unit === view);
    panels.forEach(item => { item.hidden = item !== panel; });
    for (const button of modes.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
    buttons = [...panel.querySelectorAll('button')];
    let position = 0;
    arcs.replaceChildren(...buttons.map((button, index) => {
      const share = parseFloat(button.querySelector('b').textContent);
      const arc = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      arc.setAttribute('cx', 64);
      arc.setAttribute('cy', 64);
      arc.setAttribute('r', 48);
      arc.setAttribute('pathLength', 100);
      arc.setAttribute('stroke', getComputedStyle(button).getPropertyValue('--slice-tone').trim());
      arc.setAttribute('stroke-dasharray', (share - 0.85) + ' ' + (100 - share + 0.85));
      arc.setAttribute('stroke-dashoffset', -position);
      arc.addEventListener('click', () => select(index));
      position += share;
      return arc;
    }));
    select(remembered.get(panel) ?? 0);
  }

  modes.addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (button) show(button.dataset.view);
  });
  panels.forEach(item => item.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) select(buttons.indexOf(button));
  }));
  window.addEventListener('portfolio-language', () => select(remembered.get(panel)));
  modes.hidden = false;
  wheel.hidden = false;
  show('genre');
})();
