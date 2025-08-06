var countEl = document.getElementById('count');
var maxTimeEl = document.getElementById('max-time');
var generateBtn = document.getElementById('generate');
var solveBtn = document.getElementById('solve');
var clearBtn = document.getElementById('clear');
var timelineEl = document.getElementById('timeline');
var statsEl = document.getElementById('stats');
var summaryEl = document.getElementById('summary');

var intervals = [];
var manualPick = new Set();
var greedyPick = new Set();

generateBtn.onclick = generate;
solveBtn.onclick = runGreedy;
clearBtn.onclick = function () {
  manualPick.clear();
  greedyPick.clear();
  render();
};

generate();

function generate() {
  var count = clamp(parseInt(countEl.value, 10), 5, 40, 16);
  var maxT = clamp(parseInt(maxTimeEl.value, 10), 20, 200, 80);

  intervals = [];
  manualPick.clear();
  greedyPick.clear();

  for (var i = 0; i < count; i++) {
    var start = Math.floor(Math.random() * (maxT - 5));
    var len = 2 + Math.floor(Math.random() * 18);
    var end = Math.min(maxT, start + len);
    intervals.push({ id: i + 1, start: start, end: end });
  }

  intervals.sort(function (a, b) {
    if (a.start !== b.start) return a.start - b.start;
    return a.end - b.end;
  });

  statsEl.textContent = 'Generated ' + intervals.length + ' intervals on [0,' + maxT + ']. Click rows to make your own picks.';
  render();
}

function runGreedy() {
  greedyPick.clear();

  var sorted = intervals.slice().sort(function (a, b) {
    if (a.end !== b.end) return a.end - b.end;
    return a.start - b.start;
  });

  var lastEnd = -Infinity;
  for (var i = 0; i < sorted.length; i++) {
    if (sorted[i].start >= lastEnd) {
      greedyPick.add(sorted[i].id);
      lastEnd = sorted[i].end;
    }
  }

  render();
}

function render() {
  timelineEl.innerHTML = '';
  if (!intervals.length) return;

  var maxT = 0;
  for (var i = 0; i < intervals.length; i++) {
    if (intervals[i].end > maxT) maxT = intervals[i].end;
  }

  for (var i = 0; i < intervals.length; i++) {
    var iv = intervals[i];
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'row';
    if (manualPick.has(iv.id)) row.classList.add('manual');
    if (greedyPick.has(iv.id)) row.classList.add('greedy');

    row.onclick = onToggle(iv.id);

    var meta = document.createElement('div');
    meta.className = 'meta';
    meta.innerHTML = '<strong>I' + iv.id + '</strong><span>[' + iv.start + ', ' + iv.end + ')</span>';

    var track = document.createElement('div');
    track.className = 'track';

    var block = document.createElement('div');
    block.className = 'block';
    block.style.left = ((iv.start / maxT) * 100) + '%';
    block.style.width = (((iv.end - iv.start) / maxT) * 100) + '%';

    track.appendChild(block);
    row.appendChild(meta);
    row.appendChild(track);
    timelineEl.appendChild(row);
  }

  var manualValid = isCompatible(manualPick);
  var greedyCount = greedyPick.size;
  var manualCount = manualPick.size;

  summaryEl.textContent =
    'Manual picks=' + manualCount + (manualValid ? ' (compatible)' : ' (overlapping)')
    + ' | Greedy picks=' + greedyCount + '.';
}

function onToggle(id) {
  return function () {
    if (manualPick.has(id)) manualPick.delete(id);
    else manualPick.add(id);
    render();
  };
}

function isCompatible(pickSet) {
  var chosen = intervals.filter(function (iv) {
    return pickSet.has(iv.id);
  });

  chosen.sort(function (a, b) {
    return a.start - b.start;
  });

  for (var i = 1; i < chosen.length; i++) {
    if (chosen[i].start < chosen[i - 1].end) return false;
  }
  return true;
}

function clamp(n, min, max, fallback) {
  if (isNaN(n)) return fallback;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}
