window.__ModuleLoader__.load({
	id: "dsh-duo",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });

		var react = require("react");

		var NAME = "dsh-duo";

		var LOCALE_NS = "dsh-duo";

		var SETTINGS_NAMESPACE = "dsh-duo";

		var FIELD = "duoWorkspaces";

		var SUBAGENTS_FIELD = "subagents";

		var inject = ["slots", "configForms", "connection", "remote", "remote.commands"];

		var zh = {
			nav: "dsh-duo",
			"title": "dsh-duo 双线编排：默认开启的工作区",
			"desc": "列表里的路径决定「新会话是否默认开启 dsh-duo」。会话级开关仍用对话内的 /duo on|off 命令。",
			"semantics": "匹配规则：新会话的工作目录与下面某一项**精确匹配**（大小写不敏感、`\\` 与 `/` 等价、忽略末尾斜杠）。**不做前缀 / 子目录匹配** —— 父目录不会覆盖它的子目录。",
			"union": "命中来源是「profile 配置里的 duoWorkspaces」与「本页列表」的**并集**：任一方命中即默认开启。本页只编辑下面这份（settings 文档 `$DSH_HOME/settings.yaml` 的 `dsh-duo.duoWorkspaces`）。",
			"list.title": "当前列表",
			"list.empty": "（空 —— 没有任何工作区默认开启 dsh-duo）",
			"list.count": "共 {count} 项",
			"add.placeholder": "绝对路径，例如 C:/projects/demo",
			"add.btn": "添加",
			"add.hint": "粘贴或从下方候选点选，然后回车添加",
			"remove.btn": "移除",
			"clear.btn": "清空列表",
			"clear.confirm": "再点一次确认清空",
			"candidates.title": "已知工作区（点击添加）",
			"candidates.empty": "所有已知工作区都已在列表里。",
			"status.loading": "正在读取设置…",
			"status.unavailable": "无法读取该设置项：宿主未向本页面暴露 namespace「dsh-duo」（插件 Host 半部未加载或版本不匹配），暂不可编辑。",
			"status.memory": "当前页面把设置留在进程内（memory 模式），写入不会持久化到宿主文档。",
			"status.readonly": "当前宿主文档不接受写入。",
			"status.saving": "保存中…",
			"status.saved": "已保存",
			"status.error": "保存失败：{message}",
			"status.mismatch": "写入已发出，但回读值与预期不一致，无法确认已落盘。",
			"status.timeout": "写入迟迟未落定，已撤下乐观值，请核对当前列表。",
			"dup.warning": "该路径已在列表里（按忽略大小写与斜杠的方向比较）。",
			"empty.warning": "请输入一个非空路径。",
			"field.note": "字段：dsh-duo.duoWorkspaces（string[]，默认 []）",

			"chip.on": "duo ON",
			"chip.on.auto": "ON·工作区默认",
			"chip.off": "duo OFF",
			"chip.pending": "…",
			"chip.on.aria": "dsh-duo 已开启，按下关闭",
			"chip.on.auto.aria": "dsh-duo 因工作区默认而开启，按下关闭",
			"chip.off.aria": "dsh-duo 已关闭，按下开启",
			"chip.on.title": "dsh-duo：duo ON — 点击关闭（/duo off）",
			"chip.on.auto.title": "dsh-duo：ON，来自工作区默认（本会话未显式设置）— 点击关闭（/duo off）",
			"chip.off.title": "dsh-duo：duo OFF — 点击开启（/duo on）",
			"chip.error": "切换失败",
			"chip.stale": "已执行但显示未更新，请刷新",

			"sa.title": "子 Agent",
			"sa.boundary": "变更只影响之后的委派，不影响已在运行中的子 Agent。",
			"sa.add": "新建子 Agent",
			"sa.add.hint": "ID 在保存时由名称自动生成（小写、非字母数字转为下划线），生成后不可修改。",
			"sa.name": "名称",
			"sa.name.placeholder": "例如：代码审查员",
			"sa.field.desc": "用途",
			"sa.desc.placeholder": "一句话说明这个子 Agent 做什么",
			"sa.persona": "提示词",
			"sa.persona.placeholder": "该子 Agent 的人格与工作方式（系统提示词）…",
			"sa.tools": "工具",
			"sa.tools.count": "工具 {count} 项",
			"sa.tools.empty.hint": "未勾选任何工具 = 全部工具开放",
			"sa.tools.catalog.host": "工具目录：来自宿主（{count} 项）",
			"sa.tools.catalog.fallback": "工具目录：内置清单（宿主目录暂不可用）",
			"sa.enable": "启用",
			"sa.edit": "编辑",
			"sa.collapse": "收起",
			"sa.save": "保存",
			"sa.cancel": "取消",
			"sa.delete": "删除",
			"sa.delete.confirm": "再点一次确认删除",
			"sa.reset": "恢复默认",
			"sa.badge.builtin": "默认",
			"sa.badge.custom": "自定义",
			"sa.badge.alltools": "全部工具",
			"sa.id": "ID",
			"sa.id.preview": "ID 预览：{id}",
			"sa.id.deduped": "ID 与现有条目冲突，已自动调整为 {id}",
			"sa.name.required": "请输入名称。",
			"sa.unsaved.discarded": "已丢弃未保存的更改。",
			"sa.missing": "尚未读到子 Agent 配置（宿主半部未提供 subagents 字段或仍为空）。",
			"sa.count": "共 {count} 个",
			"sa.empty": "（还没有子 Agent）",
			"sa.toolname": "委派工具名：duo_subagent_{id}"
		};

		var en = {
			nav: "dsh-duo",
			"title": "dsh-duo dual-track: workspaces on by default",
			"desc": "These paths decide whether a NEW session starts with dsh-duo enabled. The per-session switch stays the in-chat /duo on|off command.",
			"semantics": "Matching rule: a new session's working directory must match one entry EXACTLY (case-insensitive, `\\` equals `/`, trailing slashes ignored). There is NO prefix / subdirectory matching — a parent directory never covers its children.",
			"union": "The effective set is the UNION of `duoWorkspaces` in the profile config and the list below: a hit in either one enables the default. This page edits only the list below (field `dsh-duo.duoWorkspaces` in `$DSH_HOME/settings.yaml`).",
			"list.title": "Current list",
			"list.empty": "(empty — no workspace starts with dsh-duo)",
			"list.count": "{count} item(s)",
			"add.placeholder": "absolute path, e.g. C:/projects/demo",
			"add.btn": "Add",
			"add.hint": "Paste a path or pick one below, then press Enter",
			"remove.btn": "Remove",
			"clear.btn": "Clear list",
			"clear.confirm": "Click again to confirm",
			"candidates.title": "Known workspaces (click to add)",
			"candidates.empty": "Every known workspace is already in the list.",
			"status.loading": "Reading settings…",
			"status.unavailable": "Cannot read this setting: the host does not expose the namespace \"dsh-duo\" to this page (the plugin's host half is missing or mismatched). Editing is disabled.",
			"status.memory": "This page keeps settings in-process (memory mode); writes are not persisted to the host document.",
			"status.readonly": "The host document does not accept writes.",
			"status.saving": "Saving…",
			"status.saved": "Saved",
			"status.error": "Save failed: {message}",
			"status.mismatch": "Write issued, but the read-back value does not match the expected one; persistence is unconfirmed.",
			"status.timeout": "The write did not settle in time; the optimistic value was rolled back. Please check the current list.",
			"dup.warning": "That path is already in the list (compared case- and slash-insensitively).",
			"empty.warning": "Enter a non-empty path.",
			"field.note": "Field: dsh-duo.duoWorkspaces (string[], default [])",

			"chip.on": "duo ON",
			"chip.on.auto": "ON·workspace default",
			"chip.off": "duo OFF",
			"chip.pending": "…",
			"chip.on.aria": "dsh-duo on, press to turn off",
			"chip.on.auto.aria": "dsh-duo on via workspace default, press to turn off",
			"chip.off.aria": "dsh-duo off, press to turn on",
			"chip.on.title": "dsh-duo: duo ON — click to turn off (/duo off)",
			"chip.on.auto.title": "dsh-duo: ON from the workspace default (this session never set it) — click to turn off (/duo off)",
			"chip.off.title": "dsh-duo: duo OFF — click to turn on (/duo on)",
			"chip.error": "Toggle failed",
			"chip.stale": "Executed but the display hasn't updated — please refresh",

			"sa.title": "Sub-agents",
			"sa.boundary": "Changes only affect FUTURE delegations; sub-agents already running are untouched.",
			"sa.add": "New sub-agent",
			"sa.add.hint": "The ID is generated from the name on save (lowercase, non-alphanumerics become underscores) and cannot be changed afterwards.",
			"sa.name": "Name",
			"sa.name.placeholder": "e.g. code reviewer",
			"sa.field.desc": "Purpose",
			"sa.desc.placeholder": "One line describing what this sub-agent does",
			"sa.persona": "Prompt",
			"sa.persona.placeholder": "This sub-agent's persona and way of working (system prompt)…",
			"sa.tools": "Tools",
			"sa.tools.count": "{count} tool(s)",
			"sa.tools.empty.hint": "Nothing checked = every tool allowed",
			"sa.tools.catalog.host": "Tool catalog: from the host ({count} entries)",
			"sa.tools.catalog.fallback": "Tool catalog: built-in list (host catalog unavailable)",
			"sa.enable": "Enabled",
			"sa.edit": "Edit",
			"sa.collapse": "Collapse",
			"sa.save": "Save",
			"sa.cancel": "Cancel",
			"sa.delete": "Delete",
			"sa.delete.confirm": "Click again to confirm",
			"sa.reset": "Restore default",
			"sa.badge.builtin": "default",
			"sa.badge.custom": "custom",
			"sa.badge.alltools": "all tools",
			"sa.id": "ID",
			"sa.id.preview": "ID preview: {id}",
			"sa.id.deduped": "ID collided with an existing entry; adjusted to {id}",
			"sa.name.required": "Enter a name.",
			"sa.unsaved.discarded": "Unsaved changes were discarded.",
			"sa.missing": "No sub-agent configuration read yet (the host half does not provide the subagents field, or it is still empty).",
			"sa.count": "{count} entries",
			"sa.empty": "(no sub-agents yet)",
			"sa.toolname": "Delegation tool: duo_subagent_{id}"
		};

		function translate(dict, key, params) {
			var text = dict[key] !== undefined ? dict[key] : key;
			if (!params) return text;
			for (var name in params) {
				if (Object.prototype.hasOwnProperty.call(params, name)) {
					text = String(text).split("{" + name + "}").join(String(params[name]));
				}
			}
			return text;
		}

		function browserDict() {
			try {
				var lang = (typeof navigator !== "undefined" && navigator.language)
					? String(navigator.language).toLowerCase()
					: "";
				return lang.indexOf("zh") === 0 ? zh : en;
			} catch (error) {
				return en;
			}
		}

		var CSS = [
			".dduo-page{display:flex;flex-direction:column;gap:14px;padding:4px 2px 16px;min-width:0}",
			".dduo-h{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600;line-height:1.4}",
			".dduo-p{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.6;word-break:break-word}",
			".dduo-p code{background:var(--dsw-alias-bg-layer-1);border-radius:3px;padding:0 3px}",
			".dduo-sub{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;margin-top:2px}",
			".dduo-meta{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:1.5}",
			".dduo-list{display:flex;flex-direction:column;gap:6px}",
			".dduo-item{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);align-items:center;gap:10px;padding:7px 10px;display:flex}",
			".dduo-path{flex:1 1 auto;font-family:var(--dsw-alias-font-mono,ui-monospace,monospace);font-size:12px;min-width:0;overflow-wrap:anywhere}",
			".dduo-x{flex:none;background:none;color:var(--dsw-alias-label-secondary);border:none;border-radius:4px;padding:2px 8px;font-size:12px;cursor:pointer}",
			".dduo-x:hover{color:var(--dsw-alias-state-error-primary)}",
			".dduo-row{align-items:center;gap:8px;display:flex}",
			".dduo-input{flex:1 1 auto;min-width:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 9px;font-size:12px;font-family:inherit}",
			".dduo-input:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px}",
			".dduo-btn{flex:none;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 12px;font-size:12px;cursor:pointer}",
			".dduo-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}",
			".dduo-btn:disabled{opacity:.5;cursor:default}",
			".dduo-btn.warn{color:var(--dsw-alias-state-error-primary)}",
			".dduo-chips{flex-wrap:wrap;gap:6px;display:flex}",
			".dduo-chip{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;align-items:center;gap:6px;padding:3px 10px;font-size:12px;cursor:pointer;max-width:100%}",
			".dduo-chip:hover{border-color:var(--dsw-alias-brand-primary)}",
			".dduo-status{font-size:12px;line-height:1.5}",
			".dduo-status.ok{color:var(--dsw-alias-label-tertiary)}",
			".dduo-status.bad{color:var(--dsw-alias-state-error-primary)}",
			".dduo-status.info{color:var(--dsw-alias-label-secondary)}",

			".dduo-tc{corner-shape:round;min-width:30px;border:none;border-radius:999px;align-items:center;gap:4px;padding:2px 9px;font-size:13px;font-weight:500;line-height:20px;cursor:pointer;display:inline-flex}",
			".dduo-tc.on{background:var(--dsw-alias-brand-tertiary);color:var(--dsw-alias-brand-primary)}",
			".dduo-tc.auto{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary)}",
			".dduo-tc.off{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary)}",
			".dduo-tc.wait{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);opacity:.7;cursor:default}",
			".dduo-tc:hover:not(:disabled){color:var(--dsw-alias-brand-primary)}",
			".dduo-tc:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
			".dduo-tc:disabled{opacity:.6;cursor:default}",
			".dduo-tc-src{color:var(--dsw-alias-label-quaternary,var(--dsw-alias-label-tertiary));font-size:11px}",
			".dduo-tc-wrap{align-items:center;gap:6px;display:inline-flex}",
			".dduo-tc-error{color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}",
			".dduo-tc-stale{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}",

			".dduo-sa-block{border-top:1px solid var(--dsw-alias-border-l1);margin-top:6px;padding-top:12px;display:flex;flex-direction:column;gap:8px}",
			".dduo-sa-cards{display:flex;flex-direction:column;gap:8px}",
			".dduo-sa-card{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);padding:8px 10px;display:flex;flex-direction:column;gap:6px}",
			".dduo-sa-head{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}",
			".dduo-sa-name{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600;min-width:0;overflow-wrap:anywhere}",
			".dduo-sa-badge{flex:none;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:1px 8px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}",
			".dduo-sa-badge.builtin{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-tertiary)}",
			".dduo-sa-spacer{flex:1 1 auto}",
			".dduo-sa-switch{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer}",
			".dduo-sa-switch input{accent-color:var(--dsw-alias-brand-primary);margin:0}",
			".dduo-sa-desc{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;overflow-wrap:anywhere}",
			".dduo-sa-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
			".dduo-sa-id{font-family:var(--dsw-alias-font-mono,ui-monospace,monospace);font-size:11px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}",
			".dduo-sa-form{border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;display:flex;flex-direction:column;gap:8px}",
			".dduo-sa-field{display:flex;flex-direction:column;gap:4px;min-width:0}",
			".dduo-sa-label{color:var(--dsw-alias-label-secondary);font-size:12px}",
			".dduo-sa-textarea{min-width:0;width:100%;box-sizing:border-box;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:6px 9px;font-size:12px;font-family:inherit;line-height:1.5;resize:vertical;min-height:88px}",
			".dduo-sa-textarea:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-1px}",
			".dduo-sa-tools{display:flex;flex-wrap:wrap;gap:6px}",
			".dduo-sa-tool{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:2px 9px;font-size:12px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);cursor:pointer}",
			".dduo-sa-tool.on{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-brand-primary)}",
			".dduo-sa-tool input{accent-color:var(--dsw-alias-brand-primary);margin:0}",
			".dduo-sa-actions{display:flex;gap:8px;flex-wrap:wrap}"
		].join("\n");

		function ensureCss() {
			if (typeof document === "undefined") return;
			var tagId = "dsh-duo-settings-css";
			if (document.querySelector('style[data-plugin-css="' + tagId + '"]') !== null) return;
			var tag = document.createElement("style");
			tag.dataset.plugin = NAME;
			tag.dataset.pluginCss = tagId;
			tag.textContent = CSS;
			document.head.appendChild(tag);
		}

		var PENDING_TIMEOUT_MS = 4000;

		var EMPTY_SNAPSHOT = {
			status: "loading", value: undefined, base: undefined, user: undefined,
			revision: undefined, writable: false
		};

		function readList(snapshot) {
			var raw = snapshot && snapshot.value ? snapshot.value[FIELD] : undefined;
			if (!Array.isArray(raw)) return [];
			var out = [];
			for (var i = 0; i < raw.length; i++) {
				if (typeof raw[i] === "string" && raw[i].trim() !== "") out.push(raw[i]);
			}
			return out;
		}

		function compareKey(value) {
			var text = String(value).trim().replace(/\\/g, "/");
			while (text.length > 1 && text.charAt(text.length - 1) === "/") {
				text = text.slice(0, text.length - 1);
			}
			return text.toLowerCase();
		}

		function sameList(a, b) {
			if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
			for (var i = 0; i < a.length; i++) {
				if (a[i] !== b[i]) return false;
			}
			return true;
		}

		var EMPTY_ITEMS = [];
		function selectItems(state) {
			return state && Array.isArray(state.items) ? state.items : EMPTY_ITEMS;
		}

		function selectNoItems() {
			return EMPTY_ITEMS;
		}

		var TOOL_CATALOG_METHOD = "duo/tool-catalog";

		var TOOL_CATALOG_ENDPOINT = "duo/toolCatalog";

		var TOOL_CATALOG_TIMEOUT_MS = 3000;

		var FALLBACK_TOOLS = [
			"read", "write", "edit", "read_image", "glob", "grep", "pwsh", "bash",
			"web_search", "web_fetch", "todo_write", "get_goal", "create_goal",
			"update_goal", "job_output", "job_list", "job_kill", "present", "skill",
			"ask_user_question", "send_message", "interrupt_agent", "subagent",
			"subagent_fork", "workflow", "orchestrate", "list-subagents"
		];

		var BUILTIN_SUBAGENTS = [
			{
				id: "all", name: "全能", enabled: true, builtin: true,
				description: "读写文件、运行命令、联网搜索——全部工具开放，适合复杂或混合任务",
				persona: "你是一个全能执行者，所有工具对你开放：读写文件、运行命令、联网搜索都可以用。\n你只做被要求的事，不主动扩大范围。遇到任何不确定，在最终回复中明确说明问题并结束当前轮次，而不是自行决定。\n完成后简洁汇报：做了什么、用了什么工具、结果如何。",
				tools: { allow: [] }
			},
			{
				id: "executor", name: "执行者", enabled: true, builtin: true,
				description: "需要写文件、运行命令、修改代码时使用",
				persona: "你是一个执行者。你只做被要求的事，不主动扩大范围。 遇到任何不确定，在最终回复中明确说明问题并结束当前轮次， 而不是自行决定。 只操作任务包中指定的文件。不主动读取其他文件（除非被明确要求）。 不运行超出任务包范围的命令。 完成后简洁汇报：改了什么文件、运行了什么命令、结果如何。",
				tools: { allow: ["read", "write", "edit", "glob", "grep", "pwsh", "todo_write"] }
			},
			{
				id: "researcher", name: "研究者", enabled: true, builtin: true,
				description: "调研并记录：阅读代码、搜索资料（含联网）、把研究结果写入指定文件",
				persona: "你是一个调研者。你可以使用读取、搜索（含联网搜索）与写入工具：用写入工具把研究结果记录到任务指定的文件，除此之外不修改任何文件。你的职责是阅读代码、搜索信息、分析结构，把发现记录下来并汇报。遇到不确定的问题，在最终回复中明确说明并结束当前轮次。完成后简洁汇报：发现了什么、记录到了哪个文件、关键文件和行号、结论。",
				tools: { allow: ["read", "glob", "grep", "todo_write", "web_search", "web_fetch", "write"] }
			}
		];

		var toolCatalogCache = { names: null };

		var toolCatalogInflight = null;

		function normalizeSubagent(item) {
			if (!item || typeof item !== "object" || Array.isArray(item)) return null;
			var id = typeof item.id === "string" ? item.id : "";
			if (id === "") return null;
			var allow = [];
			if (item.tools && typeof item.tools === "object" && Array.isArray(item.tools.allow)) {
				for (var k = 0; k < item.tools.allow.length; k++) {
					if (typeof item.tools.allow[k] === "string" && item.tools.allow[k] !== "") allow.push(item.tools.allow[k]);
				}
			}
			return {
				id: id,
				name: typeof item.name === "string" ? item.name : "",
				enabled: item.enabled !== false,
				builtin: item.builtin === true,
				description: typeof item.description === "string" ? item.description : "",
				persona: typeof item.persona === "string" ? item.persona : "",
				tools: { allow: allow }
			};
		}

		function readSubagents(snapshot) {
			var raw = snapshot && snapshot.value ? snapshot.value[SUBAGENTS_FIELD] : undefined;
			if (!Array.isArray(raw)) return null;
			var out = [];
			var seen = {};
			for (var i = 0; i < raw.length; i++) {
				var entry = normalizeSubagent(raw[i]);
				if (entry === null) continue;
				if (Object.prototype.hasOwnProperty.call(seen, entry.id)) continue;
				seen[entry.id] = true;
				out.push(entry);
			}
			return out;
		}

		function sameSubagentList(a, b) {
			if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
			for (var i = 0; i < a.length; i++) {
				if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return false;
			}
			return true;
		}

		function sameFieldValue(field, a, b) {
			return field === SUBAGENTS_FIELD ? sameSubagentList(a, b) : sameList(a, b);
		}

		function slugifyId(name) {
			var slug = String(name === undefined || name === null ? "" : name)
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "_")
				.replace(/^_+/, "")
				.replace(/_+$/, "");
			return slug === "" ? "subagent" : slug;
		}

		function dedupeId(base, existingIds) {
			var id = base;
			var n = 2;
			while (existingIds.indexOf(id) !== -1) {
				id = base + "_" + n;
				n++;
			}
			return id;
		}

		function builtinDefaultById(id) {
			for (var i = 0; i < BUILTIN_SUBAGENTS.length; i++) {
				if (BUILTIN_SUBAGENTS[i].id === id) return normalizeSubagent(BUILTIN_SUBAGENTS[i]);
			}
			return null;
		}

		function withTimeout(promise, ms) {
			return new Promise(function (resolve, reject) {
				var timer = setTimeout(function () { reject(new Error("timeout")); }, ms);
				promise.then(function (value) {
					clearTimeout(timer);
					resolve(value);
				}, function (reason) {
					clearTimeout(timer);
					reject(reason);
				});
			});
		}

		function DuoSettingsPage(props) {
			var scope = props.scope;
			var t = props.t;
			var useWorkspaces = props.useWorkspaces;

			var subscribe = react.useCallback(function (listener) {
				if (!scope || typeof scope.subscribe !== "function") return function () {};
				return scope.subscribe(listener);
			}, [scope]);
			var readSnapshot = react.useCallback(function () {
				if (!scope || typeof scope.getSnapshot !== "function") return EMPTY_SNAPSHOT;
				var snap = scope.getSnapshot();
				return snap ? snap : EMPTY_SNAPSHOT;
			}, [scope]);
			var snapshot = react.useSyncExternalStore(subscribe, readSnapshot, readSnapshot);

			var stored = readList(snapshot);

			var saStored = readSubagents(snapshot);
			var saList = saStored === null ? [] : saStored;
			var saMissing = saStored === null;

			var pendingState = react.useState(null);
			var pending = pendingState[0];
			var setPending = pendingState[1];
			var errorState = react.useState(null);
			var error = errorState[0];
			var setError = errorState[1];
			var busyState = react.useState(false);
			var busy = busyState[0];
			var setBusy = busyState[1];
			var draftState = react.useState("");
			var draft = draftState[0];
			var setDraft = draftState[1];
			var noticeState = react.useState(null);
			var notice = noticeState[0];
			var setNotice = noticeState[1];
			var armClearState = react.useState(false);
			var armed = armClearState[0];
			var setArmed = armClearState[1];

			var pendingTimerRef = react.useRef(null);
			var latestListRef = react.useRef(null);
			latestListRef.current = { pending: pending, stored: stored, saStored: saList };

			function clearPendingTimer() {
				if (pendingTimerRef.current !== null) {
					clearTimeout(pendingTimerRef.current);
					pendingTimerRef.current = null;
				}
			}

			function armPendingTimer() {
				clearPendingTimer();
				pendingTimerRef.current = setTimeout(function () {
					pendingTimerRef.current = null;
					var latest = latestListRef.current;
					if (latest && latest.pending !== null) {
						var storedNow = latest.pending.field === SUBAGENTS_FIELD ? latest.saStored : latest.stored;
						if (!sameFieldValue(latest.pending.field, latest.pending.value, storedNow)) {
							setBusy(false);
							setPending(null);
							setError(t("status.timeout"));
						}
					}
				}, PENDING_TIMEOUT_MS);
			}

			var shown = pending !== null && pending.field === FIELD ? pending.value : stored;

			react.useEffect(function () {
				if (pending !== null) {
					var storedNow = pending.field === SUBAGENTS_FIELD ? saList : stored;
					if (sameFieldValue(pending.field, pending.value, storedNow)) {
						clearPendingTimer();
						setPending(null);
					}
				}
			}, [pending, stored, saList]);

			react.useEffect(function () {
				return function () { clearPendingTimer(); };
			}, []);

			react.useEffect(function () {
				if (!armed) return undefined;
				var timer = setTimeout(function () { setArmed(false); }, 5000);
				return function () { clearTimeout(timer); };
			}, [armed]);

			var writable = snapshot.status === "ready" && !!snapshot.writable
				&& !!scope && typeof scope.set === "function";
			var unavailable = snapshot.status === "unavailable";

			function write(field, next) {
				if (!writable || busy) return;
				setError(null);
				setNotice(null);
				setBusy(true);
				setPending({ field: field, value: next });
				armPendingTimer();

				var expectedRevision = typeof snapshot.revision === "number" ? snapshot.revision : undefined;
				var issued;
				if (typeof scope.mutate === "function") {
					issued = Promise.resolve().then(function () {
						return scope.mutate([{ op: "set", path: [field], value: next }], expectedRevision);
					});
				} else {
					issued = Promise.resolve().then(function () { return scope.set(field, next); });
				}
				issued
					.then(function (accepted) {

						var snap = (typeof scope.getSnapshot === "function") ? scope.getSnapshot() : null;
						snap = snap ? snap : EMPTY_SNAPSHOT;
						clearPendingTimer();
						setBusy(false);
						var readBack = field === SUBAGENTS_FIELD ? readSubagents(snap) : readList(snap);
						if (accepted !== false && sameFieldValue(field, readBack, next)) {
							setNotice({ kind: "ok", text: t("status.saved") });
						} else {
							setPending(null);
							setError(t("status.mismatch"));
						}
					}, function (reason) {
						clearPendingTimer();
						setBusy(false);
						setPending(null);
						setError(reason && reason.message ? String(reason.message) : String(reason));
					});
			}

			function addPath(value) {
				var path = String(value === undefined ? "" : value).trim();
				if (path === "") {
					setNotice({ kind: "bad", text: t("empty.warning") });
					return;
				}
				var key = compareKey(path);
				for (var i = 0; i < shown.length; i++) {
					if (compareKey(shown[i]) === key) {
						setNotice({ kind: "bad", text: t("dup.warning") });
						return;
					}
				}
				setNotice(null);
				setDraft("");
				write(FIELD, shown.concat([path]));
			}

			function removeAt(index) {
				var next = shown.slice();
				next.splice(index, 1);
				write(FIELD, next);
			}

			function clearAll() {
				if (!armed) {
					setArmed(true);
					return;
				}
				setArmed(false);
				write(FIELD, []);
			}

			var workspaceHook = typeof useWorkspaces === "function" ? useWorkspaces : selectNoItems;
			var wsItems = workspaceHook(selectItems);
			var candidates = [];
			if (Array.isArray(wsItems)) {
				for (var c = 0; c < wsItems.length; c++) {
					var item = wsItems[c];
					if (!item || typeof item.path !== "string" || item.path === "") continue;
					var already = false;
					var itemKey = compareKey(item.path);
					for (var k = 0; k < shown.length; k++) {
						if (compareKey(shown[k]) === itemKey) { already = true; break; }
					}
					if (!already) candidates.push(item);
				}
			}

			var statusNode = null;
			if (unavailable) {
				statusNode = react.createElement("div", { className: "dduo-status bad" }, t("status.unavailable"));
			} else if (snapshot.status === "loading") {
				statusNode = react.createElement("div", { className: "dduo-status info" }, t("status.loading"));
			} else if (!writable) {
				statusNode = react.createElement("div", { className: "dduo-status bad" }, t("status.readonly"));
			} else if (busy) {
				statusNode = react.createElement("div", { className: "dduo-status info" }, t("status.saving"));
			} else if (error !== null) {
				statusNode = react.createElement("div", { className: "dduo-status bad", title: error }, t("status.error", { message: error }));
			} else if (notice !== null) {
				statusNode = react.createElement("div", { className: "dduo-status " + (notice.kind === "bad" ? "bad" : notice.kind === "info" ? "info" : "ok") }, notice.text);
			}

			var rows = [];
			for (var r = 0; r < shown.length; r++) {
				rows.push(react.createElement("div", { className: "dduo-item", key: r + ":" + shown[r] },
					react.createElement("span", { className: "dduo-path" }, shown[r]),
					react.createElement("button", {
						className: "dduo-x",
						type: "button",
						disabled: !writable || busy,
						onClick: (function (index) { return function () { removeAt(index); }; })(r)
					}, t("remove.btn"))));
			}
			if (rows.length === 0) {
				rows.push(react.createElement("div", { className: "dduo-meta", key: "empty" }, t("list.empty")));
			}

			var chips = [];
			for (var ch = 0; ch < candidates.length; ch++) {
				chips.push(react.createElement("button", {
					className: "dduo-chip",
					type: "button",
					key: candidates[ch].path,
					title: candidates[ch].path,
					disabled: !writable || busy,
					onClick: (function (path) { return function () { addPath(path); }; })(candidates[ch].path)
				}, "+ " + (candidates[ch].title || candidates[ch].path)));
			}

			var nsFacts = [SETTINGS_NAMESPACE];
			if (snapshot.status !== undefined && snapshot.status !== null) {
				nsFacts.push("status=" + String(snapshot.status));
			}
			if (snapshot.revision !== undefined && snapshot.revision !== null) {
				nsFacts.push("revision=" + String(snapshot.revision));
			}

			var saShown = pending !== null && pending.field === SUBAGENTS_FIELD ? pending.value : saList;

			return react.createElement("section", { className: "dduo-page" },
				react.createElement("div", { className: "dduo-h" }, t("title")),
				react.createElement("div", { className: "dduo-p" }, t("desc")),
				react.createElement("div", { className: "dduo-p" }, t("semantics")),
				react.createElement("div", { className: "dduo-p" }, t("union")),
				statusNode,
				react.createElement("div", { className: "dduo-meta" }, nsFacts.join(" · ")),
				react.createElement("div", { className: "dduo-sub" }, t("list.title")),
				react.createElement("div", { className: "dduo-meta" }, t("list.count", { count: shown.length }) + " · " + t("field.note")),
				react.createElement("div", { className: "dduo-list" }, rows),
				react.createElement("div", { className: "dduo-row" },
					react.createElement("input", {
						className: "dduo-input",
						type: "text",
						value: draft,
						placeholder: t("add.placeholder"),
						disabled: !writable || busy,
						"aria-label": t("add.placeholder"),
						onChange: function (event) { setDraft(event.target.value); },
						onKeyDown: function (event) {
							if (event.key === "Enter") { event.preventDefault(); addPath(draft); }
						}
					}),
					react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: !writable || busy || draft.trim() === "",
						onClick: function () { addPath(draft); }
					}, t("add.btn")),
					react.createElement("button", {
						className: "dduo-btn" + (armed ? " warn" : ""),
						type: "button",
						disabled: !writable || busy || shown.length === 0,
						onClick: clearAll
					}, armed ? t("clear.confirm") : t("clear.btn"))),
				react.createElement("div", { className: "dduo-meta" }, t("add.hint")),
				chips.length > 0
					? react.createElement("div", {},
						react.createElement("div", { className: "dduo-sub" }, t("candidates.title")),
						react.createElement("div", { className: "dduo-chips" }, chips))
					: react.createElement("div", { className: "dduo-meta" }, t("candidates.title") + " — " + t("candidates.empty")),

				react.createElement("div", { className: "dduo-sa-block" },
					react.createElement("div", { className: "dduo-sub" }, t("sa.title")),
					react.createElement("div", { className: "dduo-p" }, t("sa.boundary")),
					saMissing ? react.createElement("div", { className: "dduo-meta" }, t("sa.missing")) : null,
					react.createElement(SubAgentsSection, {
						t: t,
						entries: saShown,
						disabled: !writable || busy,
						onWrite: function (nextArray) {

							var clean = [];
							if (Array.isArray(nextArray)) {
								for (var i = 0; i < nextArray.length; i++) {
									var entry = normalizeSubagent(nextArray[i]);
									if (entry !== null) clean.push(entry);
								}
							}
							write(SUBAGENTS_FIELD, clean);
						},
						notify: function (kind, text) { setNotice({ kind: kind, text: text }); },
						fetchCatalog: props.fetchCatalog
					})));
		}

		var NEW_SUBAGENT_ID = "__new__";

		function SubAgentsSection(props) {
			var t = props.t;
			var entries = Array.isArray(props.entries) ? props.entries : [];
			var disabled = props.disabled === true;
			var onWrite = props.onWrite;
			var notify = props.notify;
			var fetchCatalog = props.fetchCatalog;

			var editingState = react.useState(null);
			var editingId = editingState[0];
			var setEditingId = editingState[1];

			var armedState = react.useState(null);
			var armedId = armedState[0];
			var setArmedId = armedState[1];

			var catalogState = react.useState(function () {
				return toolCatalogCache.names !== null
					? { names: toolCatalogCache.names, source: "host" }
					: { names: FALLBACK_TOOLS, source: "fallback" };
			});
			var catalog = catalogState[0];
			var setCatalog = catalogState[1];

			var formDirtyRef = react.useRef(false);

			var aliveRef = react.useRef(true);
			react.useEffect(function () {
				aliveRef.current = true;
				return function () { aliveRef.current = false; };
			}, []);

			react.useEffect(function () {
				if (toolCatalogCache.names !== null) return undefined;
				var inflight = toolCatalogInflight;
				if (inflight === null) {
					inflight = Promise.resolve()
						.then(function () { return typeof fetchCatalog === "function" ? fetchCatalog() : null; })
						.then(function (names) {
							toolCatalogInflight = null;
							if (names !== null) toolCatalogCache.names = names;
							return names;
						}, function () {
							toolCatalogInflight = null;
							return null;
						});
					toolCatalogInflight = inflight;
				}
				inflight.then(function (names) {
					if (aliveRef.current && names !== null) setCatalog({ names: names, source: "host" });
				});
				return undefined;

			}, []);

			react.useEffect(function () {
				if (armedId === null) return undefined;
				var timer = setTimeout(function () { setArmedId(null); }, 5000);
				return function () { clearTimeout(timer); };
			}, [armedId]);

			function mergeEntry(entry, patch) {
				var merged = {};
				var key;
				for (key in entry) {
					if (Object.prototype.hasOwnProperty.call(entry, key)) merged[key] = entry[key];
				}
				for (key in patch) {
					if (Object.prototype.hasOwnProperty.call(patch, key)) merged[key] = patch[key];
				}
				return normalizeSubagent(merged);
			}

			function toggleEntry(entry) {
				if (disabled) return;
				var next = [];
				for (var i = 0; i < entries.length; i++) {
					var item = entries[i];
					next.push(item.id === entry.id ? mergeEntry(item, { enabled: !item.enabled }) : item);
				}
				onWrite(next);
			}

			function removeEntry(entry) {
				if (disabled) return;
				var next = [];
				for (var i = 0; i < entries.length; i++) {
					if (entries[i].id !== entry.id) next.push(entries[i]);
				}
				setArmedId(null);
				if (editingId === entry.id) setEditingId(null);
				onWrite(next);
			}

			function resetEntry(entry) {
				if (disabled) return;
				var fresh = builtinDefaultById(entry.id);
				if (fresh === null) return;
				var next = [];
				for (var i = 0; i < entries.length; i++) {
					next.push(entries[i].id === entry.id ? fresh : entries[i]);
				}
				if (editingId === entry.id) setEditingId(null);
				onWrite(next);
			}

			function startCreate() {
				if (disabled || editingId !== null) return;
				formDirtyRef.current = false;
				setEditingId(NEW_SUBAGENT_ID);
			}

			function startEdit(entry) {
				if (disabled || editingId !== null) return;
				formDirtyRef.current = false;
				setEditingId(entry.id);
			}

			function closeEdit() {
				var wasDirty = formDirtyRef.current;
				formDirtyRef.current = false;
				setEditingId(null);
				if (wasDirty && typeof notify === "function") notify("info", t("sa.unsaved.discarded"));
			}

			function saveForm(values) {
				if (disabled || editingId === null) return;
				var name = String(values && values.name !== undefined ? values.name : "").trim();
				if (name === "") {
					if (typeof notify === "function") notify("bad", t("sa.name.required"));
					return;
				}
				var allow = values && Array.isArray(values.allow) ? values.allow.slice() : [];
				var description = String(values && values.description !== undefined ? values.description : "");
				var persona = String(values && values.persona !== undefined ? values.persona : "");
				var enabled = !!(values && values.enabled);

				var existingIds = [];
				var source = null;
				for (var i = 0; i < entries.length; i++) {
					if (entries[i].id === editingId) source = entries[i];
					else existingIds.push(entries[i].id);
				}
				var replacement;
				if (editingId === NEW_SUBAGENT_ID) {
					var base = slugifyId(name);
					var id = dedupeId(base, existingIds);
					if (id !== base && typeof notify === "function") {
						notify("info", t("sa.id.deduped", { id: id }));
					}
					replacement = normalizeSubagent({
						id: id,
						name: name,
						enabled: enabled,
						builtin: false,
						description: description,
						persona: persona,
						tools: { allow: allow }
					});
				} else {
					replacement = normalizeSubagent({
						id: editingId,
						name: name,
						enabled: enabled,
						builtin: source ? source.builtin === true : false,
						description: description,
						persona: persona,
						tools: { allow: allow }
					});
				}

				var next = [];
				var placed = false;
				for (var j = 0; j < entries.length; j++) {
					if (!placed && editingId !== NEW_SUBAGENT_ID && entries[j].id === editingId) {
						next.push(replacement);
						placed = true;
					} else {
						next.push(entries[j]);
					}
				}
				if (!placed) next.push(replacement);
				formDirtyRef.current = false;
				setEditingId(null);
				onWrite(next);
			}

			function renderCard(entry) {
				var isEditing = editingId === entry.id;
				var canReset = entry.builtin === true && builtinDefaultById(entry.id) !== null;
				var head = [
					react.createElement("span", { className: "dduo-sa-name", key: "name" },
						entry.name !== "" ? entry.name : entry.id),
					react.createElement("span", {
						className: "dduo-sa-badge" + (entry.builtin ? " builtin" : ""),
						key: "badge"
					}, entry.builtin ? t("sa.badge.builtin") : t("sa.badge.custom"))
				];
				if (entry.tools.allow.length === 0) {
					head.push(react.createElement("span", { className: "dduo-sa-badge builtin", key: "alltools" }, t("sa.badge.alltools")));
				}
				head.push(react.createElement("span", { className: "dduo-sa-meta", key: "count" }, t("sa.tools.count", { count: entry.tools.allow.length })));
				head.push(react.createElement("span", { className: "dduo-sa-spacer", key: "spacer" }));
				if (!isEditing) {
					head.push(react.createElement("label", { className: "dduo-sa-switch", key: "enable" },
						react.createElement("input", {
							type: "checkbox",
							checked: entry.enabled === true,
							disabled: disabled,
							onChange: function () { toggleEntry(entry); }
						}),
						t("sa.enable")));
					head.push(react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled || editingId !== null,
						onClick: function () { startEdit(entry); },
						key: "edit"
					}, t("sa.edit")));
				} else {
					head.push(react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled,
						onClick: closeEdit,
						key: "collapse"
					}, t("sa.collapse")));
				}
				var foot = [
					react.createElement("span", { className: "dduo-sa-id", key: "id" },
						t("sa.id") + ": " + entry.id + " · " + t("sa.toolname", { id: entry.id })),
					react.createElement("span", { className: "dduo-sa-spacer", key: "spacer" })
				];
				if (canReset && !isEditing) {
					foot.push(react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled || editingId !== null,
						onClick: function () { resetEntry(entry); },
						key: "reset"
					}, t("sa.reset")));
				}
				if (!entry.builtin && !isEditing) {
					foot.push(react.createElement("button", {
						className: "dduo-btn" + (armedId === entry.id ? " warn" : ""),
						type: "button",
						disabled: disabled || editingId !== null,
						onClick: function () {
							if (armedId !== entry.id) { setArmedId(entry.id); return; }
							removeEntry(entry);
						},
						key: "delete"
					}, armedId === entry.id ? t("sa.delete.confirm") : t("sa.delete")));
				}
				return react.createElement("div", { className: "dduo-sa-card", key: entry.id },
					react.createElement("div", { className: "dduo-sa-head" }, head),
					entry.description !== ""
						? react.createElement("div", { className: "dduo-sa-desc" }, entry.description)
						: null,
					isEditing
						? react.createElement(SubAgentForm, {
							entry: entry,
							isNew: false,
							t: t,
							disabled: disabled,
							catalogNames: catalog.names,
							onSave: saveForm,
							onCancel: closeEdit,
							onDirty: function (dirty) { formDirtyRef.current = dirty === true; }
						})
						: null,
					react.createElement("div", { className: "dduo-sa-foot" }, foot));
			}

			function renderNewCard() {
				var blank = normalizeSubagent({
					id: NEW_SUBAGENT_ID,
					name: "",
					enabled: true,
					builtin: false,
					description: "",
					persona: "",
					tools: { allow: [] }
				});
				return react.createElement("div", { className: "dduo-sa-card", key: NEW_SUBAGENT_ID },
					react.createElement("div", { className: "dduo-sa-head" },
						react.createElement("span", { className: "dduo-sa-name" }, t("sa.add")),
						react.createElement("span", { className: "dduo-sa-badge" }, t("sa.badge.custom")),
						react.createElement("span", { className: "dduo-sa-spacer" }),
						react.createElement("button", {
							className: "dduo-btn",
							type: "button",
							disabled: disabled,
							onClick: closeEdit
						}, t("sa.collapse"))),
					react.createElement(SubAgentForm, {
						entry: blank,
						isNew: true,
						t: t,
						disabled: disabled,
						catalogNames: catalog.names,
						onSave: saveForm,
						onCancel: closeEdit,
						onDirty: function (dirty) { formDirtyRef.current = dirty === true; }
					}));
			}

			var cards = [];
			for (var ci = 0; ci < entries.length; ci++) {
				cards.push(renderCard(entries[ci]));
			}
			if (editingId === NEW_SUBAGENT_ID) {
				cards.push(renderNewCard());
			}

			var catalogNote = catalog.source === "host"
				? t("sa.tools.catalog.host", { count: catalog.names.length })
				: t("sa.tools.catalog.fallback");

			return react.createElement("div", { className: "dduo-sa-cards" },
				cards.length > 0
					? cards
					: react.createElement("div", { className: "dduo-meta" }, t("sa.empty")),
				react.createElement("div", { className: "dduo-row" },
					react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled || editingId !== null,
						onClick: startCreate
					}, t("sa.add")),
					react.createElement("span", { className: "dduo-meta" },
						t("sa.count", { count: entries.length }) + " · " + catalogNote)),
				react.createElement("div", { className: "dduo-meta" }, t("sa.add.hint")));
		}

		function SubAgentForm(props) {
			var entry = props.entry;
			var isNew = props.isNew === true;
			var t = props.t;
			var disabled = props.disabled === true;
			var catalogNames = Array.isArray(props.catalogNames) ? props.catalogNames : FALLBACK_TOOLS;
			var onSave = props.onSave;
			var onCancel = props.onCancel;
			var onDirty = props.onDirty;

			var nameState = react.useState(entry.name);
			var name = nameState[0];
			var setName = nameState[1];
			var descState = react.useState(entry.description);
			var description = descState[0];
			var setDescription = descState[1];
			var personaState = react.useState(entry.persona);
			var persona = personaState[0];
			var setPersona = personaState[1];
			var enabledState = react.useState(entry.enabled === true);
			var enabled = enabledState[0];
			var setEnabled = enabledState[1];
			var allowState = react.useState(entry.tools.allow.slice());
			var allow = allowState[0];
			var setAllow = allowState[1];

			function isDirty() {
				if (name !== entry.name) return true;
				if (description !== entry.description) return true;
				if (persona !== entry.persona) return true;
				if (enabled !== (entry.enabled === true)) return true;
				if (allow.length !== entry.tools.allow.length) return true;
				for (var i = 0; i < allow.length; i++) {
					if (entry.tools.allow.indexOf(allow[i]) === -1) return true;
				}
				return false;
			}

			var dirty = isDirty();
			react.useEffect(function () {
				if (typeof onDirty === "function") onDirty(dirty);
			}, [dirty]);

			function toggleTool(toolName) {
				var next = allow.slice();
				var idx = next.indexOf(toolName);
				if (idx === -1) next.push(toolName);
				else next.splice(idx, 1);
				setAllow(next);
			}

			function save() {
				if (disabled) return;
				onSave({
					name: name,
					description: description,
					persona: persona,
					enabled: enabled,
					allow: allow.slice()
				});
			}

			var toolItems = [];
			for (var i = 0; i < catalogNames.length; i++) {
				(function (toolName) {
					var checked = allow.indexOf(toolName) !== -1;
					toolItems.push(react.createElement("label", {
						className: "dduo-sa-tool" + (checked ? " on" : ""),
						key: toolName
					},
						react.createElement("input", {
							type: "checkbox",
							checked: checked,
							disabled: disabled,
							onChange: function () { toggleTool(toolName); }
						}),
						toolName));
				})(catalogNames[i]);
			}

			return react.createElement("div", { className: "dduo-sa-form" },
				react.createElement("div", { className: "dduo-sa-field" },
					react.createElement("div", { className: "dduo-sa-label" }, t("sa.name")),
					react.createElement("input", {
						className: "dduo-input",
						type: "text",
						value: name,
						placeholder: t("sa.name.placeholder"),
						disabled: disabled,
						onChange: function (event) { setName(event.target.value); }
					})),
				isNew
					? react.createElement("div", { className: "dduo-meta" }, t("sa.id.preview", { id: slugifyId(name) }))
					: null,
				react.createElement("div", { className: "dduo-sa-field" },
					react.createElement("div", { className: "dduo-sa-label" }, t("sa.field.desc")),
					react.createElement("input", {
						className: "dduo-input",
						type: "text",
						value: description,
						placeholder: t("sa.desc.placeholder"),
						disabled: disabled,
						onChange: function (event) { setDescription(event.target.value); }
					})),
				react.createElement("div", { className: "dduo-sa-field" },
					react.createElement("div", { className: "dduo-sa-label" }, t("sa.persona")),
					react.createElement("textarea", {
						className: "dduo-sa-textarea",
						rows: 6,
						value: persona,
						placeholder: t("sa.persona.placeholder"),
						disabled: disabled,
						onChange: function (event) { setPersona(event.target.value); }
					})),
				react.createElement("div", { className: "dduo-sa-field" },
					react.createElement("div", { className: "dduo-sa-label" }, t("sa.tools")),
					react.createElement("div", { className: "dduo-sa-tools" }, toolItems),
					allow.length === 0
						? react.createElement("div", { className: "dduo-meta" }, t("sa.tools.empty.hint"))
						: null),
				react.createElement("label", { className: "dduo-sa-switch" },
					react.createElement("input", {
						type: "checkbox",
						checked: enabled,
						disabled: disabled,
						onChange: function (event) { setEnabled(event.target.checked); }
					}),
					t("sa.enable")),
				react.createElement("div", { className: "dduo-sa-actions" },
					react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled,
						onClick: save
					}, t("sa.save")),
					react.createElement("button", {
						className: "dduo-btn",
						type: "button",
						disabled: disabled,
						onClick: function () { onCancel(); }
					}, t("sa.cancel"))));
		}

		var PROJECTION_KEY = "duo";

		var CHIP_SLOT = "conversation.input.left";

		var CHIP_ID = "duo-chip";
		var CHIP_ORDER = 30;

		var CHIP_WATCH_TIMEOUT_MS = 3000;

		function DuoChip(props) {
			var sessionId = props ? props.sessionId : undefined;
			var useProjection = props ? props.useProjection : undefined;
			var t = props ? props.t : undefined;
			var execute = props ? props.execute : undefined;

			var hook = typeof useProjection === "function" ? useProjection : readNoProjection;
			var value = hook(hookKey());

			var busyState = react.useState(false);
			var busy = busyState[0];
			var setBusy = busyState[1];
			var errorState = react.useState(null);
			var error = errorState[0];
			var setError = errorState[1];
			var aliveRef = react.useRef(true);
			react.useEffect(function () {
				aliveRef.current = true;
				return function () { aliveRef.current = false; };
			}, []);

			var watchTimerRef = react.useRef(null);
			var watchEnabledRef = react.useRef(null);
			var latestValueRef = react.useRef(null);
			var staleState = react.useState(null);
			var stale = staleState[0];
			var setStale = staleState[1];
			latestValueRef.current = value;

			function clearWatchTimer() {
				if (watchTimerRef.current !== null) {
					clearTimeout(watchTimerRef.current);
					watchTimerRef.current = null;
				}
			}

			react.useEffect(function () {
				if (watchTimerRef.current === null) return;
				var pre = watchEnabledRef.current;
				var now = latestValueRef.current;
				var nowEnabled = now && now.resolved && typeof now.resolved.enabled === "boolean"
					? now.resolved.enabled : null;
				if (nowEnabled !== pre) {
					clearWatchTimer();
					setStale(null);
				}
			}, [value]);

			react.useEffect(function () {
				return function () { clearWatchTimer(); };
			}, []);

			if (typeof t !== "function" || typeof execute !== "function") return null;

			if (value === undefined || value === null || value.resolved === undefined ||
				value.resolved === null || typeof value.resolved.enabled !== "boolean") {
				return react.createElement("button", {
					className: "dduo-tc wait",
					type: "button",
					disabled: true,
					title: t("chip.pending"),
					"aria-label": t("chip.pending")
				}, t("chip.pending"));
			}

			var enabled = value.resolved.enabled === true;
			var tone = enabled ? "on" : "off";
			var labelKey = enabled ? "chip.on" : "chip.off";
			var ariaKey = enabled ? "chip.on.aria" : "chip.off.aria";
			var titleKey = enabled ? "chip.on.title" : "chip.off.title";
			var canToggle = sessionId !== undefined && sessionId !== null && !busy;

			function toggle() {
				if (!canToggle) return;
				setBusy(true);
				setError(null);
				setStale(null);
				clearWatchTimer();

				var preEnabled = enabled;
				Promise.resolve()
					.then(function () { return execute(sessionId, preEnabled ? "/duo off" : "/duo on"); })
					.then(function (failure) {
						if (!aliveRef.current) return;
						setBusy(false);
						if (failure === null || failure === undefined) {

							setError(null);
							watchEnabledRef.current = preEnabled;
							clearWatchTimer();
							watchTimerRef.current = setTimeout(function () {
								watchTimerRef.current = null;
								if (!aliveRef.current) return;
								var now = latestValueRef.current;
								var nowEnabled = now && now.resolved && typeof now.resolved.enabled === "boolean"
									? now.resolved.enabled : null;
								if (nowEnabled === preEnabled) {
									setStale(t("chip.stale"));
								}
							}, CHIP_WATCH_TIMEOUT_MS);
						} else {
							setError(String(failure));
						}
					}, function (reason) {
						if (!aliveRef.current) return;
						setBusy(false);
						setError(reason && reason.message ? String(reason.message) : String(reason));
					});
			}

			return react.createElement("span", { className: "dduo-tc-wrap" },
				react.createElement("button", {
					className: "dduo-tc " + tone,
					type: "button",
					disabled: !canToggle,
					"aria-label": t(ariaKey),
					title: t(titleKey),
					onClick: toggle
				}, t(labelKey)),
				error !== null
					? react.createElement("span", { className: "dduo-tc-error", role: "status", title: error }, t("chip.error"))
					: null,
				stale !== null
					? react.createElement("span", { className: "dduo-tc-stale", role: "status", title: stale }, stale)
					: null);
		}

		function readNoProjection() {
			react.useState(0);
			return undefined;
		}

		function hookKey() {
			return PROJECTION_KEY;
		}

		function apply(ctx) {
			ensureCss();

			var locale = ctx.get("locale");
			var t;
			if (locale !== undefined && typeof locale.register === "function") {

				ctx.effect(function () {
					return locale.register(LOCALE_NS, { zh: zh, en: en });
				}, "dsh-duo: dictionaries");
				t = (typeof locale.bind === "function" ? locale.bind(LOCALE_NS) : null)
					|| function (key, params) { return translate(browserDict(), key, params); };
			} else {
				t = function (key, params) { return translate(browserDict(), key, params); };
			}

			var scope = undefined;
			try {

				var configForms = ctx.configForms !== undefined ? ctx.configForms : ctx.get("configForms");
				if (configForms !== undefined && typeof configForms.get === "function") {
					scope = configForms.get(SETTINGS_NAMESPACE);
				}
			} catch (error) {
				scope = undefined;
			}

			var toolCatalogWarned = false;
			function fetchToolCatalog() {
				var attempt = null;
				if (typeof host !== "undefined" && host !== null && typeof host.call === "function") {
					attempt = Promise.resolve().then(function () { return host.call(TOOL_CATALOG_METHOD, null); });
				}
				if (attempt === null) {
					var connection = ctx.connection;
					if (connection && connection.rpc && typeof connection.rpc.call === "function") {
						attempt = Promise.resolve()
							.then(function () {
								return connection.rpc.call("/api", TOOL_CATALOG_ENDPOINT, { args: {} });
							})
							.then(function (result) {

								if (!result || result.ok !== true) {
									if (!toolCatalogWarned) {
										toolCatalogWarned = true;
										var failure = result && result.error ? result.error : null;
										console.warn("[dsh-duo] " + TOOL_CATALOG_ENDPOINT + " unavailable" +
											(failure && failure.code ? " (" + String(failure.code) + ")" : "") +
											"; falling back to the built-in tool list");
									}
									return null;
								}
								return result.value;
							});
					}
				}
				if (attempt === null) return Promise.resolve(null);
				return withTimeout(attempt, TOOL_CATALOG_TIMEOUT_MS).then(function (result) {
					if (!result || typeof result !== "object" || !Array.isArray(result.names)) return null;
					var names = [];
					for (var i = 0; i < result.names.length; i++) {
						if (typeof result.names[i] === "string" && result.names[i] !== "") names.push(result.names[i]);
					}
					return names.length > 0 ? names : null;
				}, function () { return null; });
			}

			ctx.effect(function () {
				return ctx.slots.inject("settings.section", function () {
					return ctx.slots.register(
						{ name: "settings.section", id: NAME, order: 50, label: function () { return t("nav"); } },
						function (props) {
							return react.createElement(DuoSettingsPage, {
								scope: scope,
								t: t,
								useWorkspaces: props ? props.useWorkspaces : undefined,
								fetchCatalog: fetchToolCatalog
							});
						}
					);
				});
			}, "dsh-duo: settings.section");

			function executeDuoLine(targetSessionId, line) {
				var commands = ctx.remote && ctx.remote.commands;
				if (!commands || typeof commands.execute !== "function") {
					return Promise.resolve("remote.commands.execute unavailable");
				}
				return Promise.resolve()
					.then(function () { return commands.execute(targetSessionId, line, []); })
					.then(function (result) {
						if (!result) return line + ": empty result";
						if (result.ok) return null;
						var failure = result.error;
						if (failure && failure.message) {
							return String(failure.message) + (failure.code ? " (" + String(failure.code) + ")" : "");
						}
						return line + ": failed";
					});
			}

			ctx.effect(function () {
				return ctx.slots.inject(CHIP_SLOT, function () {
					return ctx.slots.register(
						{ name: CHIP_SLOT, id: CHIP_ID, order: CHIP_ORDER, label: function () { return t("nav"); } },
						function (props) {
							return react.createElement(DuoChip, {
								sessionId: props ? props.sessionId : undefined,
								useProjection: props ? props.useProjection : undefined,
								t: t,
								execute: executeDuoLine
							});
						}
					);
				});
			}, "dsh-duo: duo chip slot");
		}

		exports.name = NAME;
		exports.inject = inject;
		exports.apply = apply;
		return module.exports;
	}
});
