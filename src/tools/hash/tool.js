(function () {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const algo = document.getElementById('algoSelect');
  const format = document.getElementById('formatSelect');
  const fileInput = document.getElementById('fileInput');
  const state = document.getElementById('state');
  const copyState = document.getElementById('copyState');
  const errorBox = document.getElementById('errorBox');
  let latest = '';
  let fileBytes = null;
  let fileLabel = '';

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
  function toHex(bytes, upper) {
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return upper ? hex.toUpperCase() : hex;
  }
  function toBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let index = 0; index < bytes.length; index += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunk));
    }
    return btoa(binary);
  }
  function updateStats(source, byteLength, result) {
    document.getElementById('algoStat').textContent = algo.value;
    document.getElementById('sourceStat').textContent = source || '-';
    document.getElementById('bytesStat').textContent = String(byteLength);
    document.getElementById('lenStat').textContent = String(result.length);
  }
  async function hash() {
    clearError();
    const hasFile = fileBytes !== null;
    if (!hasFile && !input.value) {
      latest = '';
      output.textContent = '哈希结果会显示在这里。';
      updateStats('', 0, '');
      setStatus(state, '等待输入', 'warn');
      return;
    }
    try {
      const bytes = hasFile ? fileBytes : new TextEncoder().encode(input.value);
      const digest = new Uint8Array(await crypto.subtle.digest(algo.value, bytes));
      latest = format.value === 'base64' ? toBase64(digest) : toHex(digest, format.value === 'HEX');
      output.textContent = latest;
      updateStats(hasFile ? fileLabel : '文本', bytes.byteLength, latest);
      setStatus(state, '计算成功', 'good');
    } catch (error) {
      latest = '';
      output.textContent = '无法计算哈希。';
      updateStats('', 0, '');
      setStatus(state, '计算失败', 'bad');
      showError(error && error.message ? error.message : String(error));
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
    link.download = 'toolsnap-' + algo.value.toLowerCase() + '.txt';
    link.click();
    URL.revokeObjectURL(url);
  }
  document.getElementById('hashBtn').addEventListener('click', hash);
  document.getElementById('sampleBtn').addEventListener('click', () => {
    fileBytes = null;
    fileLabel = '';
    fileInput.value = '';
    input.value = 'Toolsnap';
    algo.value = 'SHA-256';
    format.value = 'hex';
    hash();
  });
  document.getElementById('clearBtn').addEventListener('click', () => {
    fileBytes = null;
    fileLabel = '';
    fileInput.value = '';
    input.value = '';
    hash();
    setStatus(copyState, '已清空', 'warn');
  });
  document.getElementById('copyInputBtn').addEventListener('click', () => copy(input.value, '输入已复制'));
  document.getElementById('copyOutputBtn').addEventListener('click', () => copy(latest, '结果已复制'));
  document.getElementById('downloadBtn').addEventListener('click', download);
  algo.addEventListener('change', hash);
  format.addEventListener('change', hash);
  input.addEventListener('input', () => {
    if (fileBytes !== null) {
      fileBytes = null;
      fileLabel = '';
      fileInput.value = '';
    }
    hash();
  });
  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
      fileBytes = null;
      fileLabel = '';
      hash();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      fileBytes = new Uint8Array(reader.result);
      fileLabel = file.name;
      hash();
    };
    reader.onerror = () => {
      fileBytes = null;
      fileLabel = '';
      setStatus(state, '读取失败', 'bad');
      showError('无法读取所选文件。');
    };
    reader.readAsArrayBuffer(file);
  });
  input.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      hash();
    }
  });
  updateStats('', 0, '');
})();
