(function () {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const mode = document.getElementById('modeSelect');
  const state = document.getElementById('state');
  const copyState = document.getElementById('copyState');
  const errorBox = document.getElementById('errorBox');
  const wrap = document.getElementById('wrapToggle');
  let latest = '';

  function setStatus(element, text, tone) { element.className = 'status ' + tone; element.textContent = text; }
  function clearError() { errorBox.textContent = ''; errorBox.classList.remove('show'); }
  function showError(message) { errorBox.textContent = message; errorBox.classList.add('show'); }
  function updateStats(action, result) {
    document.getElementById('actionStat').textContent = action || '-';
    document.getElementById('inputStat').textContent = String(input.value.length);
    document.getElementById('outputStat').textContent = String(result.length);
    document.getElementById('modeStat').textContent = { component: '参数', uri: '完整 URL', form: '表单' }[mode.value];
  }
  function encode(value) {
    if (mode.value === 'uri') return encodeURI(value);
    if (mode.value === 'form') return new URLSearchParams({ value }).toString().slice(6);
    return encodeURIComponent(value);
  }
  function decode(value) {
    if (mode.value === 'form') value = value.replaceAll('+', ' ');
    return mode.value === 'uri' ? decodeURI(value) : decodeURIComponent(value);
  }
  function process(action) {
    clearError();
    if (!input.value) { latest = ''; output.textContent = '编码或解码结果会显示在这里。'; updateStats('', ''); setStatus(state, '等待输入', 'warn'); return; }
    try {
      latest = action === '编码' ? encode(input.value) : decode(input.value);
      output.textContent = latest;
      updateStats(action, latest);
      setStatus(state, action + '成功', 'good');
    } catch (error) {
      latest = '';
      output.textContent = '无法完成' + action + '。';
      updateStats(action, '');
      setStatus(state, action + '失败', 'bad');
      showError('输入包含无效的百分号编码：' + (error.message || String(error)));
    }
  }
  async function copy(text, label) { try { await navigator.clipboard.writeText(text); setStatus(copyState, label, 'good'); } catch { setStatus(copyState, '复制失败', 'bad'); } }
  function download() { if (!latest) return; const url = URL.createObjectURL(new Blob([latest], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'toolsnap-url.txt'; link.click(); URL.revokeObjectURL(url); }
  document.getElementById('encodeBtn').addEventListener('click', () => process('编码'));
  document.getElementById('decodeBtn').addEventListener('click', () => process('解码'));
  document.getElementById('swapBtn').addEventListener('click', () => { const previous = input.value; input.value = latest; latest = previous; output.textContent = latest || '编码或解码结果会显示在这里。'; updateStats('', latest); });
  document.getElementById('sampleBtn').addEventListener('click', () => { input.value = 'https://toolsnap.vip/search?q=JSON 格式化&from=首页'; process('编码'); });
  document.getElementById('clearBtn').addEventListener('click', () => { input.value = ''; process(''); setStatus(copyState, '已清空', 'warn'); });
  document.getElementById('copyInputBtn').addEventListener('click', () => copy(input.value, '输入已复制'));
  document.getElementById('copyOutputBtn').addEventListener('click', () => copy(latest, '结果已复制'));
  document.getElementById('downloadBtn').addEventListener('click', download);
  mode.addEventListener('change', () => { if (input.value) process('编码'); else updateStats('', ''); });
  wrap.addEventListener('change', () => { output.style.whiteSpace = wrap.checked ? 'pre-wrap' : 'pre'; });
  input.addEventListener('keydown', (event) => { if (!(event.ctrlKey || event.metaKey) || event.key !== 'Enter') return; event.preventDefault(); process(event.shiftKey ? '解码' : '编码'); });
  updateStats('', '');
})();
