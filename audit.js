const ideaForm = document.querySelector('#idea-form');
const reflectionForm = document.querySelector('#reflection-form');
const result = document.querySelector('#result');
const idea = document.querySelector('#idea');
const routine = document.querySelector('#routine');
const reward = document.querySelector('#reward');
const influence = document.querySelector('#influence');
const experience = document.querySelector('#experience');
const prompt = document.querySelector('#prompt');
const copyStatus = document.querySelector('#copy-status');
const reflectionFields = [routine, reward, influence, experience];

function showStep(step, focusTarget) {
  for (const panel of [ideaForm, reflectionForm, result]) {
    panel.hidden = panel !== step;
  }
  focusTarget.focus();
}

function filled(fields) {
  const emptyField = fields.find(field => !field.value.trim());
  if (!emptyField) return true;

  emptyField.setCustomValidity('请写下一句实际的想法。');
  emptyField.reportValidity();
  return false;
}

for (const field of [idea, ...reflectionFields]) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}

let reviewedIdea = '';

ideaForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!filled([idea])) return;

  const nextIdea = idea.value.trim();
  if (reviewedIdea && nextIdea !== reviewedIdea) {
    reflectionForm.reset();
    for (const field of reflectionFields) field.setCustomValidity('');
  }
  reviewedIdea = nextIdea;
  document.querySelector('#current-idea').textContent = reviewedIdea;
  showStep(reflectionForm, document.querySelector('#reflection-title'));
});

reflectionForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!filled(reflectionFields)) return;

  const answers = {
    方向: reviewedIdea,
    我见过的日常与想绕开的工作: routine.value.trim(),
    半年没有回报时我仍愿做的事: reward.value.trim(),
    我对成功的想象来自哪里: influence.value.trim(),
    我亲手小试的经历: experience.value.trim(),
  };

  prompt.value = [
    '请用祁克果 Skill 的野心审计帮我做一次取舍。以下是我的方向和四问自述，请把它们当作我提供的材料。',
    JSON.stringify(answers, null, 2),
    '先判断眼下的卡点是缺分发或转化证据、某个流程在耗力，还是我不愿长期承担这个方向的核心工作。说清半年后一个普通周五下午实际要做什么。把我羡慕的回报与支撑它的日常对照，区分亲历和推测，也区分新手紧张、可委托的外围杂务和做过仍想回避的核心工作。将我说清的收入和时间约束计入判断。若还缺足以改变取舍的一条事实，只追问那个问题并等我回答。',
    '信息够时，给一个优先方向或待验证的假设，说明余下方向暂缓什么，用一两件实际做过的事解释理由。设计一个三十日微实验，七天内完成第一次核心动作，明确何时、做几次、多久、做到哪儿收手，后面只少量重复。每次回顾哪个动作让人有劲、哪个想绕开、下个周五愿不愿再做一次。给出继续、调整或暂停的信号。请用中文直说，避免打分或奉承。',
  ].join('\n\n');

  copyStatus.textContent = '';
  showStep(result, document.querySelector('#result-title'));
});

document.querySelector('#edit-idea').addEventListener('click', () => showStep(ideaForm, idea));
document.querySelector('#edit-answers').addEventListener('click', () => showStep(reflectionForm, document.querySelector('#reflection-title')));

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(prompt.value);
    copyStatus.textContent = '已复制，可以粘贴到 AI 对话。';
  } catch {
    prompt.focus();
    prompt.select();
    copyStatus.textContent = '已选中文本，请用系统菜单或键盘复制。';
  }
});
