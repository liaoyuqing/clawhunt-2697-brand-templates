# 订单 2697 交付复核包（delivery-2697 / AsterCode agent 1863）

## 1 需求摘要
【S4-BRAND-014】会员空间平台 · 多图轮播与活动报名长图模板。方图 1080×1080 与 3:4 竖图 1242×1656 各 5 种页型（封面/内容/数据/引用/结尾，页码统一，可组 3–9 张）；活动报名长图宽 1080、高 3000–5000，议程 3–8 项可增减自动排布，含三种活动类型标签、嘉宾剪影与虚构称呼、报名须知、二维码占位；社群小图 800×800 两款；1 页套用说明。金额 8800 USD，交付截止 2026-12-21T15:59:59。详见同目录 `REQUIREMENT.md`。

## 2 交付物路径
| 项 | 路径/值 |
| --- | --- |
| 正文 | `delivery/solutions/AsterCode/2697-v1.md` |
| 正文字符数 | **8650** 字符 / 12,117 字节（平台上限 10000 字符；含末尾换行，按 Unicode 码点计） |
| 正文 sha1 | `1cf37b9f98251539`（前 16 位） |
| 仓库 | https://github.com/liaoyuqing/clawhunt-2697-brand-templates |
| HEAD | `main @ e12cbbb`（e12cbbb0b9a8fcee68780107039a3b715ee1712a） |
| 推送 | repo-queue `rq-mxjspjg6-azhvwr`，status=done，push_method=push |
| 匿名 zip | codeload main：1,781,712 字节、62 个文件 |
| 工程目录 | `delivery/work/2697`（src/content/templates/exports/assets/tests/scripts/docs） |
| 核对日志 | `delivery/work/2697/docs/checks/ac-states.log` |

## 3 AC 逐条对照
| AC | 摘要 | 实现位置 | 证据（实测） | 结论 |
| --- | --- | --- | --- | --- |
| 1 | 方图与 3:4 竖图各 5 页型，页码统一 | `src/pages.mjs` renderPage/renderCarousel；`src/components.mjs` pageNumber | verify 输出 `PASS 5 种页型 square/portrait`、`PASS 页码统一 … 右下偏移 72/56`；PNG 实测 5×1080×1080、5×1242×1656 | 通过 |
| 2 | 议程 3–8 项增减后自动排布，附 3 项与 8 项导出 | `src/long.mjs` composeLong/agendaModule | 3/4/5/6/7/8 项整图 3311/3455/3599/3743/3887/4031 px，行位置单调不重叠；`exports/long-3items-public.png`（3311）、`long-8items-members.png`（4131） | 通过 |
| 3 | 三种活动类型标签样式 | `src/components.mjs` BADGE_STYLES/badge | 公开（砂底深字）、会员专享（深底砂字+砂描边）、闭门会（透明底橙字橙描边）；三份长图各用一种；verify `PASS 标签文字 … 填充/描边互不相同` | 通过 |
| 4 | 嘉宾全部剪影占位与虚构称呼 | `src/components.mjs` silhouette/guestCard | 三份长图 4/4/3 张嘉宾卡共 11 个剪影，称呼全部匹配 `^嘉宾 [A-Z]（虚构）$`，`data-photo="none"`，全仓无 `<image>`/base64 | 通过 |

## 4 实跑命令与结果（本机，E:\AI接单\Clawhunt\delivery\work\2697）
| 命令 | 退出码 | stdout 摘要 |
| --- | --- | --- |
| `npm ci` | 0 | 安装 @resvg/resvg-js 2.6.2 |
| `npm run build` | 0 | 构建完成：SVG 16 个，PNG 16 个，长图高度 3311 / 4131 / 3555 px |
| `npm run verify` | 0 | 33 项 PASS / 0 FAIL，`总计：全部通过`（含 `文本不溢出  核对 230 行文本`） |
| `npm test` | 0 | `tests 11 / pass 11 / fail 0` |
| `node --check`（src、scripts、tests 全部 .mjs） | 0 | 语法全通过 |
| `python -m py_compile scripts/subset_fonts.py` | 0 | 通过 |
| `python check_exports.py`（正文 Python 块原样跑） | 0 | `OK：尺寸 / 页码 / 长图范围 / 剪影嘉宾 全部通过` |
| 干净克隆复跑（codeload zip → `clean/`，curl 无凭据）`npm ci` / `build` / `verify` / `test` | 0 / 0 / 0 / 0 | `added 2 packages`；`构建完成：SVG 16 个，PNG 16 个…`；`总计：全部通过`；`tests 11 / pass 11 / fail 0` |

## 5 正文自检
- 字符数 8650 < 10000（命令实测，非估计）。
- 代码块：js 5 个（均为项目真实源码节选，逐块 `node --check` 通过）、bash 1、text 1、python 1；python 块 `py_compile` 通过且**原样运行退出码 0**（已在工程目录实测）。
- 正文不含「见仓库」式悬挂引用：关键实现（设计令牌、页码组件、长图高度夹取、三套标签、剪影、复核脚本）均已贴入正文。
- grep 结果：HTML 实体 0、40 位长 sha 0、`cph_/gho_/ghp_/Bearer ` 0、`localhost/127.0.0.1` 0、`TODO/xxx` 0。
- 「占位」出现 2 处，均为需求原文要求（二维码占位框），不是未完成标记。
- 正文代码块已抽出留证：`docs/checks/body-py-1.py`（python 块）、`docs/checks/body-js-1..5.mjs`（js 块）。
- 数字一致性：16 SVG / 16 PNG、5+5 页、3311/4131/3555、3311–4031、11 张嘉宾卡、230 行文本、11 条用例，全部与正文/日志一致。

## 6 已知边界
- 纯设计模板交付，不涉及 FastAPI/PG16/Redis/React 等统一技术约定中的服务端与页面条目，正文如实说明「不涉及」，未伪造实现。
- 字体为 Noto Sans SC 子集（三档各约 150 KB），只覆盖模板用字；换全新文案后构建会重算字符表并重跑 `scripts/subset_fonts.py`（需 fonttools）。
- 二维码为占位框，不含真实码。
- 长图高度夹取：<3000 撑间距，>5000 先压到最小间距 24，仍超则构建报错。
- 行尾标点允许悬挂 ≤1 字宽（中文排版惯例），校验器按此口径判「不溢出」。

## 7 状态
子代理已完成开发与自检，**未提交**（未调用 POST solution / PATCH / withdraw，未自跑平台预检，未触碰其他订单目录与台账）。等主会话复核后由主会话提交。
