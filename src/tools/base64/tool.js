// Base64 编码解码工具。仅操作本页面 DOM。
(function () {
  const input = document.getElementById('input');
  const output = document.getElementById('output');
  const errorBox = document.getElementById('errorBox');
  const parseState = document.getElementById('parseState');
  const copyState = document.getElementById('copyState');
  const modeStat = document.getElementById('modeStat');
  const inStat = document.getElementById('inStat');
  const outStat = document.getElementById('outStat');
  const byteStat = document.getElementById('byteStat');
  const urlSafeToggle = document.getElementById('urlSafeToggle');
  const wrapToggle = document.getElementById('wrapToggle');

  const sample = 'Toolsnap Base64 示例\nHello, 世界！🚀';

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

  function utf8Bytes(text) {
    return new TextEncoder().encode(text);
  }

  function bytesToBase64(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function base64ToBytes(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function toUrlSafe(b64) {
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function fromUrlSafe(b64) {
    let s = b64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = s.length % 4;
    if (pad) s += '='.repeat(4 - pad);
    return s;
  }

  function normalizeBase64Input(raw) {
    const cleaned = raw.replace(/\s+/g, '');
    return urlSafeToggle.checked ? fromUrlSafe(cleaned) : cleaned;
  }

  function updateStats(mode, inLen, outLen, bytes) {
    modeStat.textContent = mode;
    inStat.textContent = String(inLen);
    outStat.textContent = String(outLen);
    byteStat.textContent = bytes == null ? '-' : String(bytes);
  }

  function resetOutput() {
    output.textContent = '编码或解码结果会显示在这里。';
    updateStats('-', '-', '-', null);
    setParseState('等待输入', 'warn');
    clearError();
  }

  function encode() {
    clearError();
    const raw = input.value;
    if (!raw) {
      resetOutput();
      return;
    }
    try {
      const bytes = utf8Bytes(raw);
      let encoded = bytesToBase64(bytes);
      if (urlSafeToggle.checked) encoded = toUrlSafe(encoded);
      output.textContent = encoded;
      updateStats(urlSafeToggle.checked ? 'URL Safe 编码' : '标准编码', raw.length, encoded.length, bytes.length);
      setParseState('编码成功', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      output.textContent = message;
      showError(message);
      setParseState('编码失败', 'bad');
      updateStats('编码', raw.length, '-', null);
    }
  }

  function decode() {
    clearError();
    const raw = input.value.trim();
    if (!raw) {
      resetOutput();
      return;
    }
    try {
      const normalized = normalizeBase64Input(raw);
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized)) {
        throw new Error('输入不是有效的 Base64 字符串。');
      }
      const bytes = base64ToBytes(normalized);
      const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      output.textContent = decoded;
      updateStats(urlSafeToggle.checked ? 'URL Safe 解码' : '标准解码', raw.length, decoded.length, bytes.length);
      setParseState('解码成功', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      output.textContent = message;
      showError(message);
      setParseState('解码失败', 'bad');
      updateStats('解码', raw.length, '-', null);
    }
  }

  function swap() {
    const next = output.textContent;
    if (!next || next === '编码或解码结果会显示在这里。') return;
    input.value = next;
    encode();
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
    const blob = new Blob([output.textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toolsnap-base64.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCopyState('已生成下载', 'good');
  }

  document.getElementById('encodeBtn').addEventListener('click', encode);
  document.getElementById('decodeBtn').addEventListener('click', decode);
  document.getElementById('swapBtn').addEventListener('click', swap);
  document.getElementById('sampleBtn').addEventListener('click', () => {
    input.value = sample;
    encode();
  });
  document.getElementById('clearBtn').addEventListener('click', () => {
    input.value = '';
    resetOutput();
    setCopyState('已清空', 'warn');
  });
  document.getElementById('copyInputBtn').addEventListener('click', () => copyText(input.value, '输入已复制'));
  document.getElementById('copyOutputBtn').addEventListener('click', () => copyText(output.textContent, '结果已复制'));
  document.getElementById('downloadBtn').addEventListener('click', downloadOutput);
  urlSafeToggle.addEventListener('change', () => {
    if (input.value.trim()) encode();
  });
  wrapToggle.addEventListener('change', () => {
    output.style.whiteSpace = wrapToggle.checked ? 'pre-wrap' : 'pre';
  });
  input.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      encode();
    }
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && event.shiftKey) {
      event.preventDefault();
      decode();
    }
  });

  input.value = sample;
  encode();
  setCopyState('准备就绪');
})();
