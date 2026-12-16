const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { questions, buildPrompt } = require('../prompts.js');

const skill = readFileSync(join(__dirname, '..', 'SKILL.md'), 'utf8');
const topic = '做一期“创作者”访谈\n先试录';
const answers = questions.map(({ choices }) => choices[0]);
answers[2] += '。小林说：“我想试试”。';
const guided = buildPrompt(topic);
const filled = buildPrompt(topic, answers);

test('网页题库、聊天提示词与本地 Skill 的五题和选项顺序一致', () => {
  assert.equal(questions.length, 5);
  assert.match(guided, /只发第 1 题，停下等我回答/);
  assert.match(guided, /只回字母即可/);
  for (const text of [guided, skill]) {
    let cursor = 0;
    for (const { ask, choices, fill } of questions) {
      assert.equal(choices.length, 4);
      const lines = [ask, ...choices.map((choice, i) => `${'ABCD'[i]}. ${choice}`), fill];
      for (const line of lines) {
        const position = text.indexOf(line, cursor);
        assert.notEqual(position, -1, line);
        cursor = position + line.length;
      }
    }
  }
});

test('已答提示词保留每题自述，不再带逐题提问指令', () => {
  assert.match(filled, /跳过问卷/);
  assert.doesNotMatch(filled, /内部题库|只发第 1 题/);
  const payload = JSON.parse(filled.split('\n\n').find(part => part.startsWith('[')));
  assert.deepEqual(payload.map(row => row.回答), answers);
  assert.deepEqual(payload.map(row => row.问题), questions.map(q => q.ask));
});

test('两种提示词包含固定来源、方向和同一份短报告，首先给出判断和第一步', () => {
  for (const text of [guided, filled]) {
    assert.ok(text.includes('https://qikeguo.caojuege.com/'));
    assert.ok(text.includes('https://github.com/ShaohuaDavidLee/qikeguo'));
    assert.ok(text.includes(JSON.stringify(topic)));
  }
  assert.ok(guided.includes(filled.slice(filled.indexOf('【答完五问后才交付】'))));
  for (const text of [guided, filled, skill]) {
    assert.match(text, /450 个汉字[^]*\*\*判断：[^]*\*\*7 天内第一步[^]*## 三环证据[^]*## 暗礁与护栏[^]*## 30 天行动契约[^]*\*\*每次复盘/);
    assert.equal(text.match(/^- \[ \] 不做/gm).length, 2);
  }
});
