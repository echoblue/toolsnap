(function () {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const fromBase = document.getElementById('fromBase');
  const state = document.getElementById('state');
  const copyState = document.getElementById('copyState');
  const errorBox = document.getElementById('errorBox');
  const digits = '0123456789abcdefghijklmnopqrstuvwxyz';
  let latest = '';

  function setStatus(element, text, tone) {
    element.className = 'status ' + tone;
    element.textContent = text;
  }
  function clearError() {
    errorBox.textContent = '';
    errorBox.classList.remove('show');
  }
  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.add('show');
  }
  function sourceBase() {
    return Number(fromBase.value);
  }
  function stripPrefix(value, base) {
    const lower = value.toLowerCase();
    if (base === 2 && lower.startsWith('0b')) return value.slice(2);
    if (base === 8 && lower.startsWith('0o')) return value.slice(2);
    if (base === 16 && lower.startsWith('0x')) return value.slice(2);
    return value;
  }
  function parse(value, base) {
    const cleaned = stripPrefix(value.trim().replace(/[\s_]/g, ''), base);
    if (!cleaned) throw new Error('有一行是空的。');
    if (cleaned[0] === '-' || cleaned[0] === '+') throw new Error('只支持非负整数。');
    let number = 0n;
    for (const char of cleaned.toLowerCase()) {
      const digit = digits.indexOf(char);
      if (digit < 0 || digit >= base) throw new Error('“' + char + '” 不能出现在 ' + base + ' 进制里。');
      number = number * BigInt(base) + BigInt(digit);
    }
    return number;
  }
  function format(number, base, upper) {
    if (number === 0n) return '0';
    let text = '';
    let rest = number;
    while (rest > 0n) {
      text = digits[Number(rest % BigInt(base))] + text;
      rest /= BigInt(base);
    }
    return upper ? text.toUpperCase() : text;
  }
  function withPrefix(text, base, enabled) {
    if (!enabled) return text;
    if (base === 2) return '0b' + text;
    if (base === 8) return '0o' + text;
    if (base === 16) return '0x' + text;
    return text;
  }
  function renderLine(number, upper, prefix) {
    const rows = [
      ['二进制', 2],
      ['八进制', 8],
      ['十进制', 10],
      ['十六进制', 16],
    ];
    return rows.map(([label, base]) => label + '  ' + withPrefix(format(number, base, upper), base, prefix)).join('\n');
  }
  function convert() {
    clearError();
    const base = sourceBase();
    const lines = input.value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) {
      latest = '';
      output.textContent = '转换结果会显示在这里。';
      document.getElementById('lineStat').textContent = '0';
      document.getElementById('fromStat').textContent = String(base);
      document.getElementById('decStat').textContent = '-';
      setStatus(state, '等待输入', 'warn');
      return;
    }
    if (!Number.isInteger(base) || base < 2 || base > 36) {
      showError('源进制需要是 2–36 的整数。');
      setStatus(state, '进制无效', 'bad');
      return;
    }
    try {
      const upper = document.getElementById('upperToggle').checked;
      const prefix = document.getElementById('prefixToggle').checked;
      const numbers = lines.map((line) => parse(line, base));
      latest = numbers.map((number) => renderLine(number, upper, prefix)).join('\n\n');
      output.textContent = latest;
      document.getElementById('lineStat').textContent = String(numbers.length);
      document.getElementById('fromStat').textContent = String(base);
      const decimal = format(numbers[0], 10, false);
      document.getElementById('decStat').textContent = decimal.length > 18 ? decimal.slice(0, 16) + '…' : decimal;
      setStatus(state, '转换成功', 'good');
    } catch (error) {
      latest = '';
      output.textContent = '无法完成转换。';
      setStatus(state, '转换失败', 'bad');
      showError(error.message || String(error));
    }
  }
  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(copyState, label, 'good');
    } catch {
      setStatus(copyState, '复制失败', 'bad');
    }
  }
  function download() {
    if (!latest) return;
    const url = URL.createObjectURL(new Blob([latest + '\n'], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'toolsnap-radix.txt';
    link.click();
    URL.revokeObjectURL(url);
  }
  document.getElementById('convertBtn').addEventListener('click', convert);
  document.getElementById('sampleBtn').addEventListener('click', () => {
    fromBase.value = '10';
    input.value = '255';
    document.getElementById('upperToggle').checked = true;
    document.getElementById('prefixToggle').checked = false;
    convert();
  });
  document.getElementById('clearBtn').addEventListener('click', () => {
    input.value = '';
    convert();
    setStatus(copyState, '已清空', 'warn');
  });
  document.getElementById('copyInputBtn').addEventListener('click', () => copy(input.value, '输入已复制'));
  document.getElementById('copyOutputBtn').addEventListener('click', () => copy(latest, '结果已复制'));
  document.getElementById('downloadBtn').addEventListener('click', download);
  for (let base = 2; base <= 36; base += 1) {
    const option = document.createElement('option');
    option.value = String(base);
    option.textContent = String(base);
    if (base === 10) option.selected = true;
    fromBase.appendChild(option);
  }
  fromBase.addEventListener('change', () => {
    if (input.value.trim()) convert();
  });
  ['upperToggle', 'prefixToggle'].forEach((id) => {
    document.getElementById(id).addEventListener('change', () => {
      if (input.value.trim()) convert();
    });
  });
  input.addEventListener('input', convert);
})();
