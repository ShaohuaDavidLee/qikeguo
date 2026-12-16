(() => {
  'use strict';

  const { questions, buildPrompt } = qikeguo;
  const form = document.querySelector('#idea-form');
  const idea = document.querySelector('#idea');
  const hint = document.querySelector('#idea-hint');
  const chatHint = hint.textContent;
  const ideaError = document.querySelector('#idea-error');
  const sheet = document.querySelector('#sheet');
  const openSheet = document.querySelector('#open-sheet');
  const previous = document.querySelector('#previous');
  const primary = document.querySelector('#primary');
  const answerError = document.querySelector('#answer-error');
  const status = document.querySelector('#copy-status');
  const preview = document.querySelector('#preview');
  const output = document.querySelector('#prompt');
  let current = 0;

  // Only static question copy goes into HTML. User input stays in form values.
  const references = ['马太福音 25', '不施粉饰', '路加福音 10', '马太福音 7', '路加福音 16'];
  document.querySelector('#question-list').innerHTML = questions.map(({ name, ask }, i) =>
    `<li><small>${references[i]}</small><b>${'一二三四五'[i]}问${name}</b><p>${ask}</p></li>`
  ).join('');

  const steps = questions.map(({ ask, choices, fill }, i) => {
    const step = document.createElement('fieldset');
    step.hidden = true;
    step.innerHTML = `
      <legend tabindex="-1" aria-describedby="progress">${ask}</legend>
      <div class="choices">
        ${choices.map((choice, j) => `
          <label><input type="radio" name="q${i}" value="${choice}">
            <span>${'ABCD'[j]}.</span> ${choice}</label>`).join('')}
      </div>
      <div class="fill-head">
        <label for="note${i}">补一句，或直接写自己的答案</label>
        <button type="button" class="text-button" hidden>清除选择</button>
      </div>
      <textarea id="note${i}" maxlength="800" rows="2" placeholder="${fill}"></textarea>`;
    const clear = step.querySelector('button');
    step.addEventListener('change', () => {
      clear.hidden = !step.querySelector(':checked');
    });
    clear.addEventListener('click', () => {
      step.querySelector(':checked').checked = false;
      clear.hidden = true;
      resetPreview();
      step.querySelector('textarea').focus();
    });
    document.querySelector('#steps').append(step);
    return step;
  });

  function readAnswer(step) {
    const choice = step.querySelector(':checked')?.value;
    const note = step.querySelector('textarea').value.trim();
    return [choice, note].filter(Boolean).join('。');
  }

  function resetPreview() {
    status.textContent = '';
    preview.hidden = true;
    preview.open = false;
    output.value = '';
  }

  function checkTopic() {
    const valid = Boolean(idea.value.trim());
    ideaError.hidden = valid;
    idea.setAttribute('aria-invalid', String(!valid));
    idea.setAttribute('aria-describedby', valid ? 'idea-hint' : 'idea-hint idea-error');
    if (!valid) idea.focus();
    return valid;
  }

  function showStep(index) {
    resetPreview();
    answerError.hidden = true;
    steps[current].hidden = true;
    current = index;
    sheet.hidden = false;
    openSheet.hidden = true;
    openSheet.setAttribute('aria-expanded', 'true');
    previous.hidden = current === 0;
    primary.textContent = current === steps.length - 1 ? '复制含回答的提示词' : '下一问';
    document.querySelector('#progress').textContent =
      `第 ${current + 1}/${steps.length} 问 · ${questions[current].name}`;
    steps[current].hidden = false;
    steps[current].querySelector('legend').focus({ preventScroll: true });
    // Keep the direction in view when the form fits on screen.
    const target = form.offsetHeight + 48 <= window.innerHeight ? form : sheet;
    target.scrollIntoView({ block: 'start' });
  }

  openSheet.addEventListener('click', () => {
    if (!checkTopic()) return;
    hint.textContent = '每题选一项或填一句。答完后，把含回答的提示词粘贴给 AI 生成报告。';
    showStep(current);
  });
  previous.addEventListener('click', () => showStep(current - 1));
  document.querySelector('#close-sheet').addEventListener('click', () => {
    resetPreview();
    sheet.hidden = true;
    previous.hidden = true;
    openSheet.hidden = false;
    openSheet.setAttribute('aria-expanded', 'false');
    openSheet.textContent = '继续在本页作答';
    hint.textContent = chatHint;
    primary.textContent = '复制提示词';
    primary.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'center' });
  });
  form.addEventListener('input', () => {
    resetPreview();
    if (!ideaError.hidden && idea.value.trim()) checkTopic();
    if (readAnswer(steps[current])) answerError.hidden = true;
  });

  function legacyCopy(text) {
    const prev = document.activeElement;
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    document.body.append(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } finally {
      ta.remove();
      prev?.focus?.({ preventScroll: true });
    }
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      try {
        return legacyCopy(text);
      } catch {
        return false;
      }
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!checkTopic()) return;
    const withAnswers = !sheet.hidden;
    if (withAnswers) {
      if (!readAnswer(steps[current])) {
        answerError.hidden = false;
        steps[current].querySelector('input').focus();
        return;
      }
      if (current < steps.length - 1) {
        showStep(current + 1);
        return;
      }
    }

    const text = buildPrompt(idea.value.trim(), withAnswers ? steps.map(readAnswer) : null);
    output.value = text;
    const copied = await copy(text);
    if (output.value !== text) return; // Input changed while waiting for clipboard permission.
    preview.hidden = false;
    preview.open = !copied;
    if (copied) {
      status.textContent = withAnswers
        ? '已复制五问和回答。粘贴到 AI 对话，直接生成《呼召校准书》。'
        : '已复制。粘贴到 ChatGPT、Claude 或 Kimi，开始第一问。';
      status.scrollIntoView({ block: 'nearest' });
    } else {
      status.textContent = '浏览器未能自动复制。请手动复制下方全文，再粘贴到 AI 对话。';
      output.focus();
      output.select();
    }
  });

  document.querySelector('#copy-install').addEventListener('click', async () => {
    const command = document.querySelector('#install-cmd');
    const copied = await copy(command.textContent.trim());
    document.querySelector('#install-status').textContent = copied
      ? '已复制安装命令。' : '请手动复制上方命令。';
    if (!copied) window.getSelection()?.selectAllChildren(command);
  });
})();
