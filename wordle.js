// ══════════════════════════════════════════════════════════════════
// STANDALONE WORDLE + SUDOKU
// Delete this file + its <script> tag + Q10/Q11 entries in
// QUESTIONS to remove entirely.
// ══════════════════════════════════════════════════════════════════

(function () {

  // ── shared styles ─────────────────────────────────────────────────
  const SHARED_CSS = `
.puzzle-hidden-input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 1px; height: 1px;
  left: -9999px;
}

/* ── Wordle ── */
#wordle-container {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  justify-content: center;
  gap: 10px;
  padding: 6px 4px 4px;
  width: 100%;
  box-sizing: border-box;
}
#wordle-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
#wordle-right {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  align-self: stretch;
}
#wordle-grid {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 0 auto;
}
.wordle-row {
  display: flex;
  gap: 5px;
  justify-content: center;
}
.wordle-tile {
  width: 36px;
  height: 36px;
  border: 3px solid #888;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-family: 'Press Start 2P', monospace;
  text-transform: uppercase;
  color: #fff;
  background: #222;
  image-rendering: pixelated;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box;
}
.wordle-tile.future   { cursor: default; opacity: 0.5; }
.wordle-tile.active-cursor { border-color: #fff; }
.wordle-tile.locked   { border-color: #4CAF50; color: #4CAF50; }
.wordle-tile.correct  { background: #4CAF50; border-color: #4CAF50; color: #fff; }
.wordle-tile.present  { background: #c9b458; border-color: #c9b458; color: #fff; }
.wordle-tile.absent   { background: #444;    border-color: #444;    color: #fff; }
#wordle-hint {
  font-size: 0.4rem;
  color: #aaa;
  font-family: 'Press Start 2P', monospace;
  text-align: center;
}
.puzzle-submit-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 0.5rem;
  background: #3a3a3a;
  color: #fff;
  border: 2px solid #aaa;
  padding: 6px 14px;
  cursor: pointer;
  image-rendering: pixelated;
}
.puzzle-submit-btn:hover { background: #555; }
.puzzle-submit-btn:active { background: #222; }

/* ── Sudoku ── */
#sudoku-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 6px 4px 4px;
  width: 100%;
  box-sizing: border-box;
}
#sudoku-grid {
  display: grid;
  grid-template-columns: repeat(6, 38px);
  grid-template-rows:    repeat(6, 38px);
  gap: 0;
  border: 3px solid #fff;
  margin: 0 auto;
}
.sudoku-tile {
  width: 38px;
  height: 38px;
  border: 1px solid #555;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
  font-family: 'Press Start 2P', monospace;
  color: #fff;
  background: #222;
  cursor: pointer;
  user-select: none;
  box-sizing: border-box;
}
.sudoku-tile.prefilled {
  color: #aaa;
  cursor: default;
  background: #2a2a2a;
}
.sudoku-tile.active-cursor { background: #333; outline: 2px solid #fff; outline-offset: -2px; z-index: 1; }
.sudoku-tile.wrong         { color: #e74c3c; }
.sudoku-tile.correct-cell  { color: #4CAF50; }
/* thick box borders — 2-row × 3-col boxes */
.sudoku-tile[data-col="2"] { border-right: 3px solid #aaa; }
.sudoku-tile[data-row="1"] { border-bottom: 3px solid #aaa; }
.sudoku-tile[data-row="3"] { border-bottom: 3px solid #aaa; }
#sudoku-hint {
  font-size: 0.4rem;
  color: #aaa;
  font-family: 'Press Start 2P', monospace;
  text-align: center;
}
`;

  function injectStyles() {
    if (document.getElementById('puzzle-style')) return;
    const s = document.createElement('style');
    s.id = 'puzzle-style';
    s.textContent = SHARED_CSS;
    document.head.appendChild(s);
  }

  // ════════════════════════════════════════════════════════════════
  // WORDLE
  // ════════════════════════════════════════════════════════════════
  const WORD      = '30th';
  const MAX_TRIES = 6;
  const WORD_LEN  = WORD.length;

  let wCurrentRow = 0;
  let wCurrentCol = 0;
  let wTiles      = [];
  let wLocked     = [];
  let wKeyMap     = {};
  let wHiddenInput = null;
  let wActiveQ    = null;

  function renderWordleInput(q) {
    injectStyles();
    wActiveQ    = q;
    wCurrentRow = 0;
    wCurrentCol = 0;
    wTiles      = [];
    wLocked     = new Array(WORD_LEN).fill(null);
    wKeyMap     = {};

    const battleMenu = document.getElementById('battle-menu');
    battleMenu.innerHTML = '';
    battleMenu.classList.remove('hidden');
    battleMenu.style.display = 'block';

    const container = document.createElement('div');
    container.id = 'wordle-container';

    wHiddenInput = document.createElement('input');
    wHiddenInput.className = 'puzzle-hidden-input';
    wHiddenInput.type = 'text';
    wHiddenInput.autocomplete = 'off';
    wHiddenInput.autocorrect  = 'off';
    wHiddenInput.autocapitalize = 'none';
    wHiddenInput.spellcheck   = false;
    container.appendChild(wHiddenInput);

    const grid = document.createElement('div');
    grid.id = 'wordle-grid';
    for (let r = 0; r < MAX_TRIES; r++) {
      const row = document.createElement('div');
      row.className = 'wordle-row';
      wTiles[r] = [];
      for (let c = 0; c < WORD_LEN; c++) {
        const tile = document.createElement('div');
        tile.className = 'wordle-tile';
        tile.dataset.row = r;
        tile.dataset.col = c;
        tile.addEventListener('click', () => wOnTileClick(r, c));
        row.appendChild(tile);
        wTiles[r][c] = tile;
      }
      grid.appendChild(row);
    }
    const left = document.createElement('div');
    left.id = 'wordle-left';
    left.appendChild(grid);

    const hint = document.createElement('div');
    hint.id = 'wordle-hint';
    hint.textContent = 'TAP A BOX TO TYPE';
    left.appendChild(hint);
    container.appendChild(left);

    const right = document.createElement('div');
    right.id = 'wordle-right';
    const submitBtn = document.createElement('button');
    submitBtn.className = 'puzzle-submit-btn';
    submitBtn.textContent = 'SUBMIT';
    submitBtn.addEventListener('click', wSubmitGuess);
    right.appendChild(submitBtn);
    container.appendChild(right);

    battleMenu.appendChild(container);

    wHiddenInput.addEventListener('keydown', wOnKey);
    wHiddenInput.addEventListener('input', (e) => {
      if (e.inputType === 'deleteContentBackward') { wHiddenInput.value = ''; wHandleBackspace(); return; }
      const ch = wHiddenInput.value.slice(-1).toLowerCase();
      wHiddenInput.value = '';
      if (/^[a-z0-9]$/.test(ch)) wTypeLetter(ch);
    });

    wUpdateRowStates();
    wFocusTile(0);
  }

  function wUpdateRowStates() {
    for (let r = 0; r < MAX_TRIES; r++) {
      for (let c = 0; c < WORD_LEN; c++) {
        wTiles[r][c].classList.toggle('future', r > wCurrentRow);
      }
    }
  }

  function wOnTileClick(r, c) {
    if (r !== wCurrentRow) return;
    if (wLocked[c] !== null) return;
    wFocusTile(c);
  }

  function wFocusTile(col) {
    for (let c = 0; c < WORD_LEN; c++) wTiles[wCurrentRow][c].classList.remove('active-cursor');
    wCurrentCol = col;
    if (wLocked[col] === null) wTiles[wCurrentRow][col].classList.add('active-cursor');
    wHiddenInput.focus({ preventScroll: true });
  }

  function wOnKey(e) {
    if (wCurrentRow >= MAX_TRIES) return;
    if (e.key === 'Enter')     { e.preventDefault(); wSubmitGuess(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); wHandleBackspace(); return; }
    const ch = e.key.toLowerCase();
    if (/^[a-z0-9]$/.test(ch)) { e.preventDefault(); wTypeLetter(ch); }
  }

  function wTypeLetter(ch) {
    let col = wCurrentCol;
    while (col < WORD_LEN && wLocked[col] !== null) col++;
    if (col >= WORD_LEN) return;
    wTiles[wCurrentRow][col].textContent = ch.toUpperCase();
    wTiles[wCurrentRow][col].classList.remove('active-cursor');
    let next = col + 1;
    while (next < WORD_LEN && wLocked[next] !== null) next++;
    if (next < WORD_LEN) { wFocusTile(next); } else { wCurrentCol = col; }
  }

  function wHandleBackspace() {
    let col = wCurrentCol;
    if (wLocked[col] === null && wTiles[wCurrentRow][col].textContent !== '') {
      wTiles[wCurrentRow][col].textContent = '';
      wFocusTile(col);
      return;
    }
    let prev = col - 1;
    while (prev >= 0 && wLocked[prev] !== null) prev--;
    if (prev < 0) return;
    wTiles[wCurrentRow][prev].textContent = '';
    wFocusTile(prev);
  }

  function wSubmitGuess() {
    for (let c = 0; c < WORD_LEN; c++) {
      if (wLocked[c] === null && !wTiles[wCurrentRow][c].textContent) return;
    }
    let guess = '';
    for (let c = 0; c < WORD_LEN; c++) guess += wTiles[wCurrentRow][c].textContent.toLowerCase();

    for (let c = 0; c < WORD_LEN; c++) wTiles[wCurrentRow][c].classList.remove('active-cursor');
    wColorRow(wCurrentRow, guess);
    const won = guess === WORD;
    wCurrentRow++;
    wCurrentCol = 0;

    if (won) {
      document.getElementById('wordle-hint').textContent = '✓ CORRECT!';
      wHiddenInput.removeEventListener('keydown', wOnKey);
      setTimeout(() => processAnswer(true, wActiveQ), 500);
      return;
    }
    if (wCurrentRow < MAX_TRIES) {
      for (let c = 0; c < WORD_LEN; c++) {
        if (wLocked[c] !== null) {
          wTiles[wCurrentRow][c].textContent = wLocked[c].toUpperCase();
          wTiles[wCurrentRow][c].classList.add('locked');
        }
      }
      wApplyHints();
      wUpdateRowStates();
      wFocusTile(wFirstEditableCol());
      document.getElementById('wordle-hint').textContent = 'TAP A BOX TO TYPE';
    } else {
      document.getElementById('wordle-hint').textContent = 'WORD WAS: ' + WORD.toUpperCase();
      wHiddenInput.removeEventListener('keydown', wOnKey);
      setTimeout(() => processAnswer(false, wActiveQ), 800);
    }
  }

  function wFirstEditableCol() {
    for (let c = 0; c < WORD_LEN; c++) if (wLocked[c] === null) return c;
    return 0;
  }

  function wApplyHints() {
    if (wCurrentRow === MAX_TRIES - 2 && !wAnyGreen()) wSetLocked(2, 't');
    if (wCurrentRow === MAX_TRIES - 1 && !wAnyDigitGreen()) wSetLocked(0, '3');
  }

  function wAnyGreen() {
    for (let r = 0; r < wCurrentRow; r++)
      for (let c = 0; c < WORD_LEN; c++)
        if (wTiles[r][c].classList.contains('correct')) return true;
    return false;
  }

  function wAnyDigitGreen() {
    for (let r = 0; r < wCurrentRow; r++)
      for (let c = 0; c < WORD_LEN; c++) {
        const t = wTiles[r][c];
        if (t.classList.contains('correct') && /[30]/.test(t.textContent)) return true;
      }
    return false;
  }

  function wSetLocked(col, ch) {
    wLocked[col] = ch;
    const tile = wTiles[wCurrentRow][col];
    tile.textContent = ch.toUpperCase();
    tile.classList.add('locked');
    tile.classList.remove('active-cursor');
  }

  function wColorRow(row, guess) {
    const result = wEvaluate(guess, WORD);
    const P = { correct: 3, present: 2, absent: 1 };
    result.forEach((state, c) => {
      wTiles[row][c].classList.add(state);
      const ch = guess[c];
      if (!wKeyMap[ch] || P[state] > P[wKeyMap[ch]]) wKeyMap[ch] = state;
    });
  }

  function wEvaluate(guess, answer) {
    const result = new Array(WORD_LEN).fill('absent');
    const ans    = answer.split('');
    const used   = new Array(WORD_LEN).fill(false);
    for (let i = 0; i < WORD_LEN; i++) if (guess[i] === ans[i]) { result[i] = 'correct'; used[i] = true; }
    for (let i = 0; i < WORD_LEN; i++) {
      if (result[i] === 'correct') continue;
      for (let j = 0; j < WORD_LEN; j++) {
        if (!used[j] && guess[i] === ans[j]) { result[i] = 'present'; used[j] = true; break; }
      }
    }
    return result;
  }

  // ════════════════════════════════════════════════════════════════
  // SUDOKU  (4×4, digits 1–4)
  // ════════════════════════════════════════════════════════════════
  let sTiles     = [];   // sTiles[row][col]
  let sPrefilled = [];   // sPrefilled[row][col] = true if locked
  let sSolution  = [];
  let sActiveQ   = null;
  let sHiddenInput = null;
  let sFocusRow  = 0;
  let sFocusCol  = 0;
  const S_SIZE   = 6;

  function renderSudokuInput(q) {
    injectStyles();
    sActiveQ  = q;
    sTiles    = [];
    sPrefilled = [];
    sSolution  = q.solution;
    sFocusRow  = -1;
    sFocusCol  = -1;

    const battleMenu = document.getElementById('battle-menu');
    battleMenu.innerHTML = '';
    battleMenu.classList.remove('hidden');
    battleMenu.style.display = 'block';

    const container = document.createElement('div');
    container.id = 'sudoku-container';

    sHiddenInput = document.createElement('input');
    sHiddenInput.className = 'puzzle-hidden-input';
    sHiddenInput.type = 'text';
    sHiddenInput.autocomplete   = 'off';
    sHiddenInput.autocorrect    = 'off';
    sHiddenInput.autocapitalize = 'none';
    sHiddenInput.inputmode      = 'numeric';
    sHiddenInput.spellcheck     = false;
    container.appendChild(sHiddenInput);

    const grid = document.createElement('div');
    grid.id = 'sudoku-grid';

    for (let r = 0; r < S_SIZE; r++) {
      sTiles[r]     = [];
      sPrefilled[r] = [];
      for (let c = 0; c < S_SIZE; c++) {
        const val = q.puzzle[r][c];
        const tile = document.createElement('div');
        tile.className = 'sudoku-tile';
        tile.dataset.row = r;
        tile.dataset.col = c;
        if (val !== 0) {
          tile.textContent = val;
          tile.classList.add('prefilled');
          sPrefilled[r][c] = true;
        } else {
          sPrefilled[r][c] = false;
          tile.addEventListener('click', () => sFocusTile(r, c));
        }
        grid.appendChild(tile);
        sTiles[r][c] = tile;
      }
    }
    container.appendChild(grid);

    const hint = document.createElement('div');
    hint.id = 'sudoku-hint';
    hint.textContent = 'TAP A BOX — TYPE 1-6';
    container.appendChild(hint);

    const submitBtn = document.createElement('button');
    submitBtn.className = 'puzzle-submit-btn';
    submitBtn.textContent = 'SUBMIT';
    submitBtn.addEventListener('click', sSubmit);
    container.appendChild(submitBtn);

    battleMenu.appendChild(container);

    sHiddenInput.addEventListener('keydown', sOnKey);
    sHiddenInput.addEventListener('input', (e) => {
      if (e.inputType === 'deleteContentBackward') { sHiddenInput.value = ''; sClearCurrent(); return; }
      const ch = sHiddenInput.value.slice(-1);
      sHiddenInput.value = '';
      if (/^[1-6]$/.test(ch)) sTypeDigit(ch);
    });
  }

  function sFocusTile(r, c) {
    // clear previous cursor
    if (sFocusRow >= 0) sTiles[sFocusRow][sFocusCol].classList.remove('active-cursor');
    sFocusRow = r;
    sFocusCol = c;
    sTiles[r][c].classList.add('active-cursor');
    sHiddenInput.focus({ preventScroll: true });
  }

  function sOnKey(e) {
    if (sFocusRow < 0) return;
    if (e.key === 'Enter')     { e.preventDefault(); sSubmit(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); sClearCurrent(); return; }
    if (e.key === 'Delete')    { e.preventDefault(); sClearCurrent(); return; }
    // arrow navigation
    const moves = { ArrowUp: [-1,0], ArrowDown: [1,0], ArrowLeft: [0,-1], ArrowRight: [0,1] };
    if (moves[e.key]) {
      e.preventDefault();
      let nr = sFocusRow + moves[e.key][0];
      let nc = sFocusCol + moves[e.key][1];
      if (nr >= 0 && nr < S_SIZE && nc >= 0 && nc < S_SIZE && !sPrefilled[nr][nc]) sFocusTile(nr, nc);
      return;
    }
    if (/^[1-6]$/.test(e.key)) {
      e.preventDefault();
      sTypeDigit(e.key);
    }
  }

  function sTypeDigit(d) {
    const tile = sTiles[sFocusRow][sFocusCol];
    tile.textContent = d;
    tile.classList.remove('wrong', 'correct-cell');
    // auto-advance to next empty editable tile
    for (let r = sFocusRow; r < S_SIZE; r++) {
      for (let c = (r === sFocusRow ? sFocusCol + 1 : 0); c < S_SIZE; c++) {
        if (!sPrefilled[r][c] && !sTiles[r][c].textContent) { sFocusTile(r, c); return; }
      }
    }
    // wrap: find any empty cell
    for (let r = 0; r < S_SIZE; r++)
      for (let c = 0; c < S_SIZE; c++)
        if (!sPrefilled[r][c] && !sTiles[r][c].textContent) { sFocusTile(r, c); return; }
  }

  function sClearCurrent() {
    if (sFocusRow < 0) return;
    sTiles[sFocusRow][sFocusCol].textContent = '';
    sTiles[sFocusRow][sFocusCol].classList.remove('wrong', 'correct-cell');
  }

  function sSubmit() {
    // check all filled
    for (let r = 0; r < S_SIZE; r++)
      for (let c = 0; c < S_SIZE; c++)
        if (!sPrefilled[r][c] && !sTiles[r][c].textContent) {
          document.getElementById('sudoku-hint').textContent = 'FILL ALL BOXES FIRST!';
          return;
        }

    let wrongCount = 0;
    for (let r = 0; r < S_SIZE; r++) {
      for (let c = 0; c < S_SIZE; c++) {
        if (sPrefilled[r][c]) continue;
        const val = parseInt(sTiles[r][c].textContent);
        if (val === sSolution[r][c]) {
          sTiles[r][c].classList.remove('wrong');
          sTiles[r][c].classList.add('correct-cell');
        } else {
          sTiles[r][c].classList.remove('correct-cell');
          sTiles[r][c].classList.add('wrong');
          wrongCount++;
        }
      }
    }

    if (wrongCount === 0) {
      document.getElementById('sudoku-hint').textContent = '✓ CORRECT!';
      sHiddenInput.removeEventListener('keydown', sOnKey);
      setTimeout(() => processAnswer(true, sActiveQ), 500);
      return;
    }

    // wrong cells → take damage (1 HP per wrong cell)
    const hint = document.getElementById('sudoku-hint');
    hint.textContent = `${wrongCount} WRONG — TAKING DAMAGE!`;
    sHiddenInput.removeEventListener('keydown', sOnKey);

    applyHits(wrongCount, sActiveQ, () => {
      // survived — re-enable input so player can fix wrong cells
      sHiddenInput.addEventListener('keydown', sOnKey);
      hint.textContent = 'FIX THE RED CELLS';
      // focus first wrong cell
      for (let r = 0; r < S_SIZE; r++)
        for (let c = 0; c < S_SIZE; c++)
          if (!sPrefilled[r][c] && sTiles[r][c].classList.contains('wrong')) {
            sFocusTile(r, c); return;
          }
    });
  }

  // ── expose ───────────────────────────────────────────────────────
  window.renderWordleInput  = renderWordleInput;
  window.renderSudokuInput  = renderSudokuInput;

})();
