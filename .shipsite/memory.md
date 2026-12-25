# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-25 · 本项目生产部署基线（站长提供的实测记录，2026-12-25 20:00 UTC）：Codex 校正 ver_4183c467-e75 源码后部署到 Cloudflare Pages 项目 ai-invoice-generator-4cl 的 main 部署 4e7e163a；生产 Worker ai-invoice-generator 已绑定 aiinvoicegenerator.org 与 www.aiinvoicegenerato — owner's words: "仅记录本项目上线实测与部署边界到项目记忆，勿启动或重复任何 run，勿变更 DNS、发布设置、部署或重新购买。2026-12-26 03:00 UTC+7，基于当前 ver_4183c467-e75 的源码经 Codex 校正部署到同名 Cloudflare Pages main 4e7e163a，生产 Worker ai-invoice-generator 自定义域名 aiinvoicegenerator.org 和 www 已绑定，/api/* 由该 Worker 直连现有 DB/AI，其他 GET 读取 ai-invoice-generator-4cl.pages.dev。正式域名 HTTPS 200，9路由、PDF、解析与限流通过。后续请保持这套 Pages 来源和真实 Worker 解析，禁止用旧的仅本机解析或缺少上述能力的版本覆盖。平台内部构建状态请与实际已部署版本区分。" (from dijiang:turn_ffe12fbf1d6440e78901)
- 2026-12-25 · 补全原流程构建和质检纠偏末段，逐项核验。 — owner's words: "五工具页可见FAQ与FAQPage一致，首页6–8条。联系页和页脚明示 hello@aiinvoicegenerator.org。形式发票 PDF 标题 PROFORMA INVOICE，编号工具不调用AI。" (from dijiang:turn_c69efec0e0714e1db279)
- 2026-12-25 · 原流程构建与质检逐项执行并验收，首页按指定英文原文替换冻结稿错误说明。 — owner's words: "仅向当前构建 run_4183c467-e75 和 QA 传递纠偏要求并记入项目记忆，不中断、不重开、不另建变更。原文案首页 limits 的 AI parsing runs on this device 错误，改为 You can use AI parsing for free up to 3 times a day. When you choose to parse, the text you submit is sent to our server for processing. 与 /privacy 一致。主动提交用真实 Worker /api/parse-invoice，不能本地假解析，遵守已记录的服务端限额、隐私、候补及发布要求。按原九条路由，cookies 说明并入 privacy，全部 index follow，无尾斜杠 canonical，站点地图九条，五工具页可见FAQ" (from dijiang:turn_c69efec0e0714e1db279)
- 2026-12-25 · 补全纠偏指令末段，后续规划、设计、构建与质检按此执行。 — owner's words: "若缺少必要凭据请准确报告。五工具页可见 FAQ 和一致 FAQPage，首页6–8条。联系 hello@aiinvoicegenerator.org。九路由、禁止扣款、禁止推广、隐私等照旧。QA通过后自动部署 Pages+Workers 并绑定已登记域名。无需另开变更。" (from dijiang:turn_def38fa1c76e47d3a214)
- 2026-12-25 · 本项目原流程后续规划、设计、构建和质检以本条纠偏为准。已完成产品方案中未授权上线、首版禁云模型两条作废。质检须验证合成样例真实调用、服务端并发预算和限流、降级、隐私及问答一致性，不能凭占位通过。 — owner's words: "批准上线。用户已购买正式域名 aiinvoicegenerator.org，并明确要求让 Codex 调用山海司推进建站，直到站点上线。06 覆盖旧限制。当前产品方案错误保留了“未授权上线”和“首版禁止真实云模型调用”，请在本项目原流程内更正并写入项目记忆，传给后续规划、设计、构建和 QA。不得重开或重复启动 run。正式版必须真正接通同源 Worker POST /api/parse-invoice，接收用户主动提交的合成示例或笔记，调用现有可用低成本模型返回约定 JSON 缺项 null 可编辑，不可只做本地规则、仅客户端计次或占位错误。IP 每日3次+短时速率限制、首月$20按最坏成本含并发预留硬停由服务端执行，异常保留手动无水印PDF。优先用已有 Cloudflare Workers AI 免费资源或现有合适模型连接，不买服务，密钥只用 Cloudflare Secrets。若缺少" (from dijiang:turn_def38fa1c76e47d3a214)
- 2026-12-25 · 解析接口结构末段：明细之后的所有顶层字段。 — owner's words: "”subtotal”: ”number | null”, ”tax_label”: ”string | null”, ”tax_amount”: ”number | null”, ”total”: ”number | null”, ”notes”: ”string | null”, ”missing_fields”: [”string”], ”uncertain_fields”: [”string”] }" (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 解析接口结构续：买方及明细，接前文 currency、seller 之后。 — owner's words: "”buyer”: { ”name”: ”string | null”, ”address”: ”string | null”, ”email”: ”string | null” }, ”line_items”: [ { ”description”: ”string”, ”quantity”: ”number | null”, ”unit_price”: ”number | null”, ”amount”: ”number | null” } ]," (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 完整事件名及真实性约束，以此补全前文。 — owner's words: "12. 埋点事件名固定为：`ai_parse_submit`、`ai_parse_success`、`pdf_download`、`paywall_click`、`waitlist_submit`、`affiliate_click`。事件不含发票正文。 13. 不编造搜索量、评价、用户数或联盟佣金。" (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 解析接口严格遵循以下完整返回结构与类型。 — owner's words: "模型只返回 JSON，不返回 HTML 或 PDF。前端负责校验、渲染和排版。 ```json { ”document_type”: ”invoice | proforma”, ”invoice_number”: ”string | null”, ”issue_date”: ”YYYY-MM-DD | null”, ”due_date”: ”YYYY-MM-DD | null”, ”currency”: ”string | null”, ”seller”: { ”name”: ”string | null”, ”address”: ”string | null”, ”email”: ”string | null” }, ”buyer”: { ”name”: ”string | null”, ”address”: ”string | null”, ”email”: ”string | nul" (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 原规划与构建必须满足付费意向测试、联盟位、全部路由、埋点及真实性要求；当前禁止外链和扣款。 — owner's words: "9. 付费测试是 Fake Door：展示 `$5 / 20 次批量 AI 解析包`，可同时展示 `$9/月` 封顶套餐，点击后 Waitlist。不接真实扣款。 10. PDF 成功页和侧栏预留联盟位。没有真实联盟链接就隐藏。有链接时必须披露。 11. 路由必须包含： - `/` - `/online-invoice-generator-free` - `/freelance-invoice-generator` - `/proforma-invoice-generator` - `/invoice-number-generator` - `/privacy` - `/terms` - `/about` - `/contact` 12. 埋点事件名固定为：`ai_parse_submit`、`ai_parse_success`、`pdf_download`、`paywall_click`" (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 原规划与构建必须满足以下开票流程、本地存储、接口安全和限额要求；首月20美元上限必须在服务端强制执行。 — owner's words: "1. 免登录。首屏就是工具。 2. 站内把自然语言、邮件、聊天记录、工时笔记解析为结构化发票草稿。不要做成跳转到 ChatGPT / Claude 的说明页。 3. 解析结果可编辑核对。输入中没有的字段留空，不编造金额、客户或税率。 4. 浏览器端实时预览，并导出无水印 PDF。PDF 不由 AI 排版。 5. 手动填表始终免费。AI 解析每日 3 次。 6. 草稿和常用抬头只存 localStorage。首版无账号。不上额外数据库作为上线条件。 7. Worker 提供 `/api/parse-invoice`，返回 02 规定的 JSON，并做 IP / 速率限制。密钥只放 Secrets。 8. 首月 AI API 预算上限 $20。超限后停止 AI，保留手动开票。" (from dijiang:turn_39fb200f8ed143e7a5c3)
- 2026-12-25 · 新上线授权覆盖旧预览限制。沿用原流程，质检通过才正式发布并自动绑定指定域名。仍禁止购买、发帖推广、投稿、外链、提交收录、真实扣款。指定联系邮箱及正文隐私、服务端预算硬限制贯穿规划、构建和验收。 — owner's words: "让 Codex 调用山海司推进建站，直到站点上线。06-launch-directive.md 覆盖此前“只做预览、禁止正式发布和绑定域名”的限制。请将以下完整要求写入项目记忆并贯穿原有规划与构建，不重启或重复启动run。已购 aiinvoicegenerator.org，QA通过后批准正式发布，Cloudflare Pages + Workers 自动绑定该域名。禁止购买、发帖推广、外链、真实扣款。hello@aiinvoicegenerator.org。日志存储和分析禁留正文，$20需服务端硬限制。仅保存这些要求，不另开变更。" (from dijiang:turn_39fb200f8ed143e7a5c3)

## Never do
_(none yet)_

## Product decisions
- 2026-12-25 · Owner approves genuine server-side Workers AI via POST /api/parse-invoice and production publication on aiinvoicegenerator.org after QA; disregard older no-cloud/no-release assumptions. — why: Latest owner authorization supersedes both earlier restrictions. Keep the $20 cap, private notes, local editing and waitlist-only offer. (from run_4183c467-e75)
- 2026-12-25 · The owner authorizes real Workers AI parsing on explicit submission and production release to aiinvoicegenerator.org after QA; the prior local-only and no-launch instructions are superseded. — why: Latest owner decisions require genuine model extraction at /api/parse-invoice with server-side budget and IP caps, no charging, and local manual export. (from run_4183c467-e75)
- 2026-12-25 · The owner approved go-live after QA and real Workers AI parsing only on explicit submission; the old local-only and unpublished constraints are superseded. — why: The owner specified same-origin /api/parse-invoice with server caps, free manual fallback, no charging and release to aiinvoicegenerator.org. (from run_4183c467-e75)
- 2026-12-25 · Owner authorizes real same-origin Workers AI invoice parsing on explicit submission and production launch on aiinvoicegenerator.org after QA; obsolete local-only and no-launch draft restrictions are superseded. — why: The owner explicitly corrected both old constraints; enforce IP and budget limits server-side and keep manual PDF export independent. (from run_4183c467-e75)

## Open issues
- 2026-12-25 · 首页冻结稿第29行仍称设备解析，构建时必须纠正为主动提交到站点及模型提供方，并核对五页可见问答及结构化数据。 — why: 隐私页第5、9行与站长最新授权均明确文本离开设备。 (from run_5ed638a9-259-design)

## Lessons
_(none yet)_
