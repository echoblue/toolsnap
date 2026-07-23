// JSON 工具主逻辑。新增工具时建议在对应 src/tools/<slug>/tool.js 中写自己的交互逻辑。
(function () {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const tree = document.getElementById('tree');
  const errorBox = document.getElementById('errorBox');
  const parseState = document.getElementById('parseState');
  const copyState = document.getElementById('copyState');
  const typeStat = document.getElementById('typeStat');
  const depthStat = document.getElementById('depthStat');
  const nodeStat = document.getElementById('nodeStat');
  const charStat = document.getElementById('charStat');
  const indentSelect = document.getElementById('indentSelect');
  const sortKeysToggle = document.getElementById('sortKeysToggle');
  const wrapToggle = document.getElementById('wrapToggle');

  const sample = {
    service: 'toolsnap',
    version: 1,
    healthy: true,
    items: [
      { name: 'nginx', port: 80, enabled: true },
      { name: 'json-formatter', port: 80, enabled: true }
    ],
    meta: {
      createdAt: new Date().toISOString(),
      region: 'cn-hangzhou',
      tags: ['web', 'utility', 'demo']
    },
    nullValue: null
  };

  function setCopyState(text, tone = '') {
    copyState.className = 'status' + (tone ? ' ' + tone : '');
    copyState.textContent = text;
  }

  function setParseState(text, tone = 'warn') {
    parseState.className = 'status ' + tone;
    parseState.textContent = text;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.add('show');
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.classList.remove('show');
  }

  function indentUnit() {
    return indentSelect.value === 'tab' ? '\t' : ' '.repeat(Number(indentSelect.value));
  }

  function sortValue(value) {
    if (Array.isArray(value)) return value.map(sortValue);
    if (value && typeof value === 'object') {
      const out = {};
      for (const key of Object.keys(value).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'))) out[key] = sortValue(value[key]);
      return out;
    }
    return value;
  }

  function countNodes(value) {
    let nodes = 1;
    let depth = 1;
    const values = Array.isArray(value) ? value : (value && typeof value === 'object' ? Object.values(value) : []);
    for (const item of values) {
      const child = countNodes(item);
      nodes += child.nodes;
      depth = Math.max(depth, child.depth + 1);
    }
    return { nodes, depth };
  }

  function escapeHtml(text) {
    return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }

  function renderPrimitive(value) {
    if (value === null) return '<span class="null">null</span>';
    if (typeof value === 'string') return '<span class="string">"' + escapeHtml(value) + '"</span>';
    if (typeof value === 'number') return '<span class="number">' + value + '</span>';
    if (typeof value === 'boolean') return '<span class="bool">' + value + '</span>';
    return '<span>' + escapeHtml(String(value)) + '</span>';
  }

  function renderTreeNode(value, key = null) {
    const prefix = key == null ? '' : '<span class="key">' + escapeHtml(key) + '</span>: ';
    if (Array.isArray(value)) {
      return '<details open><summary>' + prefix + '[<span class="value">' + value.length + ' items</span>]</summary>' + value.map((item, index) => renderTreeNode(item, '[' + index + ']')).join('') + '</details>';
    }
    if (value && typeof value === 'object') {
      const entries = Object.entries(value)
        .sort((a, b) => sortKeysToggle.checked ? a[0].localeCompare(b[0], 'zh-Hans-CN') : 0)
        .map(([k, v]) => renderTreeNode(v, k)).join('');
      return '<details open><summary>' + prefix + '{<span class="value">' + Object.keys(value).length + ' keys</span>}</summary>' + entries + '</details>';
    }
    return '<div>' + prefix + renderPrimitive(value) + '</div>';
  }

  function setTreeState(open) {
    tree.querySelectorAll('details').forEach((d) => { d.open = open; });
  }

  function updateStats(value, formatted) {
    const kind = Array.isArray(value) ? 'array' : (value === null ? 'null' : typeof value);
    const { nodes, depth } = countNodes(value);
    typeStat.textContent = kind;
    depthStat.textContent = String(depth);
    nodeStat.textContent = String(nodes);
    charStat.textContent = String(formatted.length);
  }

  function currentJson() {
    return JSON.parse(input.value);
  }

  function renderAll() {
    clearError();
    const raw = input.value.trim();
    if (!raw) {
      output.textContent = '格式化结果会显示在这里。';
      tree.innerHTML = '';
      setParseState('等待输入 JSON', 'warn');
      typeStat.textContent = depthStat.textContent = nodeStat.textContent = charStat.textContent = '-';
      return;
    }
    try {
      const parsed = currentJson();
      const normalized = sortKeysToggle.checked ? sortValue(parsed) : parsed;
      const formatted = JSON.stringify(normalized, null, indentUnit());
      output.textContent = formatted;
      tree.innerHTML = renderTreeNode(normalized);
      updateStats(normalized, formatted);
      setParseState('JSON 解析成功', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      output.textContent = message;
      tree.innerHTML = '';
      showError(message);
      setParseState('JSON 解析失败', 'bad');
    }
  }

  async function copyText(text, okText) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(okText, 'good');
    } catch {
      setCopyState('复制失败', 'bad');
    }
  }

  function downloadOutput() {
    const blob = new Blob([output.textContent], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toolsnap-json.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCopyState('已生成下载', 'good');
  }

  function applySample() {
    input.value = JSON.stringify(sample, null, 2);
    renderAll();
  }

  document.getElementById('formatBtn').addEventListener('click', renderAll);
  document.getElementById('minifyBtn').addEventListener('click', () => {
    try {
      const parsed = currentJson();
      const normalized = sortKeysToggle.checked ? sortValue(parsed) : parsed;
      const compact = JSON.stringify(normalized);
      output.textContent = compact;
      tree.innerHTML = renderTreeNode(normalized);
      updateStats(normalized, compact);
      setParseState('JSON 已压缩', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      output.textContent = message;
      showError(message);
      setParseState('JSON 解析失败', 'bad');
    }
  });
  document.getElementById('sampleBtn').addEventListener('click', applySample);
  document.getElementById('clearBtn').addEventListener('click', () => { input.value = ''; renderAll(); setCopyState('已清空', 'warn'); });
  document.getElementById('copyInputBtn').addEventListener('click', () => copyText(input.value, '输入已复制'));
  document.getElementById('copyOutputBtn').addEventListener('click', () => copyText(output.textContent, '结果已复制'));
  document.getElementById('downloadBtn').addEventListener('click', downloadOutput);
  document.getElementById('expandBtn').addEventListener('click', () => setTreeState(true));
  document.getElementById('collapseBtn').addEventListener('click', () => setTreeState(false));
  document.getElementById('expandAllBtn').addEventListener('click', () => setTreeState(true));
  document.getElementById('collapseAllBtn').addEventListener('click', () => setTreeState(false));
  indentSelect.addEventListener('change', renderAll);
  sortKeysToggle.addEventListener('change', renderAll);
  wrapToggle.addEventListener('change', () => { output.style.whiteSpace = wrapToggle.checked ? 'pre-wrap' : 'pre'; renderAll(); });
  input.addEventListener('input', () => { window.clearTimeout(window.__toolsnapTimer); window.__toolsnapTimer = window.setTimeout(renderAll, 120); });
  input.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); renderAll(); }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.shiftKey) { event.preventDefault(); document.getElementById('minifyBtn').click(); }
    if (event.key === 'Tab') {
      event.preventDefault();
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const insert = indentUnit();
      input.value = input.value.slice(0, start) + insert + input.value.slice(end);
      input.selectionStart = input.selectionEnd = start + insert.length;
    }
  });

  applySample();
  setCopyState('准备就绪');
})();
