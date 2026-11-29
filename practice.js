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
      fetch('study.css', { credentials: 'same-origin' })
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
    ).replace('Chính xác! +1 câu 🔥', 'Chính xác').replace('Sai rồi! Đáp án đúng: ', 'Chưa đúng. Đáp án: ');
    oldScript.remove();

    const link = source.createElement('a');
    link.className = 'victory-home';
    link.href = 'index.html';
    link.textContent = '← Quay về chọn Part';
    victory.insertBefore(link, restart);

    source.body.classList.add('quiz-page');
    const meta = source.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = '#f6f4ee';
    const nav = source.querySelector('.site-header');
    if (nav) {
      nav.innerHTML = '<div class="site-top"><a class="site-brand" href="index.html">' +
        '<span class="brand-mark" aria-hidden="true">T</span>TOEIC 100</a>' +
        '<div class="site-right"><span class="site-edition">Part ' + part + '</span>' +
        '<a class="site-back" href="index.html">← Chọn Part</a></div></div>';
    }
    for (const block of source.querySelectorAll('.main > .header, .main > .hero')) block.remove();
    for (const tag of source.querySelectorAll('.parttag')) tag.textContent = 'READING / PART ' + part;
    for (const label of source.querySelectorAll('.media-hint, .image-tile .caption')) {
      label.textContent = label.textContent.trim().replace(/^[^\p{L}\p{N}]+/u, '');
    }
    for (const label of source.querySelectorAll('.qsub')) label.textContent = 'Chọn một đáp án';
    const rule = source.querySelector('.challenge-footer span');
    if (rule) rule.textContent = 'Trả lời sai sẽ quay về câu đầu của Part.';
    source.getElementById('restart').textContent = 'Làm lại Part';
    restart.textContent = 'Làm lại Part này';
    const total = source.querySelectorAll('article.question').length;
    const overline = source.createElement('p');
    overline.className = 'eyebrow';
    overline.textContent = 'PART ' + part + '  /  KẾT QUẢ';
    victory.querySelector('.victory-emoji')?.replaceWith(overline);
    victory.querySelector('h2').textContent = 'Phá đảo ' + total + '/' + total;
    victory.querySelector('p:not(.eyebrow)').textContent = 'Bạn đã trả lời đúng ' + total + ' câu liên tiếp.';
    const footer = source.querySelector('.footer');
    if (footer) footer.textContent = 'TOEIC 100  /  BIG STEP TOEIC 1';

    const style = source.createElement('style');
    style.textContent = theme.ok ? await theme.text() :
      '.victory-home{display:block;margin:12px auto;padding:14px;background:#235641;color:#fff;font-weight:700}';
    source.head.append(style);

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
