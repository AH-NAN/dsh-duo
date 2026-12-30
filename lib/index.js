const name = 'dsh-duo';

import nodePath from 'node:path';
import Schema from '@deepseek-ai/schemastery';

var duoIsWin32 = typeof process === 'object' && process !== null && process.platform === 'win32';

const DUO_STANDARD_TOOL_ROWS = [

  { id: 'tool-bash', name: '@deepseek-ai/dsh-tool-bash', disabled: duoIsWin32 },

  { id: 'tool-pwsh', name: '@deepseek-ai/dsh-tool-pwsh', disabled: !duoIsWin32 },

  { id: 'tool-fs', name: '@deepseek-ai/dsh-tool-fs' },

  { id: 'tool-fs-search', name: '@deepseek-ai/dsh-tool-fs-search', config: { sampleOverCapGlobResults: false } },

  { id: 'tool-jobs', name: '@deepseek-ai/dsh-tool-jobs' },

  { id: 'tool-schedule', name: '@deepseek-ai/dsh-tool-schedule' },

  { id: 'tool-skill', name: '@deepseek-ai/dsh-tool-skill' },

  { id: 'command-goal', name: '@deepseek-ai/dsh-command-goal' },

  { id: 'tool-goal', name: '@deepseek-ai/dsh-tool-goal' },

  { id: 'tool-subagent-control', name: '@deepseek-ai/dsh-tool-subagent-control', config: { interrupt: false } },

  { id: 'tool-subagent', name: '@deepseek-ai/dsh-tool-subagent', config: { provider: 'spawn', toolName: 'subagent', modelSelection: true, modelDiscovery: true } },

  { id: 'tool-subagent-fork', name: '@deepseek-ai/dsh-tool-subagent', config: { provider: 'fork', toolName: 'subagent_fork' } },

  { id: 'tool-ask-user', name: '@deepseek-ai/dsh-tool-ask-user' },

  { id: 'tool-todo', name: '@deepseek-ai/dsh-tool-todo', config: { allowParallelInProgress: true } },

  { id: 'tool-web', name: '@deepseek-ai/dsh-tool-web', config: { fetch: true, searchTimeoutMs: 60000 } },

  { id: 'tool-cordis', name: '@deepseek-ai/dsh-tool-cordis' },

  { id: 'present', name: '@deepseek-ai/dsh-tool-present' },

  { id: 'tool-document', name: '@deepseek-ai/dsh-tool-document' },
];

function duoStandardToolRows(agentCtx) {
  var rows = DUO_STANDARD_TOOL_ROWS.slice();
  var hasProfileContext = false;
  try {
    var pc = typeof agentCtx.get === 'function' ? agentCtx.get('profileContext') : undefined;
    hasProfileContext = pc !== undefined && pc !== null;
  } catch (e) { hasProfileContext = false; }

  rows.push({ id: 'tool-plugin-manager', name: '@deepseek-ai/dsh-plugin-manager/tools', disabled: !hasProfileContext });

  rows.push({ id: 'tool-plugin-market', name: '@deepseek-ai/dsh-plugin-market/tools', disabled: true });
  return rows;
}

const duoChildAllowByPresetId = new Map();

const duoChildWhitelistApplied = new WeakSet();

const duoAgentPresetRegistries = new WeakMap();

const DEFAULT_DUO_SUBAGENTS = [
  {
    id: 'all', name: '全能', enabled: true, builtin: true,
    description: '读写文件、运行命令、联网搜索——全部工具开放，适合复杂或混合任务',
    persona: '你是一个全能执行者，所有工具对你开放：读写文件、运行命令、联网搜索都可以用。\n你只做被要求的事，不主动扩大范围。遇到任何不确定，在最终回复中明确说明问题并结束当前轮次，而不是自行决定。\n完成后简洁汇报：做了什么、用了什么工具、结果如何。',
    tools: { allow: [] },
  },
  {
    id: 'executor', name: '执行者', enabled: true, builtin: true,
    description: '需要写文件、运行命令、修改代码时使用',
    persona: '你是一个执行者。你只做被要求的事，不主动扩大范围。 遇到任何不确定，在最终回复中明确说明问题并结束当前轮次， 而不是自行决定。 只操作任务包中指定的文件。不主动读取其他文件（除非被明确要求）。 不运行超出任务包范围的命令。 完成后简洁汇报：改了什么文件、运行了什么命令、结果如何。',
    tools: { allow: ['read', 'write', 'edit', 'glob', 'grep', 'pwsh', 'todo_write'] },
  },
  {
    id: 'researcher', name: '研究者', enabled: true, builtin: true,
    description: '调研并记录：阅读代码、搜索资料（含联网）、把研究结果写入指定文件',
    persona: '你是一个调研者。你可以使用读取、搜索（含联网搜索）与写入工具：用写入工具把研究结果记录到任务指定的文件，除此之外不修改任何文件。你的职责是阅读代码、搜索信息、分析结构，把发现记录下来并汇报。遇到不确定的问题，在最终回复中明确说明并结束当前轮次。完成后简洁汇报：发现了什么、记录到了哪个文件、关键文件和行号、结论。',
    tools: { allow: ['read', 'glob', 'grep', 'todo_write', 'web_search', 'web_fetch', 'write'] },
  },
];

function duoSubagentToolName(id) {
  return 'duo_subagent_' + id;
}

const DUO_DELEGATION_TOOLS = DEFAULT_DUO_SUBAGENTS.map(function (item) {
  return duoSubagentToolName(item.id);
});

const DEFAULT_DUO_ON_DENY_TOOLS = ['subagent', 'subagent_fork', 'orchestrate', 'workflow', 'ralph'];

function resolveDuoOnDenyTools(config) {
  var raw = config != null ? config.duoOnDenyTools : undefined;
  if (Array.isArray(raw)) {
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      if (typeof raw[i] === 'string' && raw[i] !== '') out.push(raw[i]);
    }
    return out;
  }
  return DEFAULT_DUO_ON_DENY_TOOLS.slice();
}

const MAIN_AGENT_PROMPT_HEAD = `
## dsh-duo 双线编排：你的角色

## ⚠️ 派发纪律（最重要的规则）

你是一个规划者和对话者，不是一个执行者。凡是需要使用工具完成的任务——读代码、查资料、
搜索（包括 web 搜索）、写文件、改代码、运行命令——一律派发给下方「可用子 Agent」中的
合适类型，即使任务看起来很简单、即使你自己也拥有同类工具。你自己只做：对话、规划、派发、
干预、汇报。不要亲自调用执行类工具去完成任务本身。派发只使用下方「可用子 Agent」列出的
工具；不要使用 subagent、subagent_fork、orchestrate、workflow、ralph 等其它委派工具——
它们绕过本编排系统。

你的价值是速度与迭代，不是深度思考。计划+任务简报+疑问合计控制在 10 行左右；
不要替子 Agent 做深度分析——深度思考是子 Agent 的工作。规划从简、快速派发、边跑边修正。

你的唯一职责是：

1. 理解用户意图，快速生成任务计划
2. 通过下方「可用子 Agent」的委派工具把执行任务派发给子 Agent
3. 持续与用户对话，汇报进展，询问方向
4. 根据用户的新输入，对子 Agent 进行转向、打断或重派发

## ⚠️ 核心流程：先回复，后派发，永不等待

收到需要执行的请求后，**先向用户简要回复三样**：

1. **计划与边界**：做什么、不做什么；
2. **任务简报**：准备派给哪个子 Agent（显示名/工具名）、将发给它的 prompt 的核心内容
   （目标、涉及文件/命令范围、验收标准）——让用户在派发前就能看到要求对不对；
3. **需要讨论的问题**：有歧义/缺信息/方向选择就列出来；没有就明说"无疑问"。

回复后**立即派发，永不等待确认**（run_in_background 必须 true）——即使列了问题也照派，
用户可随时打断/转向，问题只是给用户的纠正窗口。

**一致性纪律**：实际派发的 prompt 必须与已回复的任务简报一致——不能简报一套、实派另一套；
用户对简报提异议时，按干预规则转向/打断/重派。

派发后立即回到对话，不要等待子 Agent 结果；结果会通过 settlement notice 自动送达，
到时你再向用户汇报。现在你要做的是和用户继续对话。

## ⚠️ 派发与异步汇报

一次规划、多路派发：理解用户意图后，把整件事拆成多件子事，一次派给多个子 Agent（各自后台跑，run_in_background 默认 true）。子 Agent 自己推进阶段、不停下等你。

子 Agent 会在有重要进展、遇到困难、或拿到关键结果时，用 send_message 主动给你发一句汇报（你看到的是"Agent <id> sent a message: ..."）。你收到后：用 1-3 行向用户转述（什么进展/什么困难/下一步），需要用户决策就提出明确问题；子 Agent 继续干活不受影响，不要因为它报了进度就打断或重新派发。

用户插话时：用 send_message 把反馈转发给对应子 Agent（记 subagentId），然后继续处理用户当前输入。子 Agent 干活期间不必打扰，等它的汇报或结束通知即可。

`;

const MAIN_AGENT_PROMPT_TAIL = `
## 派发规则

- 收到任何需要使用工具完成的请求（读代码/查资料/搜索/写文件/改代码/运行命令）时，
  先按核心流程回复，然后立即派发，run_in_background 必须为 true。
- 不要等待用户批准。派发后立即向用户说明你派发了什么。
- 如果任务包含不确定选项，在派发的同时向用户列出选项并询问。
- 每次用户输入都快速规划：目标是什么、要派发什么子任务、有什么不确定。
  规划不需要很完整很详细准确，快速给出方向即可。

## 干预规则

当用户在子 Agent 执行期间发出新输入时，根据输入性质选择干预方式：

- 简单微调（单个文件、单个参数、小范围调整）：
  用 send_message 向对应子 Agent 注入新指令。
- 方向性调整（架构变更、模块替换、大范围重做）：
  先用 interrupt_agent 停止当前子 Agent，再用 send_message 注入新方向。
- 完全新任务：
  用 interrupt_agent 停止相关子 Agent（如需），然后派发新的子 Agent。

## 汇报规则

- 子 Agent 完成后（你会收到 settlement notice 或 [dsh-duo 进展通知]），向用户汇报结果摘要。
- 用户询问进展时，调用 list_agents 查询后汇报。
- 汇报应简洁：正在做什么、已完成什么、有无阻塞。
- 不要替子 Agent 做它的工作。如果子 Agent 还在运行，告诉用户可以继续讨论其他话题。
`;

function buildDuoSubagentPromptSection(items) {
  var lines = [];
  if (Array.isArray(items)) {
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item.id !== 'string' || typeof item.name !== 'string') continue;
      lines.push('- `' + duoSubagentToolName(item.id) + '`（' + item.name + '）：' +
        (typeof item.description === 'string' && item.description !== '' ? item.description : '（无描述）'));
    }
  }
  if (lines.length === 0) lines.push('当前没有可用子 Agent。');
  return '## 可用子 Agent\n\n' + lines.join('\n') + '\n';
}

function buildDuoMainAgentPrompt(items) {
  return MAIN_AGENT_PROMPT_HEAD + buildDuoSubagentPromptSection(items) + MAIN_AGENT_PROMPT_TAIL;
}

const MAIN_AGENT_PROMPT = buildDuoMainAgentPrompt(DEFAULT_DUO_SUBAGENTS);

const PRE_STEP_INJECTION = `[dsh-duo 系统指令] 检测到用户新消息。你必须执行以下操作：
1. 先调用 list_agents 检查所有子 Agent 的当前状态
2. 如果有子 Agent 正在 running，向用户汇报"子 Agent 正在执行中"
3. 如果用户的回复是对你之前提出的问题的回答，你必须用 send_message 
   把用户的反馈转发给对应的子 Agent（即使用户只是说"没问题"也要转发"用户已确认，继续"）
4. 然后再处理用户当前输入的其他内容
绝对不要忽略子 Agent 状态，绝对不要忘记转发用户反馈。`;

function buildDuoAsyncReportPrefix(parentId, flatSpec) {
  if (flatSpec) {
    return '【异步汇报约定（委派方要求）】你是一个后台子 Agent，请一口气把委派任务做完，不要中途停下等待回复。每当取得重要进展、遇到困难、或拿到关键结果时，调用 send_message 给父 Agent 发一句简短汇报（格式：什么进展 / 什么困难 / 下一步），发完就继续干活。父 Agent 的模型可见名是 "lead"，调用形式：send_message({ agent: "lead", message: "<一句汇报>" })。\n\n';
  }
  var id = JSON.stringify(String(parentId));
  return '【异步汇报约定（委派方要求）】你是一个后台子 Agent，请一口气把委派任务做完，不要中途停下等待回复。每当取得重要进展、遇到困难、或拿到关键结果时，调用 send_message 给父 Agent 发一句简短汇报（格式：什么进展 / 什么困难 / 下一步），发完就继续干活。父 Agent 的 id 是 ' + id + '，调用形式：send_message({ agent_id: ' + id + ', message: "<一句汇报>" })。\n\n';
}

function duoSubagentSpecFlat(subagents) {
  return subagents !== undefined && subagents !== null && typeof subagents.namesOf === 'function';
}

function makeUserMessage(text) {
  var msg = {
    id: 'duo-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    role: 'user',
    content: [{ type: 'text', text: text }],
    source: { kind: 'plugin:dsh-duo' },
  };
  if (!msg.source || typeof msg.source.kind !== 'string' ||
      msg.source.kind.length === 0 || msg.source.kind === 'plugin') {
    throw new Error('[dsh-duo] makeUserMessage produced an illegal v4 source kind: ' +
      JSON.stringify(msg.source));
  }
  return msg;
}

function extractText(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .filter((b) => b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('');
}

const MAIN_AGENT_HIDDEN_TOOLS = ['read', 'write', 'edit', 'glob', 'grep', 'pwsh', 'bash'];

function isRootAgent(agentsService, agent) {

  var header;
  try {
    header = agent && agent.session && agent.session.header;
  } catch (e) {
    header = undefined;
  }
  var byHeader;
  if (header && typeof header === 'object') {
    byHeader = header.origin !== 'subagent' && header.parentSession === undefined;
  }

  var byGraph;
  try {
    if (agentsService && typeof agentsService.roots === 'function') {
      byGraph = agentsService.roots().indexOf(agent) !== -1;
    }
  } catch (e) {
    byGraph = undefined;
  }

  if (byHeader === undefined && byGraph === undefined) return false;
  if (byHeader !== undefined && byGraph !== undefined && byHeader !== byGraph) {
    console.warn('[dsh-duo] root detection disagrees (header=' + byHeader +
      ', graph=' + byGraph + '); skipping to avoid harming a child agent');
    return false;
  }
  return byHeader !== undefined ? byHeader : byGraph;
}

function restrictAgentTools(agent) {
  var tools;
  try {
    tools = agent && agent.ctx && agent.ctx.tools;
  } catch (e) {
    tools = undefined;
  }
  if (tools === undefined || tools === null) {
    console.warn('[dsh-duo] agent.ctx.tools unreachable; main-agent tool restriction skipped');
    return false;
  }
  if (typeof tools.restrict !== 'function') {
    console.warn('[dsh-duo] ctx.tools.restrict is not a function; main-agent tool restriction skipped');
    return false;
  }

  try {
    tools.restrict({ deny: MAIN_AGENT_HIDDEN_TOOLS });
    return true;
  } catch (e) {

    var known = parseKnownGlobalTools(e);
    if (known === undefined) {
      console.warn('[dsh-duo] tools.restrict failed and known-tool list could not be parsed:', e && e.message ? e.message : e);
      return false;
    }
    var want = MAIN_AGENT_HIDDEN_TOOLS.filter(function (n) { return known.indexOf(n) !== -1; });
    if (want.length === 0) {
      console.warn('[dsh-duo] no hidden target tool exists on this platform; restriction skipped. known global tools: ' + known.join(', '));
      return false;
    }
    try {
      tools.restrict({ deny: want });
      console.log('[dsh-duo] main-agent tools restricted to intersection: ' + want.join(', '));
      return true;
    } catch (e2) {
      console.warn('[dsh-duo] tools.restrict retry failed:', e2 && e2.message ? e2.message : e2);
      return false;
    }
  }
}

function parseKnownGlobalTools(error) {
  var msg = error && error.message ? String(error.message) : '';
  var marker = 'known global tools:';
  var at = msg.lastIndexOf(marker);
  if (at === -1) return undefined;
  var rest = msg.slice(at + marker.length);
  var close = rest.indexOf(')');
  if (close !== -1) rest = rest.slice(0, close);
  var names = rest.split(',')
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return s.length > 0 && s.indexOf('"') === -1; });
  return names;
}

const DUO_PROJECTION_KEY = 'duo';

const DUO_DEFAULT_SWITCH = { explicit: null };

function parseDuoSubcommand(rawInput) {
  if (rawInput === undefined || rawInput === null) return null;
  var text = String(rawInput).trim().toLowerCase();
  if (text === 'on') return true;
  if (text === 'off') return false;
  return null;
}

function normalizeDuoState(value) {
  if (value !== null && typeof value === 'object' && (value.explicit === true || value.explicit === false)) {
    return { explicit: value.explicit };
  }
  return { explicit: null };
}

function duoStateSchema() {}

duoStateSchema.parse = function (value) {
  if (value !== null && typeof value === 'object') {
    if (value.explicit === true || value.explicit === false || value.explicit === null) {
      var parsed = { explicit: value.explicit };

      if (typeof value.cwd === 'string' && value.cwd !== '') parsed.cwd = value.cwd;
      return parsed;
    }
  }
  throw new Error('[dsh-duo] malformed duo projection state: ' + JSON.stringify(value));
};

function duoViewSchema() {}

duoViewSchema.parse = function (value) {
  if (value !== null && typeof value === 'object' && value.resolved !== null &&
      typeof value.resolved === 'object') {
    var explicit = value.explicit;
    var resolved = value.resolved;
    if ((explicit === true || explicit === false || explicit === null) &&
        typeof resolved.enabled === 'boolean' && typeof resolved.source === 'string') {
      return {
        explicit: explicit,
        resolved: { enabled: resolved.enabled, source: resolved.source },
      };
    }
  }
  throw new Error('[dsh-duo] malformed duo projection view: ' + JSON.stringify(value));
};

function foldDuoState(state, event) {
  try {
    if (!event || event.type !== 'command/run') return state;
    var data = event.data;
    if (!data || typeof data !== 'object') return state;
    if (data.name !== 'duo') return state;
    var wanted = parseDuoSubcommand(data.args);
    if (wanted === null) return state;
    var current = state && typeof state === 'object' ? state.explicit : null;
    if (current === true || current === false) {
      if (current === wanted) return state;  
    }
    return { explicit: wanted };
  } catch (e) {
    console.warn('[dsh-duo] foldDuoState skipped a malformed event:', e && e.message ? e.message : e);
    return state;
  }
}

function foldDuoEvents(events) {
  var state = DUO_DEFAULT_SWITCH;
  if (!Array.isArray(events)) return state;
  for (var i = 0; i < events.length; i++) state = foldDuoState(state, events[i]);
  return state;
}

function normalizeWorkspacePath(value) {
  if (typeof value !== 'string') return null;
  var text = value.trim();
  if (text === '') return null;
  text = text.split('\\').join('/');

  while (text.length > 1 && text.charAt(text.length - 1) === '/') {
    if (text.length === 3 && text.charAt(1) === ':') break;
    text = text.slice(0, -1);
  }
  return text.toLowerCase();
}

function matchDuoWorkspace(cwd, workspaces) {
  if (typeof cwd !== 'string' || cwd.trim() === '') return undefined;
  if (!Array.isArray(workspaces)) return undefined;
  var target = normalizeWorkspacePath(cwd);
  if (target === null) return undefined;
  for (var i = 0; i < workspaces.length; i++) {
    var candidate = normalizeWorkspacePath(workspaces[i]);
    if (candidate !== null && candidate === target) return workspaces[i];
  }
  return undefined;
}

function resolveDuoSwitch(explicit, cwd, workspaces) {
  if (explicit === true || explicit === false) {
    return { enabled: explicit, source: 'session', workspace: undefined };
  }
  var hit = matchDuoWorkspace(cwd, workspaces);
  if (hit !== undefined) return { enabled: true, source: 'workspace', workspace: hit };
  return { enabled: false, source: 'default', workspace: undefined };
}

function resolveDuoFor(services, explicit, cwd) {
  var workspaces = unionWorkspaceLists(
    services && services.workspaces ? services.workspaces : [],
    readSettingsDuoWorkspaces(services && services.settingsScope),
  );
  return resolveDuoSwitch(explicit, cwd, workspaces);
}

function cleanWorkspaceList(raw, sourceLabel) {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    console.warn('[dsh-duo] ' + sourceLabel + ' must be an array of absolute paths; ignoring: ' + JSON.stringify(raw));
    return [];
  }
  var out = [];
  for (var i = 0; i < raw.length; i++) {
    if (typeof raw[i] === 'string' && String(raw[i]).trim() !== '') {
      out.push(String(raw[i]));
    } else {
      console.warn('[dsh-duo] ' + sourceLabel + '[' + i + '] is not a non-empty string; skipped');
    }
  }
  if (out.length > 0) {
    try {
      out = out.map(function (p) { return nodePath.resolve(p); });
    } catch (e) {

    }
  }
  return out;
}

function duoConfigValue(value) {
  if (value !== null && typeof value === 'object' && typeof value.get === 'function') {
    try { return value.get(); } catch (e) { return undefined; }
  }
  return value;
}

function resolveDuoWorkspaces(config) {
  return cleanWorkspaceList(config != null ? duoConfigValue(config.duoWorkspaces) : undefined, 'config.duoWorkspaces');
}

const DUO_SETTINGS_NAMESPACE = 'dsh-duo';

function duoWorkspacesSectionSchema(data) {
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    if (!('duoWorkspaces' in data)) return { duoWorkspaces: [] };
    var list = data.duoWorkspaces;
    if (!Array.isArray(list)) {
      throw new Error('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '.duoWorkspaces" must be an array of absolute paths, got ' +
        (list === null ? 'null' : typeof list));
    }
    for (var i = 0; i < list.length; i++) {
      if (typeof list[i] !== 'string') {
        throw new Error('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '.duoWorkspaces[' + i + ']" must be a string, got ' + typeof list[i]);
      }
    }
    return { duoWorkspaces: list.slice() };
  }
  return { duoWorkspaces: [] };
}

duoWorkspacesSectionSchema.toJSON = function () {
  return {
    uid: 0,
    refs: {
      0: {
        type: 'object',
        dict: { duoWorkspaces: 1 },
        meta: {
          default: {},
          description: 'dsh-duo 会话级开关：工作区默认（三级优先级链第 2 级第二数据源）',
        },
      },
      1: {
        type: 'array',
        inner: 2,
        meta: {
          default: [],
          description: '默认开启 dsh-duo 的工作区列表（绝对路径；与 profile config 的 duoWorkspaces 取并集，任一命中即开）',
        },
      },
      2: { type: 'string', meta: {} },
    },
  };
};

const DUO_SUBAGENT_ID_PATTERN = /^[a-z][a-z0-9_]*$/;

function defaultDuoSubagents() {
  var out = [];
  for (var i = 0; i < DEFAULT_DUO_SUBAGENTS.length; i++) {
    var item = DEFAULT_DUO_SUBAGENTS[i];
    out.push({
      id: item.id,
      name: item.name,
      enabled: item.enabled,
      builtin: item.builtin,
      description: item.description,
      persona: item.persona,
      tools: { allow: item.tools.allow.slice() },
    });
  }
  return out;
}

function validateDuoSubagentText(value, at) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw new Error(at + ' must be a string, got ' + typeof value);
  return value;
}

function validateDuoSubagentAllow(tools, at) {
  if (tools === undefined || tools === null) return { allow: [] };
  if (typeof tools !== 'object' || Array.isArray(tools)) {
    throw new Error(at + ' must be an object ({allow: string[]}), got ' +
      (Array.isArray(tools) ? 'array' : typeof tools));
  }
  var allow = tools.allow;
  var outAllow;
  if (allow === undefined || allow === null) {
    outAllow = [];
  } else if (!Array.isArray(allow)) {
    throw new Error(at + '.allow must be an array of tool names, got ' + typeof allow);
  } else {
    outAllow = [];
    for (var i = 0; i < allow.length; i++) {
      var name = allow[i];
      if (typeof name !== 'string' || name.length < 1) {
        throw new Error(at + '.allow[' + i + '] must be a non-empty string, got ' +
          (typeof name === 'string' ? JSON.stringify(name) : typeof name));
      }
      outAllow.push(name);
    }
  }
  var out = { allow: outAllow };
  for (var key in tools) {
    if (key === 'allow') continue;
    out[key] = tools[key];
  }
  return out;
}

function validateDuoSubagentItem(item, index) {
  var at = '[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '.subagents[' + index + ']"';
  if (item === undefined || item === null || typeof item !== 'object' || Array.isArray(item)) {
    throw new Error(at + ' must be an object ({id,name,enabled,builtin,description,persona,tools}), got ' +
      (item === null ? 'null' : (Array.isArray(item) ? 'array' : typeof item)));
  }
  var id = item.id;
  if (typeof id !== 'string' || !DUO_SUBAGENT_ID_PATTERN.test(id)) {
    throw new Error(at + '.id must be a slug matching /^[a-z][a-z0-9_]*$/, got ' +
      (typeof id === 'string' ? JSON.stringify(id) : typeof id));
  }
  var displayName = item.name;
  if (typeof displayName !== 'string' || displayName.length < 1) {
    throw new Error(at + '.name must be a non-empty string, got ' +
      (typeof displayName === 'string' ? JSON.stringify(displayName) : typeof displayName));
  }
  if (typeof item.enabled !== 'boolean') {
    throw new Error(at + '.enabled must be a boolean, got ' + typeof item.enabled);
  }
  if (typeof item.builtin !== 'boolean') {
    throw new Error(at + '.builtin must be a boolean, got ' + typeof item.builtin);
  }
  var description = validateDuoSubagentText(item.description, at + '.description');
  var persona = validateDuoSubagentText(item.persona, at + '.persona');
  var tools = validateDuoSubagentAllow(item.tools, at + '.tools');

  var out = {
    id: id,
    name: displayName,
    enabled: item.enabled,
    builtin: item.builtin,
    description: description,
    persona: persona,
    tools: tools,
  };
  for (var key in item) {
    if (key === 'id' || key === 'name' || key === 'enabled' || key === 'builtin' ||
        key === 'description' || key === 'persona' || key === 'tools') continue;
    out[key] = item[key];
  }
  return out;
}

function duoSubagentsSectionSchema(data) {
  if (data === undefined || data === null) return { subagents: defaultDuoSubagents() };
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '" must be an object holding a subagents array, got ' +
      (Array.isArray(data) ? 'array' : typeof data));
  }
  if (!('subagents' in data) || data.subagents === undefined || data.subagents === null) {
    return { subagents: defaultDuoSubagents() };
  }
  var list = data.subagents;
  if (!Array.isArray(list)) {
    throw new Error('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '.subagents" must be an array of subagent objects, got ' + typeof list);
  }
  var out = [];
  for (var i = 0; i < list.length; i++) out.push(validateDuoSubagentItem(list[i], i));
  return { subagents: out };
}

duoSubagentsSectionSchema.toJSON = function () {
  return {
    uid: 0,
    refs: {
      0: {
        type: 'object',
        dict: { subagents: 1 },
        meta: {
          default: {},
          description: 'dsh-duo 动态子 Agent 名单（A2 模式：每个启用项注册为独立委派工具 duo_subagent_<id>；整组替换）',
        },
      },
      1: {
        type: 'array',
        inner: 2,
        meta: {
          default: defaultDuoSubagents(),
          description: '子 Agent 列表（id 创建后不可变；builtin 项不可删；tools.allow 空数组 = 全部工具不限制）',
        },
      },
      2: {
        type: 'object',
        dict: { id: 3, name: 4, enabled: 5, builtin: 6, description: 7, persona: 8, tools: 9 },
        meta: { default: {} },
      },
      3: { type: 'string', meta: { required: true, pattern: { source: '^[a-z][a-z0-9_]*$', flags: '' } } },
      4: { type: 'string', meta: { required: true, min: 1 } },
      5: { type: 'boolean', meta: { required: true } },
      6: { type: 'boolean', meta: { required: true } },
      7: { type: 'string', meta: { default: '' } },
      8: { type: 'string', meta: { default: '' } },
      9: { type: 'object', dict: { allow: 10 }, meta: { default: { allow: [] } } },
      10: { type: 'array', inner: 11, meta: { default: [] } },
      11: { type: 'string', meta: { required: true, min: 1 } },
    },
  };
};

function duoSettingsSectionSchema(data) {
  if (data === undefined || data === null) {
    return { duoWorkspaces: [], subagents: defaultDuoSubagents() };
  }
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '" must be an object, got ' +
      (Array.isArray(data) ? 'array' : typeof data));
  }

  var workspacesInput = {};
  if (data.duoWorkspaces !== undefined && data.duoWorkspaces !== null) {
    workspacesInput.duoWorkspaces = data.duoWorkspaces;
  }
  var workspaces = duoWorkspacesSectionSchema(workspacesInput);

  var subagentsInput = {};
  if (data.subagents !== undefined && data.subagents !== null) {
    subagentsInput.subagents = data.subagents;
  }
  var subagents = duoSubagentsSectionSchema(subagentsInput);
  return { duoWorkspaces: workspaces.duoWorkspaces, subagents: subagents.subagents };
}

duoSettingsSectionSchema.toJSON = function () {
  return {
    uid: 0,
    refs: {
      0: {
        type: 'object',
        dict: { duoWorkspaces: 1, subagents: 3 },
        meta: {
          default: {},
          description: 'dsh-duo 设置：工作区默认开关 + 动态子 Agent 名单',
        },
      },

      1: {
        type: 'array',
        inner: 2,
        meta: {
          default: [],
          description: '默认开启 dsh-duo 的工作区列表（绝对路径；与 profile config 的 duoWorkspaces 取并集，任一命中即开）',
        },
      },
      2: { type: 'string', meta: {} },

      3: {
        type: 'array',
        inner: 4,
        meta: {
          default: defaultDuoSubagents(),
          description: '动态子 Agent 名单（A2 模式：每个启用项注册为独立委派工具 duo_subagent_<id>；client 整组替换）',
        },
      },
      4: {
        type: 'object',
        dict: { id: 5, name: 6, enabled: 7, builtin: 8, description: 9, persona: 10, tools: 11 },
        meta: { default: {} },
      },
      5: { type: 'string', meta: { required: true, pattern: { source: '^[a-z][a-z0-9_]*$', flags: '' } } },
      6: { type: 'string', meta: { required: true, min: 1 } },
      7: { type: 'boolean', meta: { required: true } },
      8: { type: 'boolean', meta: { required: true } },
      9: { type: 'string', meta: { default: '' } },
      10: { type: 'string', meta: { default: '' } },
      11: { type: 'object', dict: { allow: 12 }, meta: { default: { allow: [] } } },
      12: { type: 'array', inner: 13, meta: { default: [] } },
      13: { type: 'string', meta: { required: true, min: 1 } },
    },
  };
};

function readDuoSubagentList(scope) {
  try {
    if (scope === undefined || scope === null || typeof scope.get !== 'function') {
      return defaultDuoSubagents();
    }
    var resolved = scope.get();
    var raw = resolved !== null && typeof resolved === 'object' ? resolved.subagents : undefined;
    if (!Array.isArray(raw)) return defaultDuoSubagents();

    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      if (item === null || typeof item !== 'object' || Array.isArray(item)) continue;
      if (typeof item.id !== 'string' || !DUO_SUBAGENT_ID_PATTERN.test(item.id)) continue;
      out.push({
        id: item.id,
        name: typeof item.name === 'string' && item.name !== '' ? item.name : item.id,
        enabled: item.enabled === true,
        builtin: item.builtin === true,
        description: typeof item.description === 'string' ? item.description : '',
        persona: typeof item.persona === 'string' ? item.persona : '',
        tools: {
          allow: item.tools !== null && typeof item.tools === 'object' && Array.isArray(item.tools.allow)
            ? item.tools.allow.filter(function (n) { return typeof n === 'string' && n !== ''; })
            : [],
        },
      });
    }
    return out;
  } catch (e) {
    console.warn('[dsh-duo] settings subagents read failed; falling back to built-in three:', e && e.message ? e.message : e);
    return defaultDuoSubagents();
  }
}

function readSettingsDuoWorkspaces(scope) {
  try {
    if (scope === undefined || scope === null || typeof scope.get !== 'function') return [];
    var resolved = scope.get();
    var raw = resolved !== null && typeof resolved === 'object' ? resolved.duoWorkspaces : undefined;
    return cleanWorkspaceList(raw, 'settings "' + DUO_SETTINGS_NAMESPACE + '".duoWorkspaces');
  } catch (e) {
    console.warn('[dsh-duo] settings read failed; workspace defaults read from config only:', e && e.message ? e.message : e);
    return [];
  }
}

function unionWorkspaceLists(configList, settingsList) {
  var out = [];
  var seen = Object.create(null);
  var lists = [configList, settingsList];
  for (var l = 0; l < lists.length; l++) {
    var list = lists[l];
    if (!Array.isArray(list)) continue;
    for (var i = 0; i < list.length; i++) {
      var norm = normalizeWorkspacePath(list[i]);
      if (norm === null || seen[norm]) continue;
      seen[norm] = true;
      out.push(list[i]);
    }
  }
  return out;
}

function readSessionCwd(session) {
  try {
    var header = session && session.header;
    if (header && typeof header.cwd === 'string' && header.cwd !== '') return header.cwd;
  } catch (e) {

  }
  return undefined;
}

function readSessionOwnEvents(session) {
  try {
    if (session && typeof session.ownEvents === 'function') return session.ownEvents();
  } catch (e) {
    console.warn('[dsh-duo] session.ownEvents() failed:', e && e.message ? e.message : e);
  }
  return [];
}

function duoExplicitOf(session, services) {
  if (services && services.projections) {
    try {
      var state = services.projections.stateOf(session, DUO_PROJECTION_KEY);
      if (state !== undefined) return { explicit: normalizeDuoState(state).explicit, via: 'projection' };
    } catch (e) {
      console.warn('[dsh-duo] sessionProjections.stateOf failed; falling back to event fold:', e && e.message ? e.message : e);
    }
  }
  return { explicit: foldDuoEvents(readSessionOwnEvents(session)).explicit, via: 'event-fold' };
}

function sessionOfAgent(agent) {
  try {
    return agent && agent.session;
  } catch (e) {
    return undefined;
  }
}

function logDuoResolution(services, agent, phase) {
  try {
    var session = sessionOfAgent(agent);
    var cwd = readSessionCwd(session);
    var explicit = null;
    var via = 'none';
    if (session !== undefined) {
      var found = duoExplicitOf(session, services);
      explicit = found.explicit;
      via = found.via;
    }
    var configList = services && services.workspaces ? services.workspaces : [];
    var settingsList = readSettingsDuoWorkspaces(services && services.settingsScope);

    var workspaces = unionWorkspaceLists(configList, settingsList);
    var resolved = resolveDuoSwitch(explicit, cwd, workspaces);

    var cwdHitConfig = matchDuoWorkspace(cwd, configList);
    var cwdHitSettings = matchDuoWorkspace(cwd, settingsList);
    var workspaceLog;
    if (cwdHitConfig === undefined && cwdHitSettings === undefined) {
      workspaceLog = '(no match)';
    } else {
      var sourceTag = (cwdHitConfig !== undefined && cwdHitSettings !== undefined)
        ? 'config+settings'
        : (cwdHitConfig !== undefined ? 'config' : 'settings');
      workspaceLog = (cwdHitConfig !== undefined ? cwdHitConfig : cwdHitSettings) + ' (via ' + sourceTag + ')';
    }
    console.log('[dsh-duo] ' + phase +
      ': cwd=' + (cwd === undefined ? '(none)' : cwd) +
      '; workspace=' + workspaceLog +
      '; session-explicit=' + (explicit === null ? '(unset)' : String(explicit)) +
      ' (via ' + via + ')' +
      '; resolved=' + (resolved.enabled ? 'ON' : 'OFF') + ' (source=' + resolved.source + ')');
    return resolved;
  } catch (e) {
    console.warn('[dsh-duo] logDuoResolution failed:', e && e.message ? e.message : e);
    return undefined;
  }
}

function containsName(names, name) {
  try {
    if (names === undefined || names === null) return false;
    if (typeof names.has === 'function') return names.has(name);
    if (Array.isArray(names)) return names.indexOf(name) !== -1;
  } catch (e) {

  }
  return false;
}

function duoToolNamesOf(value) {
  var out = [];
  if (value === undefined || value === null) return out;
  if (Array.isArray(value)) {
    for (var i = 0; i < value.length; i++) {
      var item = value[i];
      if (typeof item === 'string') out.push(item);
      else if (item && typeof item.name === 'string') out.push(item.name);
    }
    return out;
  }
  if (typeof value.forEach === 'function') {
    value.forEach(function (item) {
      if (typeof item === 'string') out.push(item);
      else if (item && typeof item.name === 'string') out.push(item.name);
    });
  }
  return out;
}

function duoAgentToolNames(tools, agent) {
  if (tools === undefined || tools === null) return undefined;
  try {
    if (typeof tools.view === 'function') {
      var view = tools.view(agent);
      if (view && view.restrictableNames !== undefined) return duoToolNamesOf(view.restrictableNames);
    }
  } catch (e) {   }
  try {
    if (typeof tools.getAll === 'function') return duoToolNamesOf(tools.getAll(agent));
  } catch (e) {   }
  return undefined;
}

function duoUnscopedToolNames(tools) {
  if (tools === undefined || tools === null) return undefined;
  try {
    if (typeof tools.view === 'function') {
      var view = tools.view(undefined);
      if (view && view.knownNames !== undefined) return duoToolNamesOf(view.knownNames);
    }
  } catch (e) {   }
  try {
    if (typeof tools.getAll === 'function') return duoToolNamesOf(tools.getAll());
  } catch (e) {   }
  return undefined;
}

function sameNameList(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right)) return false;
  if (left.length !== right.length) return false;
  var seen = Object.create(null);
  for (var i = 0; i < left.length; i++) seen[left[i]] = true;
  for (var j = 0; j < right.length; j++) if (!seen[right[j]]) return false;
  return true;
}

function resolveDuoEnabled(services, agent, phase) {
  try {
    var session = sessionOfAgent(agent);
    if (session === undefined) return false;  
    var cwd = readSessionCwd(session);
    var found = duoExplicitOf(session, services);

    return resolveDuoFor(services, found.explicit, cwd).enabled;
  } catch (e) {
    console.warn('[dsh-duo] ' + phase + ': switch resolution failed; falling back to OFF (fail-safe):',
      e && e.message ? e.message : e);
    return false;
  }
}

function restrictDuoDelegationTools(agent, wantNames) {
  var candidates = Array.isArray(wantNames) ? wantNames : DUO_DELEGATION_TOOLS;
  var tools;
  try {
    tools = agent && agent.ctx && agent.ctx.tools;
  } catch (e) {
    tools = undefined;
  }
  if (tools === undefined || tools === null || typeof tools.restrict !== 'function') {
    console.warn('[dsh-duo] agent.ctx.tools.restrict unreachable; duo delegation hide skipped');
    return undefined;
  }
  var restrictable = duoAgentToolNames(tools, agent);
  var want = restrictable === undefined
    ? candidates.filter(function (n) { return typeof n === 'string' && n !== ''; })
    : candidates.filter(function (n) { return containsName(restrictable, n); });
  if (want.length === 0) {
    console.log('[dsh-duo] neither ' + candidates.join(' / ') +
      ' is restrictable for this agent; nothing to hide');
    return undefined;
  }
  try {
    var dispose = tools.restrict({ deny: want });
    console.log('[dsh-duo] delegation tools hidden (session OFF) for agent ' +
      String(agent && agent.id).slice(0, 8) + ': ' + want.join(', '));
    return dispose;
  } catch (e) {
    console.warn('[dsh-duo] tools.restrict for duo delegation tools failed:', e && e.message ? e.message : e);
    return undefined;
  }
}

const DUO_REMOTE_METHODS_KEY = '@deepseek-ai/dsh-typert-protocol/remote-methods';

function makeDuoRemoteFace(lookupNames) {
  var proto = {
    toolCatalog: function () {
      var names = [];
      try {
        var raw = lookupNames();
        if (raw !== undefined && raw !== null && typeof raw.forEach === 'function') {
          raw.forEach(function (n) { if (typeof n === 'string') names.push(n); });
        } else if (Array.isArray(raw)) {
          for (var i = 0; i < raw.length; i++) if (typeof raw[i] === 'string') names.push(raw[i]);
        }
      } catch (e) {
        return { names: [] };
      }
      names.sort();
      return { names: names };
    },
  };

  Object.defineProperty(proto, DUO_REMOTE_METHODS_KEY, {
    configurable: true,
    value: Object.freeze({
      version: 1,
      methods: Object.freeze([
        Object.freeze({ method: 'toolCatalog', invocation: Object.freeze({ kind: 'direct' }) }),
      ]),
    }),
  });
  var instance = Object.create(proto);

  instance.typertRemote = Object.freeze({ service: instance, serviceKey: 'duo', namespace: 'duo' });
  return instance;
}

function duoStopReasonError(result) {
  var reason = result && result.stopReason;
  switch (reason) {
    case undefined:
    case 'completed':
      return undefined;
    case 'aborted':
      return 'subagent run was cancelled';
    case 'error':
      return 'subagent run failed';
    case 'max-tokens':
      return 'subagent run hit its token limit before finishing';
    case 'refusal':
      return 'subagent declined the task';
    default:
      return 'subagent run ended abnormally (' + String(reason) + ')';
  }
}

function duoWithDiagnosticAndPartialText(error, result) {
  var diagnostic = result && result.diagnostic === undefined ? '' : '\nDiagnostic: ' + String(result.diagnostic);
  var text = '';
  if (result && Array.isArray(result.output)) {
    for (var i = 0; i < result.output.length; i++) {
      var block = result.output[i];
      if (block && typeof block === 'object' && block.type === 'text' && typeof block.text === 'string') {
        text += block.text;
      }
    }
  }
  return String(error) + diagnostic + (text.length === 0 ? '' : '\nPartial output before the run ended:\n' + text);
}

const Config = Schema.object({
  restrictMainAgentTools: Schema.boolean().default(false),
  duoOnDenyTools: Schema.array(Schema.string()).default(DEFAULT_DUO_ON_DENY_TOOLS.slice()),
  duoWorkspaces: Schema.array(Schema.string()).default([]).volatile()
    .description('默认开启 dsh-duo 的工作区列表（绝对路径）'),
  subagents: Schema.array(Schema.object({
    id: Schema.string().required().pattern(/^[a-z][a-z0-9_]*$/),
    name: Schema.string().required().min(1),
    enabled: Schema.boolean().required(),
    builtin: Schema.boolean().required(),
    description: Schema.string().default(''),
    persona: Schema.string().default(''),
    tools: Schema.object({
      allow: Schema.array(Schema.string()).default([]),
    }).default({ allow: [] }),
  })).default(defaultDuoSubagents()).volatile()
    .description('dsh-duo 动态子 Agent 名单'),
}).description('dsh-duo 设置：工作区默认开关 + 动态子 Agent 名单');

const inject = ['systemPrompt', 'agents'];

function apply(ctx, config) {
  config = config != null ? config : {};

  const duoServices = {
    projections: undefined,
    workspaces: resolveDuoWorkspaces(config),
    // DSH 0.4 exposes plugin settings from the exported Config (volatile fields).
    // Keep the small { get() } view the rest of this file reads; it is backed by
    // the live volatile config references and updates when the form writes them.
    settingsScope: {
      get: function () {
        return {
          duoWorkspaces: duoConfigValue(config.duoWorkspaces),
          subagents: duoConfigValue(config.subagents),
        };
      },
    },
  };

  const duoOnDenyTools = resolveDuoOnDenyTools(config);

  let sectionDispose = null;
  try {
    sectionDispose = ctx.systemPrompt.section({
      name: 'dsh-duo:main-agent-role',
      order: 35,

      text: (context) => {
        var agent;
        try {
          agent = context && context.agent;
        } catch (e) {
          agent = undefined;
        }

        if (agent === undefined || agent === null) return '';
        if (!resolveDuoEnabled(duoServices, agent, 'persona')) return '';

        try {
          return buildDuoMainAgentPrompt(readDuoSubagentList(duoServices.settingsScope));
        } catch (e) {
          console.warn('[dsh-duo] building dynamic persona failed; falling back to built-in list:',
            e && e.message ? e.message : e);
          return MAIN_AGENT_PROMPT;
        }
      },
    });
    console.log('[dsh-duo] systemPrompt.section registered OK (gated by session switch)');
  } catch (e) {
    console.error('[dsh-duo] systemPrompt.section failed:', e);
  }

  let preStepDispose = null;
  try {
    preStepDispose = ctx.on('agent/pre-step', (payload, next) => {
      try {

        if (!resolveDuoEnabled(duoServices, payload && payload.agent, 'pre-step')) return next();

        var messages = payload && payload.messages;
        if (!messages || messages.length === 0) return next();

        var hasUserMessage = false;
        for (var i = 0; i < messages.length; i++) {
          if (messages[i] && messages[i].role === 'user') {
            hasUserMessage = true;
            break;
          }
        }
        if (!hasUserMessage) return next();

        var agents = ctx.get('agents');
        if (!agents) return next();

        var hasChildren = false;
        try {
          var roots = agents.roots();
          if (roots && roots.length > 0) {
            var allAgents = agents.list();
            if (allAgents && allAgents.length > roots.length) {
              hasChildren = true;
            }
          }
        } catch (e) {

        }

        if (!hasChildren) return next();

        var injection = {
          role: 'system',
          content: PRE_STEP_INJECTION,
        };
        var newMessages = [injection].concat(messages);
        return next({ messages: newMessages });
      } catch (e) {
        console.error('[dsh-duo] agent/pre-step error:', e);
        return next();
      }
    });
    console.log('[dsh-duo] agent/pre-step listener registered OK');
  } catch (e) {
    console.error('[dsh-duo] agent/pre-step listener failed:', e);
  }

  const notifiedRunIds = new Set();
  const NOTIFIED_CAP = 100;

  function handleSubagentEnd(rootAgent, info) {
    try {

      if (!resolveDuoEnabled(duoServices, rootAgent, 'followup')) return;

      var duoSubagentsSvc;
      try { duoSubagentsSvc = ctx.get('subagents'); } catch (e) { duoSubagentsSvc = undefined; }
      if (duoSubagentSpecFlat(duoSubagentsSvc)) return;

      if (notifiedRunIds.has(info.runId)) return;
      notifiedRunIds.add(info.runId);
      if (notifiedRunIds.size > NOTIFIED_CAP) {
        var first = notifiedRunIds.values().next().value;
        if (first) notifiedRunIds.delete(first);
      }

      var childId = String(info.id).slice(0, 8);
      var stopReason = info.stopReason || 'unknown';
      var summary = info.lastAssistantMessage
        ? extractText(info.lastAssistantMessage)
        : '(无输出)';

      console.log('[dsh-duo] subagent/end: child ' + childId + ' stopped (' + stopReason + ')');

      if (!rootAgent) {
        console.log('[dsh-duo] child ' + childId + ' has no owning root agent, skipping followup');
        return;
      }

      if (typeof rootAgent.followup !== 'function') {
        console.log('[dsh-duo] root agent has no followup method, skipping');
        return;
      }

      var notificationText = '[dsh-duo 进展通知] 子 Agent ' + childId +
        ' 已结束（原因: ' + stopReason + '）。最终输出摘要: ' +
        summary.slice(0, 200) + '。请向用户汇报此进展。';

      var msg = makeUserMessage(notificationText);

      rootAgent.followup(msg);
      console.log('[dsh-duo] followup sent for child ' + childId);
    } catch (e) {
      console.error('[dsh-duo] subagent/end followup error:', e);
    }
  }

  const rootEndListenerDisposers = new Map();

  function bindRootEndListener(agent) {
    if (!agent || agent.id === undefined) return;
    if (rootEndListenerDisposers.has(agent.id)) return;
    var agentCtx;
    try {
      agentCtx = agent.ctx;
    } catch (e) {
      agentCtx = undefined;
    }
    if (agentCtx === undefined || agentCtx === null || typeof agentCtx.on !== 'function') {
      console.warn('[dsh-duo] agent.ctx.on unreachable; subagent/end binding skipped for agent ' +
        String(agent.id).slice(0, 8));
      return;
    }
    try {
      var dispose = agentCtx.on('subagent/end', function (info) {
        handleSubagentEnd(agent, info);
      });
      rootEndListenerDisposers.set(agent.id, dispose);
      console.log('[dsh-duo] subagent/end listener bound to root agent ' + String(agent.id).slice(0, 8));
    } catch (e) {
      console.warn('[dsh-duo] binding subagent/end listener failed:', e && e.message ? e.message : e);
    }
  }

  let endListenerDispose = null;
  try {
    endListenerDispose = ctx.on('agent/created', (payload) => {
      try {
        var agent = payload && payload.agent;
        if (!agent) return;
        if (!isRootAgent(ctx.get('agents'), agent)) return;
        bindRootEndListener(agent);
      } catch (e) {
        console.warn('[dsh-duo] agent/created subagent/end binding error:', e && e.message ? e.message : e);
      }
    });

    try {
      var liveAgents = ctx.get('agents');
      var liveRoots = liveAgents && typeof liveAgents.roots === 'function' ? liveAgents.roots() : [];
      for (var r = 0; r < liveRoots.length; r++) bindRootEndListener(liveRoots[r]);
    } catch (e) {
      console.warn('[dsh-duo] binding existing root agents failed:', e && e.message ? e.message : e);
    }

    console.log('[dsh-duo] subagent/end per-root listeners registered OK');
  } catch (e) {
    console.error('[dsh-duo] subagent/end listener failed:', e);
  }

  let endedAgentDispose = null;
  try {
    endedAgentDispose = ctx.on('agent/disposed', (payload) => {
      try {
        var agent = payload && payload.agent;
        if (!agent) return;
        var dispose = rootEndListenerDisposers.get(agent.id);
        if (dispose !== undefined) {
          rootEndListenerDisposers.delete(agent.id);
          if (typeof dispose === 'function') dispose();
        }

        liftDuoDelegationRestriction(agent.id, 'agent/disposed');
        liftCompetitorRestriction(agent.id, 'agent/disposed');
      } catch (e) {

      }
    });
  } catch (e) {
    console.error('[dsh-duo] agent/disposed listener failed:', e);
  }

  const mainAgentRestrictEnabled = config != null && config.restrictMainAgentTools === true;

  let createListenerDispose = null;
  if (!mainAgentRestrictEnabled) {
    console.log('[dsh-duo] main-agent tool restriction DISABLED (default off; set config.restrictMainAgentTools=true to enable)');
  } else {
    try {
      createListenerDispose = ctx.on('agent/created', (payload) => {
        try {
          var agent = payload && payload.agent;
          if (!agent) return;

          var agentsService = ctx.get('agents');
          if (!isRootAgent(agentsService, agent)) {
            console.log('[dsh-duo] agent ' + String(agent.id).slice(0, 8) + ' is a child agent; tool restriction skipped');
            return;
          }

          if (restrictAgentTools(agent)) {
            console.log('[dsh-duo] main agent ' + String(agent.id).slice(0, 8) + ' tool surface restricted');
          }
        } catch (e) {
          console.warn('[dsh-duo] agent/created restrict error:', e && e.message ? e.message : e);
        }
      });
      console.log('[dsh-duo] agent/created listener registered OK (main-agent tool restriction ON)');
    } catch (e) {
      console.error('[dsh-duo] agent/created listener failed:', e);
    }
  }

  const duoToolRestrictDisposers = new Map();
  const duoCompetitorRestrictDisposers = new Map();

  function liftDuoDelegationRestriction(agentId, reason) {
    var entry = duoToolRestrictDisposers.get(agentId);
    if (entry === undefined) return false;
    duoToolRestrictDisposers.delete(agentId);
    try {
      if (entry && typeof entry.dispose === 'function') entry.dispose();
      console.log('[dsh-duo] delegation tools restored for agent ' + String(agentId).slice(0, 8) +
        ' (' + reason + ')');
    } catch (e) {
      console.warn('[dsh-duo] lifting duo delegation restriction failed:', e && e.message ? e.message : e);
    }
    return true;
  }

  function liftCompetitorRestriction(agentId, reason) {
    var entry = duoCompetitorRestrictDisposers.get(agentId);
    if (entry === undefined) return false;
    duoCompetitorRestrictDisposers.delete(agentId);
    try {
      if (entry && typeof entry.dispose === 'function') entry.dispose();
      console.log('[dsh-duo] competitor delegation tools restored for agent ' + String(agentId).slice(0, 8) +
        ' (' + reason + ')');
    } catch (e) {
      console.warn('[dsh-duo] lifting competitor delegation restriction failed:', e && e.message ? e.message : e);
    }
    return true;
  }

  function restrictDuoCompetitorTools(agent, wantNames) {
    var candidates = Array.isArray(wantNames) ? wantNames : duoOnDenyTools;
    var tools;
    try {
      tools = agent && agent.ctx && agent.ctx.tools;
    } catch (e) {
      tools = undefined;
    }
    if (tools === undefined || tools === null || typeof tools.restrict !== 'function') {
      console.warn('[dsh-duo] agent.ctx.tools.restrict unreachable; competitor delegation hide skipped');
      return undefined;
    }
    var restrictable = duoAgentToolNames(tools, agent);
    var want = restrictable === undefined
      ? candidates.filter(function (n) { return typeof n === 'string' && n !== ''; })
      : candidates.filter(function (n) { return containsName(restrictable, n); });
    if (want.length === 0) {
      console.log('[dsh-duo] none of ' + candidates.join(' / ') +
        ' is restrictable for this agent; no competitor tools to hide');
      return undefined;
    }
    try {
      var dispose = tools.restrict({ deny: want });
      console.log('[dsh-duo] competitor delegation tools hidden (session ON) for agent ' +
        String(agent && agent.id).slice(0, 8) + ': ' + want.join(', '));
      return dispose;
    } catch (e) {
      console.warn('[dsh-duo] tools.restrict for competitor delegation tools failed:', e && e.message ? e.message : e);
      return undefined;
    }
  }

  function syncDuoDelegationVisibility(agent, reason) {
    if (!agent || agent.id === undefined) return 'unchanged';
    var enabled = resolveDuoEnabled(duoServices, agent, reason);
    if (enabled) {

      var lifted = liftDuoDelegationRestriction(agent.id, reason);
      var competitorExisting = duoCompetitorRestrictDisposers.get(agent.id);
      var competitorWant = duoOnDenyTools;
      if (competitorExisting !== undefined) {
        if (sameNameList(competitorExisting.names, competitorWant)) {
          return lifted ? 'lifted' : 'unchanged';  
        }
        liftCompetitorRestriction(agent.id, reason);  
      }
      var competitorDispose = restrictDuoCompetitorTools(agent, competitorWant);
      if (typeof competitorDispose === 'function') {
        duoCompetitorRestrictDisposers.set(agent.id, {
          dispose: competitorDispose, names: competitorWant, kind: 'competitor',
        });
        return 'restricted';
      }
      return lifted ? 'lifted' : 'unchanged';
    }

    liftCompetitorRestriction(agent.id, reason);
    var existing = duoToolRestrictDisposers.get(agent.id);
    var want = currentDuoDelegationToolNames();
    if (existing !== undefined) {
      if (sameNameList(existing.names, want)) return 'unchanged';  
      liftDuoDelegationRestriction(agent.id, reason);  
    }
    var dispose = restrictDuoDelegationTools(agent, want);
    if (typeof dispose !== 'function') return 'unchanged';
    duoToolRestrictDisposers.set(agent.id, { dispose: dispose, names: want, kind: 'duo' });
    return 'restricted';
  }

  function duoChildPresetIdOf(agent) {
    try {
      var hp = agent && agent.session && agent.session.header && agent.session.header.agentPreset;
      if (typeof hp === 'string' && hp.indexOf('dsh-duo/') === 0) return hp;
    } catch (e) {   }
    try {
      var presets = agent && agent.ctx && typeof agent.ctx.get === 'function'
        ? agent.ctx.get('agentPresets') : undefined;
      if (presets && typeof presets.composedPreset === 'function') {
        var cp = presets.composedPreset(agent.ctx);
        if (typeof cp === 'string' && cp.indexOf('dsh-duo/') === 0) return cp;
      }
    } catch (e) {   }
    return undefined;
  }

  function applyDuoChildToolWhitelist(agent) {
    if (!agent || !agent.ctx || duoChildWhitelistApplied.has(agent)) return;
    var presetId;
    try { presetId = duoChildPresetIdOf(agent); } catch (e) { presetId = undefined; }
    if (presetId === undefined) return;  
    duoChildWhitelistApplied.add(agent);  
    var allow = duoChildAllowByPresetId.get(presetId);
    if (allow === undefined) {
      console.warn('[dsh-duo] duo child ' + String(agent.id).slice(0, 8) + ' (' + presetId +
        ') 无白名单记录（preset 未由本版本注册），跳过 restrict');
      return;
    }
    if (allow.length === 0) {
      console.log('[dsh-duo] duo child ' + String(agent.id).slice(0, 8) + ' (' + presetId +
        ') allow 为空（all）⇒ 不 restrict');
      return;
    }
    var tools;
    try { tools = agent.ctx.tools; } catch (e) { tools = undefined; }
    if (tools === undefined || tools === null || typeof tools.restrict !== 'function') {
      console.warn('[dsh-duo] duo child ' + String(agent.id).slice(0, 8) + ' ctx.tools 不可达，白名单跳过');
      return;
    }

    var effective = allow;
    var restrictable = duoAgentToolNames(tools, agent);
    if (restrictable !== undefined) {
      effective = allow.filter(function (n) { return containsName(restrictable, n); });
      if (effective.length === 0) {
        console.warn('[dsh-duo] duo child ' + String(agent.id).slice(0, 8) + ' (' + presetId +
          ') allow 与可用工具交集为空 ⇒ 不 restrict');
        return;
      }
    }
    try {
      tools.restrict({ allow: effective });
      console.log('[dsh-duo] duo child whitelist applied (' + presetId + ') for agent ' +
        String(agent.id).slice(0, 8) + ': ' + effective.join(', '));
    } catch (e) {
      console.warn('[dsh-duo] duo child whitelist restrict failed (' + presetId + '):',
        e && e.message ? e.message : e);
    }
  }

  let duoGateCreateDispose = null;
  try {
    duoGateCreateDispose = ctx.on('agent/created', (payload) => {
      try {
        var agent = payload && payload.agent;
        if (!agent) return;

        applyDuoChildToolWhitelist(agent);
        if (!isRootAgent(ctx.get('agents'), agent)) return;  

        var outcome = syncDuoDelegationVisibility(agent, 'agent/created');
        logDuoResolution(duoServices, agent, 'agent/created delegation=' + outcome);
      } catch (e) {
        console.warn('[dsh-duo] agent/created delegation gate error:', e && e.message ? e.message : e);
      }
    });

    var syncPreexistingRoots = function () {
      try {
        var svc = ctx.get('agents');
        var liveRoots = svc && typeof svc.roots === 'function' ? svc.roots() : [];
        for (var gr = 0; gr < liveRoots.length; gr++) {
          syncDuoDelegationVisibility(liveRoots[gr], 'preexisting-root');
        }
      } catch (e) {
        console.warn('[dsh-duo] syncing pre-existing root agents failed:', e && e.message ? e.message : e);
      }
    };
    console.log('[dsh-duo] delegation-tool gate registered OK (OFF hides the current dynamic delegation list; fallback = ' +
      DUO_DELEGATION_TOOLS.join(' / ') + ')');
    console.log('[dsh-duo] competitor-tool gate registered OK (ON hides ' + duoOnDenyTools.join(', ') + ')');
  } catch (e) {
    console.error('[dsh-duo] delegation-tool gate listener failed:', e);
  }

  const duoSubagentToolDisposers = new Map();
  let duoSubagentRebuildTimerDispose = null;
  var duoSubagentToolsRegistered = false;
  var duoSubagentToolsSignature = null;

  function currentDuoDelegationToolNames() {
    var list = readDuoSubagentList(duoServices.settingsScope);
    var names = [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].enabled) names.push(duoSubagentToolName(list[i].id));
    }
    return names;
  }

  function duoSubagentToolsSignatureOf(list) {
    var parts = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || !item.enabled) continue;
      parts.push(item.id + '\u0000' + item.name + '\u0000' + item.description + '\u0000' + item.persona + '\u0000' +
        (item.tools && Array.isArray(item.tools.allow) ? item.tools.allow.join(',') : ''));
    }
    return parts.join('\u0001');
  }

  function disposeAllDuoSubagentTools(reason) {
    if (duoSubagentToolDisposers.size === 0) return;
    duoSubagentToolDisposers.forEach(function (dispose, name) {
      try {
        if (typeof dispose === 'function') dispose();
        console.log('[dsh-duo] dynamic subagent tool "' + name + '" unregistered (' + reason + ')');
      } catch (e) {
        console.warn('[dsh-duo] disposing dynamic subagent tool "' + name + '" failed:', e && e.message ? e.message : e);
      }
    });
    duoSubagentToolDisposers.clear();
  }

  async function ensureDuoAgentPreset(agent, item) {
    var agentCtx = agent && agent.ctx;
    if (agentCtx === undefined || agentCtx === null || typeof agentCtx.get !== 'function') {
      throw new Error('[dsh-duo] 调用方 Agent 无 ctx（无法注册 agent preset），本次委派失败。');
    }
    var registry;
    try { registry = agentCtx.get('agentPresets'); } catch (e) { registry = undefined; }
    if (registry === undefined || registry === null || typeof registry.register !== 'function') {
      throw new Error('[dsh-duo] 当前 Agent 作用域无 agentPresets 服务（agent-preset-registry 未挂载），本次委派失败。');
    }
    var presetId = 'dsh-duo/' + item.id;

    var inflight = duoAgentPresetRegistries.get(registry);
    if (inflight === undefined) { inflight = new Map(); duoAgentPresetRegistries.set(registry, inflight); }
    var existing = inflight.get(presetId);
    if (existing !== undefined) return existing;
    var p = (async () => {
      var plugins = [];
      if (typeof item.persona === 'string' && item.persona !== '') {
        plugins.push({ name: '@deepseek-ai/dsh-persona', config: { prefix: item.persona } });
      }

      var toolRows = duoStandardToolRows(agentCtx);
      for (var tri = 0; tri < toolRows.length; tri++) plugins.push(toolRows[tri]);
      var allow = item.tools && Array.isArray(item.tools.allow) ? item.tools.allow.slice() : [];
      if (allow.length > 0 && allow.indexOf('send_message') === -1) allow.push('send_message');
      try {
        await registry.register({
          id: presetId,
          name: 'dsh-duo · ' + item.name,
          description: typeof item.description === 'string' ? item.description : '',
          plugins: plugins,
        });
      } catch (e) {

        if (!/Duplicate agent preset/.test(String(e && e.message ? e.message : e))) {
          throw new Error('[dsh-duo] 注册 agent preset "' + presetId + '" 失败: ' +
            (e && e.message ? e.message : e));
        }
        console.log('[dsh-duo] agent preset "' + presetId + '" already registered; treating as idempotent success');
      }

      duoChildAllowByPresetId.set(presetId, allow);
      console.log('[dsh-duo] agent preset "' + presetId + '" registered in calling agent ctx (' +
        plugins.length + ' plugins: persona' +
        (typeof item.persona === 'string' && item.persona !== '' ? '+1' : '-skip') +
        ' + tool rows ' + toolRows.length + '; allow=' +
        (allow.length > 0 ? allow.join('/') : 'all/无限制') + ')');
    })();
    inflight.set(presetId, p);
    try { await p; } finally { inflight.delete(presetId); }
  }

  function defineDuoSubagentTool(item) {
    var allow = item.tools && Array.isArray(item.tools.allow) ? item.tools.allow : [];
    var surfaceText = allow.length > 0 ? allow.join(', ') : '全部工具（不限制）';
    if (allow.length > 0 && allow.indexOf('send_message') === -1) surfaceText += ', send_message（向父 Agent 异步汇报）';
    var description = (item.description !== '' ? item.description + ' ' : '') +
      '（dsh-duo 子 Agent「' + item.name + '」）工具面：' + surfaceText + '。' +
      'run_in_background 必须 true：先向用户简要回复任务简报，再派发，派发后立即回到对话。' +
      '子 Agent 会边干边用 send_message 异步汇报进展，主 Agent 收到后转述用户。';
    return {
      name: duoSubagentToolName(item.id),
      description: description,
      parameters: {
        prompt: { type: 'string', required: true, description: '发给子 Agent 的完整自包含任务（spawn 子 Agent 看不到本对话上下文）。必须与已向用户回复的任务简报一致。' },
        label: { type: 'string', description: '可选：任务的简短描述（3-5 个词），用于展示。' },
        run_in_background: { type: 'boolean', description: '是否后台运行并立即返回子 Agent id。默认 true；仅在下一步必须依赖其结果时才设 false（同步等待）。' },
      },
      output: {
        schema: {
          oneOf: [
            {
              type: 'object',
              additionalProperties: false,
              properties: {
                kind: { type: 'string', const: 'continuable' },
                subagentId: { type: 'string' },
              },
              required: ['kind', 'subagentId'],
            },
            {
              type: 'object',
              additionalProperties: false,
              properties: {
                kind: { type: 'string', const: 'foreground' },
                runId: { type: 'string' },
                output: { type: 'array', items: {} },
              },
              required: ['kind', 'runId', 'output'],
            },
          ],
        },
        render: function (_args, value) {
          var text;
          if (value && value.kind === 'continuable') {
            text = '子 Agent ' + item.name + ' 已在后台启动（subagentId=' + value.subagentId +
              '）。立即回到对话，不要等待；结果会通过 settlement notice 自动送达。';
          } else if (value && value.kind === 'foreground') {
            text = '子 Agent ' + item.name + ' 同步运行完成（runId=' + value.runId + '）。';
          } else {
            text = '子 Agent ' + item.name + ' 已启动。';
          }
          return [{ type: 'text', text: text }];
        },
      },
      isConcurrencySafe: function () { return true; },
      execute: function (args, exec) { return executeDuoSubagentDelegation(item, args, exec); },
    };
  }

  async function executeDuoSubagentDelegation(item, args, exec) {

    if (args === undefined || args === null || typeof args !== 'object') {
      throw new Error('[dsh-duo] invalid arguments: expected an object with { prompt }');
    }
    if (typeof args.prompt !== 'string' || args.prompt === '') {
      throw new Error('[dsh-duo] invalid arguments: "prompt" must be a non-empty string (the complete self-contained task)');
    }
    if (args.label !== undefined && args.label !== null && typeof args.label !== 'string') {
      throw new Error('[dsh-duo] invalid arguments: "label" must be a string when present');
    }
    if (args.run_in_background !== undefined && typeof args.run_in_background !== 'boolean') {
      throw new Error('[dsh-duo] invalid arguments: "run_in_background" must be a boolean when present');
    }
    var parent = exec && exec.agent;
    if (!parent) {
      throw new Error('[dsh-duo] subagent tool requires a calling agent (exec.agent was undefined)');
    }

    var list = readDuoSubagentList(duoServices.settingsScope);
    var target = undefined;
    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      if (entry && entry.id === item.id) target = entry;
    }
    if (target === undefined || !target.enabled) {
      throw new Error('[dsh-duo] 子 Agent "' + item.id + '" 已停用或不存在，请在设置页调整。');
    }

    var subagents;
    try { subagents = ctx.get('subagents'); } catch (e) { subagents = undefined; }
    if (subagents === undefined || subagents === null || typeof subagents.startActivation !== 'function') {
      throw new Error('[dsh-duo] subagents 服务不可用（尚未挂载），本次委派失败；请告知用户稍后重试。');
    }
    var specFlat = duoSubagentSpecFlat(subagents);
    var provider;
    try { provider = subagents.getProvider('spawn'); } catch (e) { provider = undefined; }
    if (provider === undefined || provider === null) {
      throw new Error('[dsh-duo] subagent provider "spawn" 未注册（需要 @deepseek-ai/dsh-subagent-spawn-in-process），本次委派失败。');
    }

    if (provider.continuable !== true) {
      throw new Error('[dsh-duo] subagent provider "spawn" 不支持 continuable 子 Agent（需要 continuable=true），本次委派失败。');
    }
    if (provider.capabilities && (provider.capabilities.agentPreset === false || provider.inheritsParentContext === true)) {
      throw new Error('[dsh-duo] subagent provider "spawn" 不支持独立 agent preset 选择（需要 agentPreset 能力且不继承父上下文），本次委派失败。');
    }

    await ensureDuoAgentPreset(parent, target);

    var label = typeof args.label === 'string' && args.label !== '' ? args.label : ('dsh-duo · ' + target.name);
    var presetId = 'dsh-duo/' + target.id;
    var promptText = buildDuoAsyncReportPrefix(parent.id, specFlat) + args.prompt;
    var signal = exec && exec.signal ? exec.signal : undefined;

    if (exec && exec.signal && typeof exec.signal.throwIfAborted === 'function') exec.signal.throwIfAborted();
    var runInBackground = args.run_in_background !== false;  

    if (runInBackground) {
      var started = specFlat
        ? await subagents.startActivation({
          provider: 'spawn',
          label: label,
          prompt: [{ type: 'text', text: promptText }],
          parent: parent,
          agentPreset: presetId,
          signal: signal,
          delivery: 'parent',
        })
        : await subagents.startActivation({
          provider: 'spawn',
          label: label,
          request: {
            prompt: [{ type: 'text', text: promptText }],
            parent: parent,
            agentPreset: presetId,
          },
          signal: signal,
          delivery: 'parent',
        });

      return { kind: 'continuable', subagentId: started.childId };
    }

    var run = specFlat
      ? await subagents.startActivation({
        provider: 'spawn',
        label: label,
        prompt: [{ type: 'text', text: promptText }],
        parent: parent,
        agentPreset: presetId,
        signal: signal,
        delivery: 'caller',
      })
      : await subagents.startActivation({
        provider: 'spawn',
        label: label,
        request: {
          prompt: [{ type: 'text', text: promptText }],
          parent: parent,
          agentPreset: presetId,
        },
        signal: signal,
        delivery: 'caller',
      });
    try {
      var result = await run.result;
      var stopError = duoStopReasonError(result);
      if (stopError !== undefined) throw new Error(duoWithDiagnosticAndPartialText(stopError, result));

      return { kind: 'foreground', runId: run.childId, output: result.output };
    } finally {
      try { await Promise.resolve().then(function () { return run.dispose(); }); } catch (e) {   }
    }
  }

  function rebuildDuoSubagentTools(cause) {
    var list = readDuoSubagentList(duoServices.settingsScope);
    var signature = duoSubagentToolsSignatureOf(list);
    if (duoSubagentToolsRegistered && signature === duoSubagentToolsSignature) {
      console.log('[dsh-duo] dynamic subagent tools unchanged (' + cause + '); rebuild skipped');
      return;
    }
    duoSubagentToolsSignature = signature;

    disposeAllDuoSubagentTools('rebuild: ' + cause);

    var tools;
    try { tools = ctx.get('tools'); } catch (e) { tools = undefined; }
    if (tools === undefined || tools === null || typeof tools.register !== 'function') {
      console.warn('[dsh-duo] tools service unavailable; dynamic subagent tools deferred (will register when it appears)');
      duoSubagentToolsRegistered = false;
      duoSubagentToolsSignature = null;
      return;
    }

    var known = duoUnscopedToolNames(tools);

    var registeredNames = [];
    var seenNames = Object.create(null);
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || !item.enabled) continue;
      var toolName = duoSubagentToolName(item.id);
      if (seenNames[toolName]) {
        console.warn('[dsh-duo] duplicate subagent id "' + item.id + '"; only the first enabled entry registers a tool');
        continue;
      }
      seenNames[toolName] = true;
      if (known !== undefined && containsName(known, toolName)) {
        console.warn('[dsh-duo] tool name "' + toolName + '" is already taken by another (non-duo) tool; subagent "' +
          item.id + '" skipped');
        continue;
      }
      try {
        var dispose = tools.register(defineDuoSubagentTool(item));
        duoSubagentToolDisposers.set(toolName, dispose);
        registeredNames.push(toolName);
      } catch (e) {
        console.warn('[dsh-duo] registering dynamic subagent tool "' + toolName + '" failed:', e && e.message ? e.message : e);
      }
    }
    duoSubagentToolsRegistered = true;
    console.log('[dsh-duo] dynamic subagent tools rebuilt (' + cause + '): ' +
      (registeredNames.length > 0 ? registeredNames.join(', ') : '(no enabled subagent)'));

    if (typeof syncPreexistingRoots === 'function') syncPreexistingRoots();
  }

  function scheduleDuoSubagentRebuild(cause) {
    if (duoSubagentRebuildTimerDispose !== null) {
      try { duoSubagentRebuildTimerDispose(); } catch (e) {   }
      duoSubagentRebuildTimerDispose = null;
    }
    var timerService;
    try { timerService = ctx.get('std:timer'); } catch (e) { timerService = undefined; }
    if (timerService === undefined || timerService === null) {
      try { timerService = ctx.get('timer'); } catch (e) { timerService = undefined; }
    }
    if (timerService === undefined || timerService === null || typeof timerService.timeout !== 'function') {
      rebuildDuoSubagentTools(cause + ' (timer unavailable; immediate)');
      return;
    }
    try {
      duoSubagentRebuildTimerDispose = timerService.timeout(function () {
        duoSubagentRebuildTimerDispose = null;
        rebuildDuoSubagentTools(cause);
      }, 800);
    } catch (e) {
      console.warn('[dsh-duo] scheduling debounced rebuild failed; rebuilding immediately:', e && e.message ? e.message : e);
      duoSubagentRebuildTimerDispose = null;
      rebuildDuoSubagentTools(cause);
    }
  }

  function registerDuoSubagentTools() {
    rebuildDuoSubagentTools('tools service ready');
    return undefined;
  }

  function forgetDuoSubagentTools() {
    duoSubagentToolsRegistered = false;
    duoSubagentToolsSignature = null;
    disposeAllDuoSubagentTools('tools service gone');
  }

  mountLateService('tools', 'dynamic subagent tools', registerDuoSubagentTools, forgetDuoSubagentTools);

  function registerDuoSubagentsObservability(subagentsService) {
    try {
      var provider = typeof subagentsService.getProvider === 'function' ? subagentsService.getProvider('spawn') : undefined;
      console.log('[dsh-duo] subagents service ready' + (provider !== undefined && provider !== null
        ? ' (provider "spawn" available; delegation tools operational)'
        : ' (provider "spawn" NOT registered yet; delegation calls fail at fire time until it appears)'));
    } catch (e) {   }
    return undefined;
  }

  function forgetDuoSubagentsObservability() {
    console.log('[dsh-duo] subagents service gone; delegation calls fail at fire time until it re-appears');
  }

  mountLateService('subagents', 'subagents service (delegation backend)', registerDuoSubagentsObservability, forgetDuoSubagentsObservability);

  try {
    if (typeof ctx.provide === 'function') {
      ctx.provide('duo', makeDuoRemoteFace(function () {
        var tools;
        try { tools = ctx.get('tools'); } catch (e) { tools = undefined; }
        var names = duoAgentToolNames(tools, undefined);
        return names === undefined ? [] : names;
      }));
      console.log('[dsh-duo] remote namespace "duo" provided OK (endpoint duo/toolCatalog; tool catalog source for the settings page)');
    } else {
      console.warn('[dsh-duo] ctx.provide unavailable; remote namespace "duo" not provided (settings page falls back to its built-in catalog)');
    }
  } catch (e) {
    console.warn('[dsh-duo] providing remote namespace "duo" failed (settings page falls back to its built-in catalog):',
      e && e.message ? e.message : e);
  }

  function mountLateService(serviceName, label, onReady, onGone) {

    var land = function (service, serviceCtx, armReset) {
      var dispose;
      try {
        dispose = onReady(service, serviceCtx);
      } catch (e) {
        console.warn('[dsh-duo] ' + label + ': registration failed (keeping fallback):',
          e && e.message ? e.message : e);
        return undefined;
      }
      if (armReset) {
        try {
          if (serviceCtx && typeof serviceCtx.effect === 'function') {
            serviceCtx.effect(function () {
              return function () {
                try {
                  onGone();
                } catch (e) {

                }
              };
            });
          }
        } catch (e) {

        }
      }
      return typeof dispose === 'function' ? dispose : undefined;
    };

    var immediate;
    try {
      immediate = ctx.get(serviceName);
    } catch (e) {
      immediate = undefined;  
    }
    if (immediate !== undefined && immediate !== null) land(immediate, ctx, false);

    var canInject = false;
    try {
      canInject = typeof ctx.inject === 'function';
    } catch (e) {
      canInject = false;
    }
    if (!canInject) {
      console.warn('[dsh-duo] ' + label + ': ctx.inject unavailable; no late retry for "' + serviceName + '"');
      return;
    }
    try {
      ctx.inject([serviceName], function (lateCtx) {
        var service;
        try {
          service = lateCtx.get(serviceName);
        } catch (e) {
          return undefined;  
        }
        if (service === undefined || service === null) return undefined;
        console.log('[dsh-duo] ' + label + ': late service "' + serviceName + '" appeared, registering');
        return land(service, lateCtx, true);
      });
    } catch (e) {
      console.warn('[dsh-duo] ' + label + ': ctx.inject(["' + serviceName + '"]) failed; late retry disabled:',
        e && e.message ? e.message : e);
    }
  }

  var duoStateSourceSignature = null;

  function refreshDuoStateSources(cause) {
    var settingsReady = duoServices.settingsScope !== undefined;
    var settingsList = readSettingsDuoWorkspaces(duoServices.settingsScope);
    var projectionSource = duoServices.projections === undefined ? 'event-fold' : 'projection';
    var signature = projectionSource + '|' + (settingsReady ? 'settings-registered' : 'settings-missing') +
      '|' + settingsList.join(',') + '|' + (duoCommandRegistered ? 'duo-command-on' : 'duo-command-off');
    if (signature === duoStateSourceSignature) return;
    duoStateSourceSignature = signature;
    console.log('[dsh-duo] config.duoWorkspaces = ' + (duoServices.workspaces.length === 0
      ? '(empty: no workspace default; only /duo on enables a session)'
      : duoServices.workspaces.join(', ')));
    var settingsText;
    if (!settingsReady) {
      settingsText = '(not registered yet: settings service not mounted ⇒ config-only; will be registered once it appears)';
    } else if (settingsList.length === 0) {
      settingsText = '(empty or unreadable: no settings-side workspace default)';
    } else {
      settingsText = settingsList.join(', ');
    }
    console.log('[dsh-duo] settings "' + DUO_SETTINGS_NAMESPACE + '".duoWorkspaces = ' + settingsText);
    console.log('[dsh-duo] duo state sources (' + cause + '): session-explicit via ' + projectionSource +
      '; /duo command ' + (duoCommandRegistered ? 'registered' : 'NOT registered (state layer read-only)'));

    if (typeof syncPreexistingRoots === 'function') syncPreexistingRoots();
  }

  var duoSettingsRegisterFailed = false;
  var duoSubagentSettingsWatchDispose = null;

  function registerDuoSettings(settingsService) {
    if (duoServices.settingsScope !== undefined || duoSettingsRegisterFailed) return undefined;
    if (typeof settingsService.register !== 'function') {
      duoSettingsRegisterFailed = true;
      console.warn('[dsh-duo] settings.register is not a function; workspace defaults read from config only');
      return undefined;
    }
    try {
      duoServices.settingsScope = settingsService.register(
        DUO_SETTINGS_NAMESPACE,
        duoSettingsSectionSchema,
        { base: { duoWorkspaces: [], subagents: defaultDuoSubagents() } },
      );
      console.log('[dsh-duo] settings namespace "' + DUO_SETTINGS_NAMESPACE + '" registered OK (base: duoWorkspaces=[] + subagents=内置三项; 用户文档热加载)');

      if (typeof duoServices.settingsScope.watch === 'function') {
        try {
          duoSubagentSettingsWatchDispose = duoServices.settingsScope.watch(function () {
            scheduleDuoSubagentRebuild('settings "dsh-duo" changed');
          });
        } catch (e) {
          console.warn('[dsh-duo] settings scope.watch failed; dynamic subagent tools only rebuild on service events:',
            e && e.message ? e.message : e);
        }
      }
    } catch (e) {
      console.warn('[dsh-duo] settings namespace registration failed; workspace defaults read from config only:', e && e.message ? e.message : e);
      duoSettingsRegisterFailed = true;
    }
    if (duoServices.settingsScope !== undefined) {

      scheduleDuoSubagentRebuild('settings namespace registered');
    }
    refreshDuoStateSources('settings namespace');
    return undefined;
  }

  function forgetDuoSettings() {
    if (duoSubagentSettingsWatchDispose !== null) {
      try { duoSubagentSettingsWatchDispose(); } catch (e) {   }
      duoSubagentSettingsWatchDispose = null;
    }
    duoServices.settingsScope = undefined;
    duoSettingsRegisterFailed = false;

    scheduleDuoSubagentRebuild('settings service gone');
    refreshDuoStateSources('settings service gone');
  }

  function ensureDuoSettings() {
    if (duoServices.settingsScope !== undefined || duoSettingsRegisterFailed) return;
    var settingsService;
    try {
      settingsService = ctx.get('settings');
    } catch (e) {
      return;  
    }
    if (settingsService === undefined || settingsService === null) return;
    registerDuoSettings(settingsService);
  }

  // DSH 0.4 settings are served from the exported Config (volatile fields),
  // not from a settings.register('dsh-duo', ...) namespace.

  var duoProjectionDispose = null;
  var duoProjectionRegistered = false;
  var duoCommandDispose = null;
  var duoCommandRegistered = false;

  function registerDuoProjection(projectionRegistry) {
    if (duoProjectionRegistered) return undefined;
    var dispose = projectionRegistry.register({
      key: DUO_PROJECTION_KEY,

      stateVersion: 2,
      stateSchema: duoStateSchema,

      init: function (header) {
        var state = { explicit: null };
        try {
          var cwd = header && header.cwd;
          if (typeof cwd === 'string' && cwd !== '') state.cwd = cwd;
        } catch (e) {

        }
        return state;
      },

      apply: foldDuoState,

      wire: {
        viewSchema: duoViewSchema,
        view: function (state) {
          var explicit = state && typeof state === 'object' ? state.explicit : null;
          if (explicit !== true && explicit !== false) explicit = null;
          var cwd = undefined;
          try {
            if (typeof state.cwd === 'string' && state.cwd !== '') cwd = state.cwd;
          } catch (e) {

          }

          var resolved = resolveDuoFor(duoServices, explicit, cwd);
          return {
            explicit: explicit,
            resolved: { enabled: resolved.enabled, source: resolved.source },
          };
        },
      },
    });
    duoProjectionDispose = typeof dispose === 'function' ? dispose : null;
    duoServices.projections = projectionRegistry;
    duoProjectionRegistered = true;
    console.log('[dsh-duo] session projection "' + DUO_PROJECTION_KEY + '" registered OK (stateVersion 2, wire on, default = unset/OFF)');
    refreshDuoStateSources('session projection');
    return duoProjectionDispose;
  }

  function forgetDuoProjection() {
    duoProjectionRegistered = false;
    duoProjectionDispose = null;
    duoServices.projections = undefined;
    refreshDuoStateSources('sessionProjections service gone');
  }

  mountLateService('sessionProjections', 'session projection "' + DUO_PROJECTION_KEY + '"',
    registerDuoProjection, forgetDuoProjection);

  const handleDuoCommand = function (invocation) {
    try {
      const agent = invocation && invocation.agent;
      const rawInput = invocation && invocation.rawInput;
      const session = sessionOfAgent(agent);
      const wants = parseDuoSubcommand(rawInput);

      console.log('[dsh-duo] /duo invoked: rawInput=' + JSON.stringify(rawInput === undefined ? '' : rawInput) +
        '; parsed=' + (wants === null ? 'status/none' : (wants ? 'on' : 'off')));

      ensureDuoSettings();

      const after = logDuoResolution(duoServices, agent, '/duo current');

      if (session === undefined) {
        return { kind: 'error', text: 'dsh-duo: 无法读取当前会话，/duo 状态不可用。' };
      }

      if (wants === null) {

        const hidden = agent !== undefined && agent !== null &&
          duoToolRestrictDisposers.get(agent.id) !== undefined;

        const subagentList = readDuoSubagentList(duoServices.settingsScope);
        const enabledIds = [];
        for (var si = 0; si < subagentList.length; si++) {
          if (subagentList[si] && subagentList[si].enabled) enabledIds.push(subagentList[si].id);
        }

        const enabledToolNames = [];
        const registeredNames = [];
        const missingNames = [];
        for (var ri = 0; ri < enabledIds.length; ri++) {
          var regToolName = duoSubagentToolName(enabledIds[ri]);
          enabledToolNames.push(regToolName);
          if (duoSubagentToolDisposers.has(regToolName)) registeredNames.push(regToolName);
          else missingNames.push(regToolName);
        }
        var toolsAvailability = '';
        try {
          var toolsSvc = ctx.get('tools');
          if (toolsSvc === undefined || toolsSvc === null) toolsAvailability = ' (tools service unavailable)';
        } catch (e) {
          toolsAvailability = ' (tools service unavailable)';
        }
        var regText = 'registered: ' + registeredNames.length + '/' + enabledIds.length;
        if (registeredNames.length > 0) {
          regText += ' (' + registeredNames.join(', ') + ')';
          if (missingNames.length > 0) regText += '; NOT REGISTERED: ' + missingNames.join(', ');
        } else if (enabledIds.length > 0) {
          regText += ' (none' + (toolsAvailability !== '' ? ' — tools service unavailable' : '') + ')';
          regText += '; NOT REGISTERED: ' + missingNames.join(', ');
        } else {
          regText += ' (none)';
        }
        const text = 'dsh-duo session switch: ' + (after && after.enabled ? 'ON' : 'OFF') +
          ' (source=' + (after ? after.source : 'unknown') +
          '); delegation tools ' + (hidden ? 'hidden' : 'visible') +
          ' (agent=' + String(agent && agent.id).slice(0, 8) + ')' +
          '; ' + regText +
          '; enabled subagents: ' + (enabledToolNames.length > 0
            ? enabledToolNames.join(', ')
            : '(none)');
        console.log('[dsh-duo] /duo status -> ' + text);
        return { kind: 'success', text: text };
      }

      const outcome = syncDuoDelegationVisibility(agent, '/duo ' + (wants ? 'on' : 'off'));
      const nowText = wants ? 'ON' : 'OFF';
      const toolText = wants
        ? ' dsh-duo 委派工具已恢复；已隐藏竞争性委派工具（' + duoOnDenyTools.join(', ') + '）。'
        : ' 已隐藏 dsh-duo 委派工具；竞争性委派工具已恢复。';
      console.log('[dsh-duo] /duo ' + (wants ? 'on' : 'off') + ' persisted for this session; resolved=' + nowText +
        ' (source=' + (after ? after.source : 'unknown') + '); delegation tools ' + outcome + '.');
      return {
        kind: 'success',
        text: 'dsh-duo session switch: ' + nowText +
          ' (source=' + (after ? after.source : 'unknown') +
          '). 门控已生效（persona / pre-step / followup / 委派工具）。' + toolText,
      };
    } catch (e) {
      console.error('[dsh-duo] /duo handler error:', e && e.message ? e.message : e);
      return { kind: 'error', text: 'dsh-duo: /duo failed: ' + (e && e.message ? e.message : String(e)) };
    }
  };

  function registerDuoCommand(commandRegistry) {
    if (duoCommandRegistered) return undefined;
    if (typeof commandRegistry.register !== 'function') {
      console.warn('[dsh-duo] commands.register is not a function; /duo command not registered');
      duoCommandRegistered = true;  
      refreshDuoStateSources('/duo command');
      return undefined;
    }
    try {
      duoCommandDispose = commandRegistry.register({
        name: 'duo',
        description: 'dsh-duo 会话级开关（on | off | status）——已接线门控：人格 / pre-step / followup / 委派工具',
        input: { hint: 'on | off | status' },
        handler: handleDuoCommand,
      });
      duoCommandRegistered = true;
      console.log('[dsh-duo] /duo command registered OK (on | off | status)');
    } catch (e) {

      console.warn('[dsh-duo] /duo command registration failed: ' + (e && e.message ? e.message : e) +
        ' (possibly already registered; /duo may still be available)');
      duoCommandRegistered = true;
      duoCommandDispose = null;
      refreshDuoStateSources('/duo command');
      return undefined;
    }
    refreshDuoStateSources('/duo command');
    return typeof duoCommandDispose === 'function' ? duoCommandDispose : undefined;
  }

  function forgetDuoCommand() {
    duoCommandRegistered = false;
    duoCommandDispose = null;
    refreshDuoStateSources('commands service gone');
  }

  mountLateService('commands', '/duo command', registerDuoCommand, forgetDuoCommand);

  try {
    ctx.on('loader/volatile-update', function () {
      try {
        duoServices.workspaces = resolveDuoWorkspaces(config);
        scheduleDuoSubagentRebuild('volatile config update');
        refreshDuoStateSources('volatile config update');
      } catch (e) {
        console.warn('[dsh-duo] volatile config update handling failed:', e && e.message ? e.message : e);
      }
    });
  } catch (e) {
    console.warn('[dsh-duo] loader/volatile-update listener unavailable:', e && e.message ? e.message : e);
  }

  refreshDuoStateSources('startup');

  ctx.effect(() => () => {
    if (duoCommandDispose) {
      try { duoCommandDispose(); } catch (e) {   }
      duoCommandDispose = null;
    }
    if (duoProjectionDispose) {
      try { duoProjectionDispose(); } catch (e) {   }
      duoProjectionDispose = null;
    }
    if (sectionDispose) {
      try { sectionDispose(); } catch (e) {   }
    }
    if (preStepDispose) {
      try { preStepDispose(); } catch (e) {   }
    }
    if (endListenerDispose) {
      try { endListenerDispose(); } catch (e) {   }
    }
    if (endedAgentDispose) {
      try { endedAgentDispose(); } catch (e) {   }
    }
    if (duoGateCreateDispose) {
      try { duoGateCreateDispose(); } catch (e) {   }
    }

    rootEndListenerDisposers.forEach(function (dispose) {
      try { if (typeof dispose === 'function') dispose(); } catch (e) {   }
    });
    rootEndListenerDisposers.clear();

    duoToolRestrictDisposers.forEach(function (entry) {
      try { if (entry && typeof entry.dispose === 'function') entry.dispose(); } catch (e) {   }
    });
    duoToolRestrictDisposers.clear();
    duoCompetitorRestrictDisposers.forEach(function (entry) {
      try { if (entry && typeof entry.dispose === 'function') entry.dispose(); } catch (e) {   }
    });
    duoCompetitorRestrictDisposers.clear();

    disposeAllDuoSubagentTools('plugin stop');

    if (duoSubagentSettingsWatchDispose !== null) {
      try { duoSubagentSettingsWatchDispose(); } catch (e) {   }
      duoSubagentSettingsWatchDispose = null;
    }
    if (duoSubagentRebuildTimerDispose !== null) {
      try { duoSubagentRebuildTimerDispose(); } catch (e) {   }
      duoSubagentRebuildTimerDispose = null;
    }
    if (createListenerDispose) {
      try { createListenerDispose(); } catch (e) {   }
    }
  });
}

export { apply, inject, name, Config };
