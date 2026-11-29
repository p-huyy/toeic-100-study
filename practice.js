(async function () {
  'use strict';
  const part = document.documentElement.dataset.part;
  if (!/^[567]$/.test(part)) return;
  const progress = window.ToeicProgress;
  const round = progress.currentRound();
  const baseKey = 'toeic100_vuotai_part' + part + '_v1';

  try {
    const [response, theme] = await Promise.all([
      fetch('content/part' + part + '.html', { credentials: 'same-origin' }),
      fetch('study.css', { credentials: 'same-origin' }).catch(() => null)
    ]);
    if (!response.ok) throw new Error('Unable to load the question bank');
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const oldScript = source.querySelector('body > script');
    const victory = source.getElementById('victory');
    const restart = source.getElementById('victoryRestart');
    const keyStatement = "var KEY='" + baseKey + "';";
    if (!oldScript || !victory || !restart || !oldScript.textContent.includes(keyStatement)) {
      throw new Error('Unexpected practice page structure');
    }

    const program = oldScript.textContent.replace(
      keyStatement,
      'var KEY=' + JSON.stringify(progress.stateKey(baseKey, round)) + ';'
    ).replace('Chính xác! +1 câu 🔥', 'Chính xác!');
    oldScript.remove();

    const link = source.createElement('a');
    link.className = 'victory-home';
    link.href = 'index.html';
    link.textContent = '← Quay về chọn Part';
    victory.insertBefore(link, restart);

    const style = source.createElement('style');
    style.textContent = [
      'a.victory-home{display:flex;align-items:center;justify-content:center;max-width:365px;min-height:56px;margin:22px auto 0;padding:14px 18px;border-radius:13px;background:#5348c4;color:#fff;text-decoration:none;font-size:17px;font-weight:900;line-height:1.35;box-shadow:0 9px 22px rgba(83,72,196,.22)}',
      'a.victory-home:hover{background:#4338aa}',
      'a.victory-home:focus-visible{outline:3px solid #b1a8ff;outline-offset:4px}',
      '.victory #victoryRestart{background:#f0edff;color:#5145bb;font-size:13px;box-shadow:none}'
    ].join('\n');
    source.head.append(style);

    if (theme?.ok) {
      const visual = source.createElement('style');
      visual.textContent = await theme.text();
      source.head.append(visual);
    }
    for (const item of source.querySelectorAll('.hero-kicker, .challenge-footer span, .stamp, .media-hint, .image-tile .caption')) {
      item.textContent = item.textContent.trimStart().replace(/^[^\p{L}\p{N}]+/u, '');
    }
    const check = victory.querySelector('.victory-emoji');
    if (check) {
      check.textContent = '✓';
      check.setAttribute('aria-hidden', 'true');
    }
    const resultCopy = victory.querySelector('p');
    if (resultCopy) resultCopy.textContent = resultCopy.textContent.replace(' Quá cháy 🔥', '');

    const icon = document.querySelector('link[rel="icon"]');
    if (icon) source.head.append(source.importNode(icon, true));

    const html = document.importNode(source.documentElement, true);
    document.replaceChild(html, document.documentElement);
    const quiz = document.createElement('script');
    quiz.textContent = program;
    document.body.append(quiz);

    // Do not resume an old round left in a tab after a full reset elsewhere.
    function syncRound() {
      if (progress.currentRound() !== round) window.location.reload();
    }
    window.addEventListener('storage', function (event) {
      if (event.key === progress.roundKey || event.key === null) syncRound();
    });
    window.addEventListener('pageshow', function (event) {
      if (event.persisted) syncRound();
    });
    syncRound();
  } catch (error) {
    const message = document.getElementById('part-loading');
    if (message) message.textContent = 'Không tải được Part này. M thử tải lại trang hoặc quay về chọn Part nha.';
    console.error(error);
  }
})();
