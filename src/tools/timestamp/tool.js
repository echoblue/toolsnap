// 时间戳转换工具。仅操作本页面 DOM。
(function () {
  const tsInput = document.getElementById('tsInput');
  const tsOutput = document.getElementById('tsOutput');
  const tsError = document.getElementById('tsError');
  const tsState = document.getElementById('tsState');
  const tsUnit = document.getElementById('tsUnit');
  const tzSelect = document.getElementById('tzSelect');
  const copyState = document.getElementById('copyState');

  const dateInput = document.getElementById('dateInput');
  const dateTextInput = document.getElementById('dateTextInput');
  const dateOutput = document.getElementById('dateOutput');
  const dateError = document.getElementById('dateError');
  const dateState = document.getElementById('dateState');

  const liveSec = document.getElementById('liveSec');
  const liveMs = document.getElementById('liveMs');
  const liveLocal = document.getElementById('liveLocal');
  const liveUtc = document.getElementById('liveUtc');

  function setStatus(el, text, tone = 'warn') {
    el.className = 'status ' + tone;
    el.textContent = text;
  }

  function setCopyState(text, tone = '') {
    copyState.className = 'status' + (tone ? ' ' + tone : '');
    copyState.textContent = text;
  }

  function showError(box, message) {
    box.textContent = message;
    box.classList.add('show');
  }

  function clearError(box) {
    box.textContent = '';
    box.classList.remove('show');
  }

  function useUtc() {
    return tzSelect.value === 'utc';
  }

  function pad(n, len = 2) {
    return String(n).padStart(len, '0');
  }

  function formatParts(date, utc) {
    const y = utc ? date.getUTCFullYear() : date.getFullYear();
    const m = utc ? date.getUTCMonth() + 1 : date.getMonth() + 1;
    const d = utc ? date.getUTCDate() : date.getDate();
    const hh = utc ? date.getUTCHours() : date.getHours();
    const mm = utc ? date.getUTCMinutes() : date.getMinutes();
    const ss = utc ? date.getUTCSeconds() : date.getSeconds();
    const ms = utc ? date.getUTCMilliseconds() : date.getMilliseconds();
    return {
      date: y + '-' + pad(m) + '-' + pad(d),
      time: pad(hh) + ':' + pad(mm) + ':' + pad(ss),
      ms: pad(ms, 3),
      iso: date.toISOString(),
      display: y + '-' + pad(m) + '-' + pad(d) + ' ' + pad(hh) + ':' + pad(mm) + ':' + pad(ss) + '.' + pad(ms, 3)
    };
  }

  function detectUnit(raw) {
    const unit = tsUnit.value;
    if (unit === 's' || unit === 'ms') return unit;
    const intPart = String(raw).split('.')[0].replace(/^-/, '');
    if (intPart.length >= 13) return 'ms';
    if (intPart.length <= 10) return 's';
    return 'ms';
  }

  function parseTimestamp(raw) {
    const text = String(raw).trim();
    if (!text) throw new Error('请输入时间戳。');
    if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error('时间戳格式无效，请输入数字。');
    const num = Number(text);
    if (!Number.isFinite(num)) throw new Error('时间戳数值无效。');
    const unit = detectUnit(text);
    const ms = unit === 's' ? Math.round(num * 1000) : Math.round(num);
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) throw new Error('无法解析该时间戳。');
    return { date, unit, ms };
  }

  function renderTsResult() {
    clearError(tsError);
    const raw = tsInput.value.trim();
    if (!raw) {
      tsOutput.textContent = '转换结果会显示在这里。';
      setStatus(tsState, '等待输入时间戳', 'warn');
      return;
    }
    try {
      const { date, unit, ms } = parseTimestamp(raw);
      const utc = useUtc();
      const local = formatParts(date, false);
      const asUtc = formatParts(date, true);
      const focus = utc ? asUtc : local;
      tsOutput.textContent = [
        '识别单位：' + (unit === 's' ? '秒' : '毫秒'),
        '毫秒时间戳：' + ms,
        '秒时间戳：' + Math.floor(ms / 1000),
        '',
        '本地时间：' + local.display,
        'UTC 时间：' + asUtc.display,
        'ISO 8601：' + asUtc.iso,
        '',
        '当前展示（' + (utc ? 'UTC' : '本地') + '）：' + focus.display
      ].join('\n');
      setStatus(tsState, '转换成功', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      tsOutput.textContent = message;
      showError(tsError, message);
      setStatus(tsState, '转换失败', 'bad');
    }
  }

  function toDatetimeLocalValue(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) +
      'T' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
  }

  function parseDateInput() {
    const text = dateTextInput.value.trim();
    if (text) {
      let normalized = text.replace(/\//g, '-');
      if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(:\d{2})?$/.test(normalized)) {
        normalized = normalized.replace(' ', 'T');
      }
      if (useUtc() && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(normalized)) {
        normalized += 'Z';
      }
      const date = new Date(normalized);
      if (Number.isNaN(date.getTime())) throw new Error('日期文本无法解析，请使用 YYYY-MM-DD HH:mm:ss。');
      return date;
    }
    const localVal = dateInput.value;
    if (!localVal) throw new Error('请选择日期时间或输入文本。');
    if (useUtc()) {
      const m = localVal.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
      if (!m) throw new Error('日期选择器值无效。');
      return new Date(Date.UTC(
        Number(m[1]), Number(m[2]) - 1, Number(m[3]),
        Number(m[4]), Number(m[5]), Number(m[6] || 0)
      ));
    }
    const date = new Date(localVal);
    if (Number.isNaN(date.getTime())) throw new Error('日期选择器值无效。');
    return date;
  }

  function renderDateResult() {
    clearError(dateError);
    try {
      const date = parseDateInput();
      const ms = date.getTime();
      const local = formatParts(date, false);
      const asUtc = formatParts(date, true);
      dateOutput.textContent = [
        '秒时间戳：' + Math.floor(ms / 1000),
        '毫秒时间戳：' + ms,
        '',
        '本地时间：' + local.display,
        'UTC 时间：' + asUtc.display,
        'ISO 8601：' + asUtc.iso
      ].join('\n');
      setStatus(dateState, '转换成功', 'good');
    } catch (err) {
      const message = err && err.message ? err.message : String(err);
      if (message.indexOf('请选择') === 0 || message.indexOf('请输入') === 0) {
        dateOutput.textContent = '转换结果会显示在这里。';
        setStatus(dateState, '等待输入日期', 'warn');
        return;
      }
      dateOutput.textContent = message;
      showError(dateError, message);
      setStatus(dateState, '转换失败', 'bad');
    }
  }

  function fillNowTs() {
    const now = Date.now();
    tsInput.value = String(Math.floor(now / 1000));
    renderTsResult();
  }

  function fillNowDate() {
    const now = new Date();
    dateInput.value = toDatetimeLocalValue(now);
    dateTextInput.value = '';
    renderDateResult();
  }

  async function copyText(text, okText) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(okText, 'good');
    } catch {
      setCopyState('复制失败', 'bad');
    }
  }

  function tickLive() {
    const now = new Date();
    const ms = now.getTime();
    liveSec.textContent = String(Math.floor(ms / 1000));
    liveMs.textContent = String(ms);
    liveLocal.textContent = formatParts(now, false).display;
    liveUtc.textContent = formatParts(now, true).display;
  }

  document.getElementById('tsToDateBtn').addEventListener('click', renderTsResult);
  document.getElementById('nowTsBtn').addEventListener('click', fillNowTs);
  document.getElementById('clearTsBtn').addEventListener('click', () => {
    tsInput.value = '';
    tsOutput.textContent = '转换结果会显示在这里。';
    clearError(tsError);
    setStatus(tsState, '等待输入时间戳', 'warn');
    setCopyState('已清空', 'warn');
  });
  document.getElementById('copyTsResultBtn').addEventListener('click', () => copyText(tsOutput.textContent, '结果已复制'));

  document.getElementById('dateToTsBtn').addEventListener('click', renderDateResult);
  document.getElementById('nowDateBtn').addEventListener('click', fillNowDate);
  document.getElementById('clearDateBtn').addEventListener('click', () => {
    dateInput.value = '';
    dateTextInput.value = '';
    dateOutput.textContent = '转换结果会显示在这里。';
    clearError(dateError);
    setStatus(dateState, '等待输入日期', 'warn');
    setCopyState('已清空', 'warn');
  });
  document.getElementById('copyDateResultBtn').addEventListener('click', () => copyText(dateOutput.textContent, '结果已复制'));

  tsUnit.addEventListener('change', renderTsResult);
  tzSelect.addEventListener('change', () => {
    if (tsInput.value.trim()) renderTsResult();
    if (dateInput.value || dateTextInput.value.trim()) renderDateResult();
  });
  tsInput.addEventListener('input', () => {
    window.clearTimeout(window.__tsTimer);
    window.__tsTimer = window.setTimeout(renderTsResult, 120);
  });
  dateInput.addEventListener('change', renderDateResult);
  dateTextInput.addEventListener('input', () => {
    window.clearTimeout(window.__dateTimer);
    window.__dateTimer = window.setTimeout(renderDateResult, 120);
  });

  fillNowTs();
  fillNowDate();
  tickLive();
  window.setInterval(tickLive, 1000);
  setCopyState('准备就绪');
})();
