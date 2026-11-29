(function () {
  'use strict';
  const roundKey = 'toeic100_round_v1';

  function currentRound() {
    try {
      const value = localStorage.getItem(roundKey) || '';
      return /^[a-z0-9-]{1,64}$/.test(value) ? value : '';
    } catch (_) {
      return '';
    }
  }

  function stateKey(base, round) {
    return round ? base + ':round:' + round : base;
  }

  function readPart(base, total, round) {
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(stateKey(base, round)) || 'null');
    } catch (_) {}
    function clamp(value) {
      return Number.isInteger(value) ? Math.min(total, Math.max(0, value)) : 0;
    }
    const best = Math.max(clamp(saved?.best), clamp(saved?.index));
    return { best, atVictory: clamp(saved?.index) === total, done: best === total || (Number.isInteger(saved?.finishes) && saved.finishes > 0) };
  }

  function beginRound() {
    const value = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(roundKey, value);
    return value;
  }

  window.ToeicProgress = Object.freeze({ roundKey, currentRound, stateKey, readPart, beginRound });
})();
