// Built-in Hall of Fame. A "HallOfFame" tab in your Google Sheet replaces it.
const hall = document.querySelector('#hall');
if (hall) HALL.forEach(h => {
  const card = Object.assign(document.createElement('article'), { className: 'card' });
  [['small', h.role], ['h2', h.title], ['p', h.names], ['span', h.tag, 'tag ' + h.colour]].forEach(([tag, text, cls]) =>
    card.append(Object.assign(document.createElement(tag), { textContent: text, className: cls || '' })));
  hall.append(card);
});
