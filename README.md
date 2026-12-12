# 环境概论（双语）· 课程讲义

Introduction to Environmental Engineering — 期末复习用的中文讲义站点。

纯静态：`index.html` + `style.css` + `app.js` + `data.js`，无依赖、无构建。

## 内容

- **六章讲义**：环境工程总论 / 水环境 / 给水与污水处理 / 大气 / 固体废物 / 噪声
- 每章有导语、本章目录，按小节排布 **119 个术语**
- 每个术语：中文名 + 英文原词 + 中文解释；点「课堂英文原句」可展开课件里的英文定义（考试要写英文时照这个）
- **术语表**：按章分组，可搜中文、英文或解释里的字
- **数字与年份**：课件里出现的年份、限值、粒径、温度等，共 37 条，可搜索

## 本地打开

双击 `index.html` 即可；或 `python -m http.server` 后访问。

## 数据从哪来

`data.js` 由 `gen_site.py` 从 Markdown 笔记（`01_glossary.md` 等）合并中文讲义 `cn_content.py` 生成，格式为 `window.DATA = {...}`。
改内容：改 `cn_content.py` 的中文解释 → 跑 `gen_site.py` → 跑 `publish.py` 发布。
