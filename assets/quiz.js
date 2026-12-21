/* 맞춤법 한판 — 미니 연습문제 위젯 (외부 라이브러리 없음) */
(function () {
  'use strict';

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function initQuiz(root) {
    var dataNode = root.querySelector('script[type="application/json"]');
    if (!dataNode) return;
    var items;
    try {
      items = JSON.parse(dataNode.textContent);
    } catch (e) {
      return;
    }
    if (!Array.isArray(items) || !items.length) return;

    var body = root.querySelector('[data-body]');
    var counter = root.querySelector('[data-counter]');
    var resultBox = root.querySelector('[data-result]');
    if (!body || !counter || !resultBox) return;

    var idx = 0;
    var score = 0;
    var answered = false;

    function updateCounter() {
      counter.textContent = (idx + 1) + ' / ' + items.length;
    }

    function showQuestion() {
      answered = false;
      updateCounter();
      body.hidden = false;
      resultBox.hidden = true;
      body.innerHTML = '';

      var q = items[idx];
      var isOx = q.type === 'ox';
      body.appendChild(el('p', 'quiz-question', isOx ? q.text : q.prompt));
      body.appendChild(el('p', 'quiz-hint', isOx
        ? '문장의 표기가 맞으면 O, 틀리면 X를 골라 보세요.'
        : '맞는 표기나 표현을 골라 보세요.'));

      var opts = el('div', 'quiz-options' + (isOx ? ' ox' : ''));
      opts.setAttribute('role', 'group');
      opts.setAttribute('aria-label', '답 선택');

      var choices = isOx ? ['O', 'X'] : q.options;
      var keys = ['O', 'X'];

      choices.forEach(function (choice, i) {
        var btn = el('button', 'quiz-option' + (isOx ? ' ox-opt' : ''));
        btn.type = 'button';
        var isCorrect = isOx ? (choice === q.answer) : (i === q.answer);
        btn.dataset.correct = isCorrect ? '1' : '0';
        btn.appendChild(el('span', 'key', isOx ? keys[i] : String(i + 1)));
        btn.appendChild(el('span', 'label', isOx ? (i === 0 ? '맞다 (O)' : '틀리다 (X)') : choice));
        btn.addEventListener('click', function () {
          handleAnswer(btn, isCorrect, q, opts);
        });
        opts.appendChild(btn);
      });

      body.appendChild(opts);
    }

    function handleAnswer(clicked, isCorrect, q, opts) {
      if (answered) return;
      answered = true;
      if (isCorrect) score += 1;

      var buttons = opts.querySelectorAll('.quiz-option');
      buttons.forEach(function (b) {
        b.disabled = true;
        if (b.dataset.correct === '1') b.classList.add('is-correct');
        else if (b === clicked) b.classList.add('is-wrong');
        else b.classList.add('is-dim');
      });

      var fb = el('div', 'quiz-feedback');
      fb.setAttribute('role', 'status');
      var verdict = el('p', 'verdict ' + (isCorrect ? 'ok' : 'no'),
        isCorrect ? '정답입니다!' : '아쉽습니다. 정답을 확인해 보세요.');
      fb.appendChild(verdict);

      if (q.type === 'ox' && !isCorrect && q.fix) {
        fb.appendChild(el('p', 'fixline', '바른 표기: ' + q.fix));
      }
      if (q.type === 'choice' && !isCorrect && Array.isArray(q.options)) {
        fb.appendChild(el('p', 'fixline', '정답: ' + q.options[q.answer]));
      }
      if (q.explain) fb.appendChild(el('p', null, q.explain));
      if (q.example) fb.appendChild(el('p', 'exline', '예문 · ' + q.example));
      body.appendChild(fb);

      var actions = el('div', 'quiz-actions');
      var next = el('button', 'btn btn-primary', idx === items.length - 1 ? '결과 보기' : '다음 문제 →');
      next.type = 'button';
      next.addEventListener('click', function () {
        if (idx === items.length - 1) showResult();
        else { idx += 1; showQuestion(); }
      });
      actions.appendChild(next);
      body.appendChild(actions);
      next.focus();
    }

    function showResult() {
      body.hidden = true;
      resultBox.hidden = false;
      resultBox.innerHTML = '';
      var pct = Math.round((score / items.length) * 100);
      var msg;
      if (pct === 100) msg = '완벽합니다! 이 유형은 이제 자신 있어도 되겠어요.';
      else if (pct >= 60) msg = '잘하고 있어요. 틀린 문제의 원리만 한 번 더 읽어 보세요.';
      else msg = '괜찮아요. 위의 핵심 원리와 비교표를 다시 읽고 한 번 더 풀어 보세요.';

      var scoreLine = el('div', 'score');
      scoreLine.appendChild(document.createTextNode(String(score)));
      scoreLine.appendChild(el('small', null, ' / ' + items.length + ' 정답'));
      resultBox.appendChild(scoreLine);
      resultBox.appendChild(el('p', null, msg));

      var actions = el('div', 'quiz-actions');
      var retry = el('button', 'btn btn-ghost', '다시 풀기');
      retry.type = 'button';
      retry.addEventListener('click', function () {
        idx = 0; score = 0; showQuestion();
      });
      actions.appendChild(retry);
      resultBox.appendChild(actions);
      retry.focus();
    }

    showQuestion();
  }

  function boot() {
    var quizzes = document.querySelectorAll('[data-quiz]');
    for (var i = 0; i < quizzes.length; i++) initQuiz(quizzes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
