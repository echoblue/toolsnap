(function () {
  var search = document.getElementById('toolSearch');
  if (!search) return;

  var cards = Array.from(document.querySelectorAll('.tool-card'));
  var emptyState = document.getElementById('emptyState');

  search.addEventListener('input', function () {
    var query = search.value.trim().toLowerCase();
    var visible = 0;

    cards.forEach(function (card) {
      var haystack = (card.textContent + ' ' + (card.dataset.keywords || '')).toLowerCase();
      var matched = !query || haystack.includes(query);
      card.style.display = matched ? 'flex' : 'none';
      if (matched) visible += 1;
    });

    if (emptyState) emptyState.style.display = visible ? 'none' : 'block';
  });
})();
