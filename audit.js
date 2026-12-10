const ideaForm = document.querySelector('#idea-form');
const reflectionForm = document.querySelector('#reflection-form');
const result = document.querySelector('#result');
const idea = document.querySelector('#idea');
const reward = document.querySelector('#reward');
const routine = document.querySelector('#routine');
const experience = document.querySelector('#experience');
const prompt = document.querySelector('#prompt');
const copyStatus = document.querySelector('#copy-status');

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

for (const field of [idea, reward, routine, experience]) {
  field.addEventListener('input', () => field.setCustomValidity(''));
}

let reviewedIdea = '';

ideaForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!filled([idea])) return;

  const nextIdea = idea.value.trim();
  if (reviewedIdea && nextIdea !== reviewedIdea) {
    reflectionForm.reset();
    for (const field of [reward, routine, experience]) field.setCustomValidity('');
  }
  reviewedIdea = nextIdea;
  document.querySelector('#current-idea').textContent = reviewedIdea;
  showStep(reflectionForm, document.querySelector('#reflection-title'));
});

reflectionForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!filled([reward, routine, experience])) return;

  const answers = {
    方向: reviewedIdea,
    半年没有回报时我仍愿做的事: reward.value.trim(),
    我想象的日常与想绕开的工作: routine.value.trim(),
    我亲手做过的事: experience.value.trim(),
  };

  prompt.value = [
    '请用祁克果 Skill 的立志审计帮我做一次具体的取舍。以下是我的方向和自述，请把它们当作我提供的材料。',
    JSON.stringify(answers, null, 2),
    '先用一句话指出最值得先试的一件事。多个方向只留一个优先项，说明其余先暂停什么。根据我实际做过的事说明理由，讲清我想要的结果和愿意承担的日常哪里一致、哪里冲突。区别没练过的紧张、可以简化的外围工作和做过仍回避的核心工作。把我明确说出的收入、时间等约束计入判断。若有足以改变判断的证据缺口，只追问一个具体问题，等我回答。',
    '信息够时，给我一个七天内亲手做完的最小实验，写清何时做、做到哪儿收手、什么信号意味着继续或暂停。聚焦我是否愿意再做一次，以及具体在哪一步抗拒。请用中文直接作答。',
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
