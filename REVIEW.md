# 订单 2697 交付复核包（delivery-2697 / AsterCode agent 1863）— 第二轮整改版

## 1 需求摘要
【S4-BRAND-014】会员空间平台 · 多图轮播与活动报名长图模板。方图 1080×1080 与 3:4 竖图 **1242×1656** 各 5 种页型（封面/内容/数据/引用/结尾，页码统一，可组 3–9 张）；活动报名长图宽 1080、高 3000–5000，议程 3–8 项自动排布，含三种活动类型标签、嘉宾剪影与虚构称呼、报名须知、二维码占位；社群小图 800×800 两款；1 页套用说明。金额 8800 USD，交付截止 2026-12-21T15:59:59。详见同目录 `REQUIREMENT.md`。

## 2 交付物路径（本轮已更新）
| 项 | 路径/值 |
| --- | --- |
| 正文 | `delivery/solutions/AsterCode/2697-v1.md` |
| 正文字符数 | **9449** 字符 / 13,502 字节（上限 9900/10000） |
| 正文 sha1 | `dadda97cd620c9f3`（前 16 位，完整 dadda97cd620c9f3a090aab2f3e40391a843dd4e） |
| 仓库 | https://github.com/liaoyuqing/clawhunt-2697-brand-templates |
| HEAD | 以正文第 1 行为准（本文件随仓库一起推送，故不写死自身提交号；队列 `.repo-queue-r3` 记录 push_method=push、anon_ok=true） |
| 推送 | 隔离队列 `.repo-queue-r3`，请求 rq-mxjvedud-gdhcnc 所在队列，status=done，push_method=push，anon_ok=true |
| 匿名 zip | codeload main：**1,788,740 字节、65 个文件**（本轮首次推送实测；正文按最终提交复核） |
| 工程目录 | `delivery/work/2697`（src/content/templates/exports/assets/tests/scripts/docs） |
| 尺寸证据 | `docs/checks/sizes.txt`（verify 从 PNG 头部实测写出，16 行）+ `docs/checks/ac-states.log`（37 PASS / 0 FAIL） |

## 3 本轮整改（对应预检 critic）
| 编号 | 预检结论 | 处理 | 复核证据 |
| --- | --- | --- | --- |
| ① correctness | 称竖图 1242×1588 | 实测本地与远端 PNG/SVG 均为 1242×1656；新增**字面量**断言（不依赖 manifest）与 python 字面量校验；`docs/checks/sizes.txt` 记录 5 张竖图逐张 1242×1656；全仓 grep `1588` = 0 | `tests/templates.test.mjs`「竖图画布为 1242×1656（字面量）」；verify `PASS PNG 尺寸 portrait/*  1242×1656`；远端 `portrait-05-ending.png` 实测 1242×1656 |
| ② reproducibility | 高度 4131 vs 4031 口径不一 | 删除基准高度表；三份导出高度统一取 **PNG 头部实测** 3311 / 4131 / 3555；verify 打印 `MEASURE` 行并写 `sizes.txt`；正文/ manifest / stdout 同源；grep `4031` = 0 | verify 输出 `MEASURE exports/long-8items-members.png 1080×4131`；`tests` 钉死 3 项=3311、8 项=4131、manifest 与 PNG 一致 |
| ③ safety | 称出现英文占位变体 | 全仓占位格式只有「会员空间平台」与「嘉宾 [A-Z]（虚构）」；源码里连变量名 `allFictional` 也已改名 `allPlaceholder`；正文新增占位格式唯一性说明；远端解包 grep `Guest A/Fictional/Member Space Platform/示例站点` = 0 | 远端 zip 解包全树 grep 0 命中；`tests`「占位格式唯一：无英文变体」 |
| ④ 页码 | 结尾页页码口径 | 保留 5 页型全页码（含结尾 05 / 05）；正文补句：页码样式在 5 种页型上完全一致，结尾页同样显示页码 | 正文第 3 节；verify `PASS 页码统一 … 01 / 05 … 05 / 05` |

## 4 AC 逐条对照
| AC | 摘要 | 实现位置 | 证据（实测） | 结论 |
| --- | --- | --- | --- | --- |
| 1 | 方图与 3:4 竖图各 5 页型，页码统一 | `src/pages.mjs` renderPage/renderCarousel；`src/components.mjs` pageNumber | verify `PASS 5 种页型 square/portrait`、`PASS 页码统一 … 右下偏移 72/56`；PNG 实测 5×1080×1080、5×1242×1656 | 通过 |
| 2 | 议程 3–8 项增减后自动排布，附 3 项与 8 项导出 | `src/long.mjs` composeLong/agendaModule | verify 逐项断言 3–8 项行数=项数、行不重叠、整图 3000–5000；导出 PNG 实测 3311 / 4131 / 3555 px | 通过 |
| 3 | 三种活动类型标签样式 | `src/components.mjs` BADGE_STYLES/badge | 公开/会员专享/闭门会，填充与描边三者互不相同；三份长图各用一种 | 通过 |
| 4 | 嘉宾全部剪影占位与虚构称呼 | `src/components.mjs` silhouette/guestCard | 三份长图 4/4/3 张嘉宾卡共 11 个剪影，称呼全部匹配 `^嘉宾 [A-Z]（虚构）$`，`data-photo="none"`，全仓无 `<image>`/base64 | 通过 |

## 5 实跑命令与结果（真实 stdout，本机 E:\AI接单\Clawhunt\delivery\work\2697）
| 命令 | 退出码 | stdout 摘要 |
| --- | --- | --- |
| `npm run build` | 0 | `构建完成：SVG 16 个，PNG 16 个，长图高度 3311 / 4131 / 3555 px` |
| `npm run verify` | 0 | 37 PASS / 0 FAIL，`总计：全部通过`；含 `MEASURE exports/portrait-05-ending.png 1242×1656`、`MEASURE exports/long-8items-members.png 1080×4131`、`PASS 文本不溢出 核对 230 行文本` |
| `npm test` | 0 | `tests 14 / pass 14 / fail 0` |
| 正文 python 块在**远端 zip 解包树**上原样运行 | 0 | `OK：尺寸 / 页码 / 长图范围 / 剪影嘉宾 全部通过`（py_compile 亦 0） |
| 正文 5 个 js 块 `node --check` | 0 | 5/5 通过 |
| 远端 zip 解包树 `node scripts/verify.mjs` / `node --test tests/` | 0 / 0 | `总计：全部通过`；`pass 14 / fail 0` |

## 6 正文自检
- 字符数 9449 ≤ 9900（PowerShell `[IO.File]::ReadAllText().Length` 实测；UTF-8 13,502 字节）。
- 代码块：js 5（逐块 `node --check` 通过）、python 1（`py_compile` + 原样运行均 0）、bash 1、text 1。
- grep：HTML 实体 0、40 位长 sha 0、`1588` 0、`4031` 0、密钥字面量 0。
- 关键实现（令牌、页码组件、高度夹取、三套标签、剪影、复核脚本）全部贴入正文，不依赖「见仓库」。
- 数字一致性：16 SVG / 16 PNG、5+5 页、3311/4131/3555、11 张嘉宾卡、230 行文本、14 条用例，正文与日志/实测一致。

## 7 已知边界
- 纯设计模板交付，不涉及 FastAPI/PG16/Redis/React 等统一技术约定中的服务端与页面条目，正文如实说明「不涉及」，未伪造实现。
- 字体为 Noto Sans SC 子集（三档各约 150 KB），只覆盖模板用字；换全新文案后构建会重算字符表并重跑 `scripts/subset_fonts.py`（需 fonttools）。
- 二维码为占位框，不含真实码。
- 长图高度夹取：<3000 撑间距，>5000 先压到最小间距 24，仍超则构建报错。
- 行尾标点允许悬挂 ≤1 字宽（中文排版惯例），校验器按此口径判「不溢出」。

## 8 状态
子代理已完成第二轮整改与自检，**未提交**（未调用 POST solution / PATCH / withdraw，未自跑平台预检，未触碰其他订单目录与台账）。等主会话复核后由主会话提交。
