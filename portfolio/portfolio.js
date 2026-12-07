const filters = document.querySelector('.filters');
const cards = Array.from(document.querySelectorAll('.projects article'));
const status = document.querySelector('#result-count');

filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected) return;

  const category = selected.dataset.filter;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  let visible = 0;
  for (const card of cards) {
    card.hidden = category !== 'all' && card.dataset.topic !== category;
    if (!card.hidden) visible++;
  }
  status.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'} shown`;
});
