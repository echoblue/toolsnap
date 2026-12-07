(function () {
  const output = document.getElementById('output');
  const state = document.getElementById('state');
  const copyState = document.getElementById('copyState');
  const errorBox = document.getElementById('errorBox');
  let latest = '';
  function setStatus(element, text, tone) { element.className = 'status ' + tone; element.textContent = text; }
  function uuid() { if (crypto.randomUUID) return crypto.randomUUID(); const bytes = crypto.getRandomValues(new Uint8Array(16)); bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128; return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'); }
  function generate() {
    errorBox.classList.remove('show');
    const count = Number(document.getElementById('countInput').value);
    const perLine = Number(document.getElementById('perLineInput').value);
    if (!Number.isInteger(count) || count < 1 || count > 1000 || !Number.isInteger(perLine) || perLine < 1 || perLine > 20) { errorBox.textContent = '生成数量需为 1–1000，每行数量需为 1–20。'; errorBox.classList.add('show'); setStatus(state, '设置有误', 'bad'); return; }
    const uppercase = document.getElementById('uppercaseToggle').checked;
    const hyphens = document.getElementById('hyphenToggle').checked;
    const braces = document.getElementById('bracesToggle').checked;
    const values = Array.from({ length: count }, () => { let value = uuid(); if (!hyphens) value = value.replaceAll('-', ''); if (uppercase) value = value.toUpperCase(); return braces ? '{' + value + '}' : value; });
    latest = values.reduce((lines, value, index) => { if (index % perLine === 0) lines.push([]); lines[lines.length - 1].push(value); return lines; }, []).map((line) => line.join(' ')).join('\n');
    output.textContent = latest;
    document.getElementById('countStat').textContent = String(count);
    document.getElementById('formatStat').textContent = (uppercase ? '大写' : '小写') + (hyphens ? ' / 连字符' : '');
    setStatus(state, '生成成功', 'good');
  }
  async function copy() { try { await navigator.clipboard.writeText(latest); setStatus(copyState, '结果已复制', 'good'); } catch { setStatus(copyState, '复制失败', 'bad'); } }
  function download() { if (!latest) return; const url = URL.createObjectURL(new Blob([latest], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'toolsnap-uuid.txt'; link.click(); URL.revokeObjectURL(url); }
  document.getElementById('generateBtn').addEventListener('click', generate);
  document.getElementById('sampleBtn').addEventListener('click', () => { document.getElementById('countInput').value = '5'; document.getElementById('perLineInput').value = '1'; document.getElementById('uppercaseToggle').checked = false; document.getElementById('hyphenToggle').checked = true; document.getElementById('bracesToggle').checked = false; generate(); });
  document.getElementById('clearBtn').addEventListener('click', () => { latest = ''; output.textContent = '点击“生成 UUID”创建唯一标识符。'; document.getElementById('countStat').textContent = '0'; setStatus(state, '已清空', 'warn'); });
  document.getElementById('copyBtn').addEventListener('click', copy);
  document.getElementById('downloadBtn').addEventListener('click', download);
  generate();
})();
