(() => {
  'use strict';

  const ideaForm = document.querySelector('#idea-form');
  const ideaInput = document.querySelector('#idea');
  const quickCopyBtn = document.querySelector('#quick-copy');
  const quickResult = document.querySelector('#quick-result');
  const quickPrompt = document.querySelector('#quick-prompt');
  const quickStatus = document.querySelector('#quick-status');
  const reCopyQuickBtn = document.querySelector('#re-copy-quick');
  const closeQuickBtn = document.querySelector('#close-quick');

  const toggleSheetBtn = document.querySelector('#toggle-sheet');
  const collapseSheetBtn = document.querySelector('#collapse-sheet');
  const activeTopicBar = document.querySelector('#active-topic-bar');
  const currentIdeaEl = document.querySelector('#current-idea');
  const changeIdeaBtn = document.querySelector('#change-idea');

  const reflectionForm = document.querySelector('#reflection-form');
  const sheetActions = document.querySelector('#sheet-actions');
  const writeBlocks = Array.from(document.querySelectorAll('.q-write'));
  const qFields = ['q1', 'q2', 'q3', 'q4', 'q5'].map((id) => document.getElementById(id));

  const deepResult = document.querySelector('#deep-result');
  const deepPrompt = document.querySelector('#deep-prompt');
  const deepStatus = document.querySelector('#deep-status');
  const copyDeepBtn = document.querySelector('#copy-deep');
  const editAnswersBtn = document.querySelector('#edit-answers');

  const installCmd = document.querySelector('#install-cmd');
  const copyInstallBtn = document.querySelector('#copy-install');
  const installStatus = document.querySelector('#install-status');

  /* ===== 1. Accessible :user-invalid & ARIA Sync ===== */
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const dirtyMap = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);
  let announceTimer = null;

  function linkError(el, shown) {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  }

  function announceError(el) {
    const err = document.getElementById(el.dataset.error);
    if (!err) return;
    const labelText = el.labels?.[0]?.textContent?.trim();
    const prefix = labelText ? `${labelText}：` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
      announcer.textContent = prefix + err.textContent.trim();
    }, 400);
  }

  function syncFieldValidity(el, forceCommit = false, shouldAnnounce = false) {
    if (!el || !el.matches?.('textarea, input')) return;
    if (forceCommit) {
      dirtyMap.set(el, { interacted: true, blurred: true });
    }
    const st = dirtyMap.get(el);
    const hasNonWhitespace = el.value.trim().length > 0;
    if (el.required && !hasNonWhitespace && el.value.length > 0) {
      el.setCustomValidity('请填写具体内容，不要只留空白。');
    } else {
      el.setCustomValidity('');
    }

    const committed = Boolean(st && st.interacted && st.blurred);
    const visuallyInvalid = supportsUserInvalid
      ? (el.matches(':user-invalid') || (forceCommit && !el.validity.valid))
      : (committed && !el.validity.valid);

    el.classList.toggle('user-invalid-fallback', visuallyInvalid);

    if (visuallyInvalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
    }
  }

  document.querySelectorAll('textarea, input').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
    el.addEventListener('input', () => {
      const st = dirtyMap.get(el) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyMap.set(el, st);
      syncFieldValidity(el, false, false);
    });
    el.addEventListener('blur', () => {
      const st = dirtyMap.get(el) || { interacted: false, blurred: false };
      st.blurred = true;
      dirtyMap.set(el, st);
      if (st.interacted) syncFieldValidity(el, false, true);
    });
  });

  function requireFilled(fields) {
    for (const field of fields) {
      if (!field.value.trim()) {
        syncFieldValidity(field, true, false);
        field.focus();
        return false;
      }
    }
    return true;
  }

  /* ===== 2. Clipboard Helper ===== */
  const statusTimers = new WeakMap();
  let lastStatusMsg = '';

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

  async function copyToClipboard(text, statusNode, okMsg) {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        ok = legacyCopy(text);
      }
    } catch {
      ok = legacyCopy(text);
    }

    if (statusNode) {
      clearTimeout(statusTimers.get(statusNode));
      let msg = ok ? okMsg : '复制受限，请直接全选文本框复制';
      if (msg === lastStatusMsg) msg += '\u00A0';
      lastStatusMsg = msg;
      statusNode.textContent = '';
      requestAnimationFrame(() => {
        statusNode.textContent = msg;
      });
      statusTimers.set(
        statusNode,
        setTimeout(() => {
          statusNode.textContent = '';
        }, 2800)
      );
    }
    return ok;
  }

  /* ===== 3. Prompt Builders ===== */
  function buildTwoTurnPrompt(topic) {
    return [
      '请用「祁克果 Skill（清心志于一事 · 禀赋与呼召校准）」帮我单独校准下面这一个方向：',
      `【待校准方向】：${topic}`,
      '',
      '请严格遵守三条纪律：',
      '1. 一次只校准这一个方向（若我写了两个，请先提醒我挑最放不下的一个单独审，避免矮子里拔将军）。',
      '2. 诚实不媚，不顺着愿景吹捧，不打匹配度分数，也不替我妄称天意——只把禀赋、邻舍与窄门代价三处的证据摊上桌面。',
      '3. 分清两种苦：违背本性的虚荣内耗（该砍），与把天赋交付给人必经的窄门基本功（该迎上去练或找同工配搭）。',
      '',
      '【第一轮 · 现在立刻执行，说完停下等我回答】',
      '先用三五句话剥掉这个方向的外部光环（流量、睡后收入、头衔或畅销书标准剧本），平实写出半年后一个普通周五下午实际反复要做的事；若存在明显的参照物错位，请先帮我点破。',
      '然后向我提出以下「禀赋与呼召五问」，请我用大白话逐条作答，不要替我预设答案：',
      '1. 一问本钱（禀赋溯源）：回看过去十年换过的地图，这件事调用的是被反复验证的独特禀赋（哪个具体瞬间我很难被替代？），还是拿短板硬拼？现有相关日常哪块充电、哪块已在消耗？',
      '2. 二问迷惑（剥离外物）：拿掉暴富、破圈流量、头衔或书本公式后，只剩把事做扎实本身，我心里是更笃定平安，还是会犹豫值不值？是在回应内心，还是在缓解焦虑？',
      '3. 三问邻舍（拒绝自嗨）：请我说出 2–3 个真实的人名或极具体的受困处境——谁会因此解渴受益？并签清账本：它在我的版图里是直接创收的产品、建立信任的桥梁，还是不背营收的长期作品？',
      '4. 四问窄门（辨别两种苦）：横在交付面前的那两成苦活（如露脸出镜、向熟人开口收费、克制两周开一个新工具坑、承受早期冷遇），哪些是该砍的虚荣负担，哪些是我甘愿认领的窄门本分？',
      '5. 五问忠心（小事委身三十日）：放下 Logo、片头与宏大蓝图，未来 30 天不换题、不开新坑，此刻脑海里最想先交付最小成品的前 2–3 位具体人选是谁？为什么是他们？',
      '',
      '【第二轮 · 等我回答完 1–5 后再执行】',
      '结合我的原话（尤其注意我不经意流露的偏好，或帮我从杂乱求助名单里筛掉借渠道分销的噪音），交付一份《呼召校准书》：',
      '一、核心校准结论与独特禀赋生态位；',
      '二、诚实暗礁预警（2–3 个最易翻车的隐患及护栏铁律，如防悬空清谈需“由器入道”、不背营收必设工时硬上限、抓拍“用写新代码逃避收费窄门”、划清公共白给与定制收工价的契约界线）；',
      '三、三十日「小事忠心」行动契约（两条先管住手的硬忌口 + 七天内向具体人选迈出的第一步与出场顺序 + 每次做完记录的三句复盘指标）。'
    ].join('\n');
  }

  function buildDeepPrompt(topic, answers) {
    const payload = {
      校准方向: topic,
      '1_一问本钱_禀赋溯源与充耗电日常': answers[0],
      '2_二问迷惑_剥离外物光环后的真实动机': answers[1],
      '3_三问邻舍_具体受益人与营收账本定位': answers[2],
      '4_四问窄门_愿认领的本分与想绕开的苦': answers[3],
      '5_五问忠心_未来三十天最先服务的具体人选': answers[4]
    };

    return [
      '请用「祁克果 Skill（清心志于一事 · 禀赋与呼召校准）」直接为我执行第二轮深诊。以下是我选定的唯一方向与亲手写下的五问自述：',
      JSON.stringify(payload, null, 2),
      '',
      '请严格按「禀赋 × 邻舍 × 委身」三环框架，诚实不媚、不打分、不吹捧地交付一份《呼召校准书》（若仅缺一条足以颠覆取舍的关键事实，才只追问那一条；否则直接给出完整校准）：',
      '一、核心校准结论与禀赋生态位：',
      '   - 判断三环（禀赋 / 邻舍 / 委身）各自是“已见实证”“尚待验证”还是“明显错位”；',
      '   - 若我在第 3 问列出了看似杂乱的外部求助，请帮我筛掉“借渠道带货分销的噪音”与“我自己尚未跑通的转介项”，提炼出市场已用脚投票的真正生态位与底层母题。',
      '二、诚实预警回答里暴露的 2–3 个暗礁（配具体护栏铁律）：',
      '   - 检查我是否在“用两周写个免费新工具逃避开口收费与结果兜底”；',
      '   - 检查我是否重道轻器容易聊成悬空清谈（需立“由器入道”护栏）；',
      '   - 若该项目不背直接营收，必须帮我定死频率与单次工时硬上限，防被主业营收压力反杀；',
      '   - 检查我的窄门出场顺序是否稳妥（先从身边有安全感的同路人做 001 号脱敏实验，再约高难度对象；划清公共层白给与定制层堂堂正正收工价的界线）。',
      '三、三十日「小事忠心」行动契约：',
      '   - 两条硬忌口（未来 30 天严禁做的舒适区逃避动作）；',
      '   - 一件事穿窄门（7 天内针对第 5 问具体人选的第一步邀约话术/体面开口方案与最小交付边界）；',
      '   - 三句复盘账本（每次做完只记：哪里内在得力？哪里无谓耗损？对方真实受益了什么/哪个重复环节长出了产品苗头？）。'
    ].join('\n');
  }

  /* ===== 4. Writing Sheet State ===== */
  let sheetOpen = false;

  function setSheetOpen(open, shouldFocusFirst = false) {
    sheetOpen = open;
    for (const block of writeBlocks) {
      block.hidden = !open;
    }
    sheetActions.hidden = !open;
    toggleSheetBtn.setAttribute('aria-expanded', String(open));
    toggleSheetBtn.textContent = open ? '收起页内书写纸' : '展开页内书写纸';

    const topicVal = ideaInput.value.trim();
    if (open && topicVal) {
      currentIdeaEl.textContent = topicVal;
      activeTopicBar.hidden = false;
    } else if (!open) {
      activeTopicBar.hidden = true;
    }

    if (open && shouldFocusFirst) {
      document.querySelector('#questions-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => qFields[0]?.focus(), 220);
    }
  }

  /* ===== 5. Event Wiring ===== */
  quickCopyBtn.addEventListener('click', async () => {
    if (!requireFilled([ideaInput])) return;
    const topic = ideaInput.value.trim();
    quickPrompt.value = buildTwoTurnPrompt(topic);
    quickResult.hidden = false;
    await copyToClipboard(quickPrompt.value, quickStatus, '已复制，粘贴到常用 AI 即可开诊 —');
  });

  reCopyQuickBtn.addEventListener('click', () => {
    copyToClipboard(quickPrompt.value, quickStatus, '已再次复制 —');
  });

  closeQuickBtn.addEventListener('click', () => {
    quickResult.hidden = true;
  });

  ideaForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!requireFilled([ideaInput])) return;
    currentIdeaEl.textContent = ideaInput.value.trim();
    activeTopicBar.hidden = false;
    setSheetOpen(true, true);
  });

  toggleSheetBtn.addEventListener('click', () => {
    setSheetOpen(!sheetOpen, !sheetOpen);
  });

  collapseSheetBtn.addEventListener('click', () => {
    setSheetOpen(false, false);
  });

  changeIdeaBtn.addEventListener('click', () => {
    ideaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    ideaInput.focus();
  });

  ideaInput.addEventListener('input', () => {
    if (sheetOpen) {
      const val = ideaInput.value.trim();
      if (val) {
        currentIdeaEl.textContent = val;
        activeTopicBar.hidden = false;
      } else {
        activeTopicBar.hidden = true;
      }
    }
  });

  reflectionForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!ideaInput.value.trim()) {
      ideaInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      requireFilled([ideaInput]);
      return;
    }
    if (!requireFilled(qFields)) return;

    const topic = ideaInput.value.trim();
    const answers = qFields.map((f) => f.value.trim());
    deepPrompt.value = buildDeepPrompt(topic, answers);
    deepResult.hidden = false;
    deepResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    await copyToClipboard(deepPrompt.value, deepStatus, '已生成并复制，可粘贴到 AI 对话 —');
  });

  copyDeepBtn.addEventListener('click', () => {
    copyToClipboard(deepPrompt.value, deepStatus, '已复制深诊提示词 —');
  });

  editAnswersBtn.addEventListener('click', () => {
    qFields[0]?.focus();
  });

  copyInstallBtn.addEventListener('click', () => {
    copyToClipboard(installCmd.textContent.trim(), installStatus, 'copied —');
  });
})();
