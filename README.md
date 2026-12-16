# 祁克果.skill · 清心，是志于一事。

> “心怀二意的人，在他一切所行的路上都没有定见。” ——《雅各书》1:8  
> “呼召之地，是你内心深处的喜乐与世界深切的饥渴相遇之处。” —— 弗雷德里克·布赫纳

每一条好路都有它的周五下午。祁克果不替你免去苦头，只陪你确认：这份苦，是不是你该认领的那一份。

祁克果是「草诀歌之笔」中的方向校准工具，受 Justin Welsh 的 [Ambition Audit](https://justinwelsh.me/guides/ambition-audit) 启发。一次只看一个方向，从禀赋、邻舍、委身三处找证据，再用三十日的小事验证。

---

## 两种使用方式

### 1. 网页端直接使用

打开[祁克果官网](https://qikeguo.caojuege.com/)或本地 `index.html`，点「开始校准」，写下**一个**你正在考虑的方向：
- 点**复制提示词**，粘贴到 Claude、ChatGPT、Gemini、Kimi 等 AI 对话中。每次只答一题，回 `A` 即可，也能补上一句事实，或直接用自己的话回答。
- 想先自己写？选**先在本页答五问**。每题选一项或填一句，支持返回修改。第五题答完点**复制含回答的提示词**，粘贴给 AI，直接生成报告。

两种提示词都附有官网和开源仓库链接，无需 AI 联网读取。页面不上传回答。若浏览器限制自动复制，可在展开的文本框中手动复制。

[《呼召校准书》样例](https://qikeguo.caojuege.com/#report-example)：先看一句判断和七天内第一步，再看三环证据、暗礁与护栏、30 天行动清单和复盘三问。没说过的事实不靠猜，证据不足就标「尚待验证」。

### 2. 在本地 Agent 中安装使用

适用于 `Claude Code`、`Codex`、`Antigravity` 等支持 `SKILL.md` 的本地 Agent。它会先读工作区里相关的项目记录与复盘，再逐题提问。

```bash
# 克隆至全局或项目技能目录
git clone https://github.com/ShaohuaDavidLee/qikeguo.git ~/.agents/skills/qikeguo
# 或放入当前项目的 .agents/skills/qikeguo / ~/.claude/skills/qikeguo
```

调用示例：

> 用祁克果帮我校准一个方向：我想做一档访谈播客，聊创作者为什么做这件作品。

---

## 目录结构

- [SKILL.md](./SKILL.md)：Agent 主指令（逐题问答与报告模板）
- [references/vocation-framework.md](./references/vocation-framework.md)：三环依据、四大使命暗礁与去噪辨析实务
- [index.html](./index.html) / [style.css](./style.css) / [audit.js](./audit.js)：草诀歌之笔黑白版静态页面与本地交互脚本
- [fonts/](./fonts/)：Noto Serif SC 标题字子集，按 [SIL Open Font License 1.1](./fonts/OFL.txt) 分发
- [prompts.js](./prompts.js)：网页表单和聊天提示词共用的题库与报告模板。修改时同步更新 `SKILL.md`，运行 `node --test` 检查。

名称取意于索伦·祁克果（Søren Kierkegaard）1847 年讲章《清心志于一事》（*Purity of Heart Is to Will One Thing*）及 1835 年吉勒莱厄日记。由 [草诀歌 AI Labs](https://www.caojuege.com/) 出品并开源。
