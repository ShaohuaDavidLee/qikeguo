# 祁克果 Skill · 清心志于一事

> “心怀二意的人，在他一切所行的路上都没有定见。” ——《雅各书》1:8  
> “呼召之地，是你内心深处的喜乐与世界深切的饥渴相遇之处。” —— 弗雷德里克·布赫纳

**祁克果 Skill（`qikeguo`）** 是一套面向造物者、独立创作者与一人公司的 **「禀赋与呼召校准」** 工具与开源 Agent Skill。

在 Justin Welsh [Ambition Audit（野心审计）](https://justinwelsh.me/guides/ambition-audit)“剥离结果滤镜、审视周五下午日常”的基础上，我们将底座升级为 **「禀赋 · 邻舍 · 委身」三环五问**：既防被流量、收入与畅销书公式迷惑，也防把“无人受益的自嗨造玩具”误判为使命，或在一遇窄门阵痛时反复换赛道漂流。

---

## 核心原则

- **一次只校准一个方向**：避免两个备胎并排比较时“矮子里拔将军”；每个方向先独立面对三环，都过了关再排先后。
- **三环缺一不可**：
  1. **禀赋（Gift）**：调用的是过去十年反复被验证的自然本钱，而非拿短板硬拼；
  2. **邻舍（Neighbour）**：说得出具体受益人的名字与处境，分清“业余爱好”与“服务他人的事业”，签清管家营收账本；
  3. **委身（Commitment）**：分清该砍掉的“虚荣内耗”与该迎上去练的“窄门基本功”（如露脸表达、体面开口收费、克制两周开一个新工具坑）。
- **三十日小事忠心**：不打虚荣匹配分，不画宏大平台蓝图，只交付诚实的暗礁预警、两条硬忌口与七天内落地的第一步动作。

---

## 两种使用方式

### 1. 网页端直接使用

打开[祁克果官网](https://qikeguo.caojuege.com/)或本地 `index.html`，写下**一个**你正在考虑的方向：
- 点**复制提示词**，粘贴到 Claude、ChatGPT、Gemini、Kimi 等 AI 对话中。每次只答一题，回 `A` 即可，也能补上一句事实，或直接用自己的话回答。
- 想先自己写？选**先在本页答五问**。每题选一项或填一句，支持返回修改。第五题答完点**复制含回答的提示词**，粘贴给 AI，直接生成报告。

两种提示词都附有官网和开源仓库链接，无需 AI 联网读取。页面不上传回答。若浏览器限制自动复制，可在展开的文本框中手动复制。

[《呼召校准书》样例](https://qikeguo.caojuege.com/#report-example)：先看一句判断和七天内第一步，再看三环证据、暗礁与护栏、30 天行动清单和复盘三问。没说过的事实不靠猜，证据不足就标「尚待验证」。

### 2. 在本地 Agent 中安装使用

适用于 `Claude Code`、`Codex`、`Antigravity` 等支持 `SKILL.md` 的本地 Agent（优势在于能**先阅旧案、不装失忆**，自动结合工作区已有项目记录与停摆复盘切脉）：

```bash
# 克隆至全局或项目技能目录
git clone https://github.com/ShaohuaDavidLee/qikeguo.git ~/.agents/skills/qikeguo
# 或放入当前项目的 .agents/skills/qikeguo / ~/.claude/skills/qikeguo
```

调用示例：

> 用祁克果 Skill 帮我单独校准一个方向：我想做一档关注产品底层动机与审美的视频对谈播客。

---

## 目录结构

- [SKILL.md](./SKILL.md)：Agent 主指令（逐题问答与报告模板）
- [references/vocation-framework.md](./references/vocation-framework.md)：三环依据、四大使命暗礁与去噪辨析实务
- [index.html](./index.html) / [style.css](./style.css) / [audit.js](./audit.js)：草诀歌「文艺复兴风格」静态着陆页与本地交互脚本
- [prompts.js](./prompts.js)：网页表单和聊天提示词共用的题库与报告模板。修改时同步更新 `SKILL.md`，运行 `node --test` 检查。

名称取意于索伦·祁克果（Søren Kierkegaard）1847 年讲章《清心志于一事》（*Purity of Heart Is to Will One Thing*）及 1835 年吉勒莱厄日记。由 [草诀歌 AI Labs](https://www.caojuege.com/) 出品并开源。
