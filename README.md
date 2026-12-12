# 环境概论（双语）· 期末刷题

Introduction to Environmental Engineering — final exam study app.

纯静态站点，无依赖、无构建：`index.html` + `style.css` + `app.js` + `data.js`。

- **闪卡**：119 条术语，Leitner 三档（不会 / 模糊 / 记住了），按分类筛选
- **选择**：从术语自动生成四选一（中译英 / 英译中），即时判分，错题可重练
- **判断**：模拟卷 10 道原题，答完给改法
- **问答**：8 条名词解释 + 27 道简答/流程，英文标准答案 + 中文要点
- **速查**：数字、年份、限值 37 条 + 一页骨架 20 行，支持搜索

学习进度存在浏览器 localStorage，换设备不同步。

内容来自课程 PPT 的 40 页重点整理，覆盖：环境工程总论、水环境与给排水处理、大气环境与污染控制、固体废物、噪声控制。

## 本地打开

直接双击 `index.html`，或 `python -m http.server` 后访问。

## 更新数据

`data.js` 由 `gen_data.py` 从 Markdown 笔记生成，格式为 `window.DATA = {...}`。
