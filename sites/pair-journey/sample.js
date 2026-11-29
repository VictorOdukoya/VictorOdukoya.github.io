const topics = [...document.querySelectorAll('.topics button')];
const board = document.querySelector('.board');
const feedback = document.querySelector('#feedback');
const replay = document.querySelector('#reset');
const score = document.querySelector('#count');
const columns = ['left', 'right'].map(id => document.getElementById(id));
let activeTopic = topics[0];
let selection = [null, null];
let matches = 0;

function choose(side, button) {
  selection[side]?.setAttribute('aria-pressed', 'false');
  selection[side] = button;
  button.setAttribute('aria-pressed', 'true');
  feedback.textContent = '';
  if (!selection.every(Boolean)) return;
  const matched = selection[0].dataset.pair === selection[1].dataset.pair;
  for (const card of selection) {
    card.setAttribute('aria-pressed', 'false');
    if (matched) {
      card.disabled = true;
      card.textContent += ' ✓';
    }
  }
  selection = [null, null];
  if (matched) score.textContent = String(++matches);
  feedback.textContent = matches === 3 ? board.dataset.done : matched ? board.dataset.hit : board.dataset.miss;
  replay.hidden = matches !== 3;
  if (matched) (columns[0].querySelector('button:enabled') || replay).focus({preventScroll: true});
}

function start(topic) {
  activeTopic = topic;
  matches = 0;
  selection = [null, null];
  score.textContent = '0';
  feedback.textContent = '';
  replay.hidden = true;
  document.getElementById('round-topic').textContent = topic.textContent;
  topics.forEach(item => item.setAttribute('aria-pressed', String(item === topic)));
  const words = JSON.parse(topic.dataset.words);
  const order = Math.random() < .5 ? [1, 2, 0] : [2, 0, 1];
  columns.forEach((column, side) => {
    column.replaceChildren(...(side === 0 ? [0, 1, 2] : order).map(index => {
      const card = document.createElement('button');
      card.type = 'button';
      card.textContent = words[index * 2 + side];
      card.dataset.pair = String(index);
      card.setAttribute('aria-pressed', 'false');
      card.addEventListener('click', () => choose(side, card));
      return card;
    }));
  });
}

topics.forEach(topic => topic.addEventListener('click', () => start(topic)));
replay.addEventListener('click', () => { start(activeTopic); columns[0].querySelector('button').focus(); });
start(activeTopic);
