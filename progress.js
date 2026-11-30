(function () {
  'use strict';
  const roundKey = 'toeic100_round_v1';

  function currentMode() {
    return new URLSearchParams(location.search).get('mode') === 'continue' ? 'continue' : 'challenge';
  }

  function modeUrl(url, mode) {
    return url + (mode === 'continue' ? '?mode=continue' : '');
  }

  function roundKeyFor(mode) {
    return mode === 'continue' ? roundKey + ':continue' : roundKey;
  }

  function currentRound(mode) {
    try {
      const value = localStorage.getItem(roundKeyFor(mode)) || '';
      return /^[a-z0-9-]{1,64}$/.test(value) ? value : '';
    } catch (_) {
      return '';
    }
  }

  function stateKey(base, round, mode) {
    if (mode === 'continue') base += ':continue';
    return round ? base + ':round:' + round : base;
  }

  function readPart(base, total, round, mode) {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(stateKey(base, round, mode)) || 'null');
    } catch (_) {}
    function clamp(value) {
      return Number.isInteger(value) ? Math.min(total, Math.max(0, value)) : 0;
    }
    const best = Math.max(clamp(saved?.best), clamp(saved?.index));
    return { best, atVictory: clamp(saved?.index) === total, done: best === total || (Number.isInteger(saved?.finishes) && saved.finishes > 0) };
  }

  function beginRound(mode) {
    const value = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(roundKeyFor(mode), value);
    return value;
  }

  window.ToeicProgress = Object.freeze({ roundKeyFor, currentMode, modeUrl, currentRound, stateKey, readPart, beginRound });
})();
