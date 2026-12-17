// Kontrol native <details> membuka hasil segera, bahkan sebelum JavaScript siap.
// Pengujian live akan mengganti hasil cadangan setelah kedua algoritma selesai.
(function () {
  "use strict";
  const state = new Map();
  const uploads = new Map();
  const number = value => value.toLocaleString('id-ID');
  const time = (value, metric) => value.toLocaleString('id-ID', {
    minimumFractionDigits: metric === 'estimated' ? 3 : 6,
    maximumFractionDigits: metric === 'estimated' ? 3 : 6
  });

function niceMaximum(value) {
  if (value === 0) return 1;
  const target = value / 5;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 2.5, 5, 10].find(x => x * magnitude >= target) * magnitude;
  return step * 5;
}

function drawChart(canvas, result, metric) {
  const width = 640, height = 400, scale = 2;
  canvas.width = width * scale; canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height);
  const left = 85, right = 606, top = 76, bottom = 308;
  const max = niceMaximum(Math.max(...result.rows.flatMap(row => row.metrics.map(m => m[metric]))));
  const maxN = result.rows[result.rows.length - 1].n;
  const x = n => left + n/maxN*(right-left);
  const y = v => bottom - v/max*(bottom-top);
  ctx.fillStyle = '#24123d'; ctx.font = 'bold 17px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(result.name, width/2, 23, width-24);
  ctx.font = '13px Arial';
  ctx.fillText(metric === 'estimated' ? 'Uji T(n) (ms)' : 'Waktu eksekusi aktual (ms)', width/2, 45);
  ctx.lineWidth = 1; ctx.font = '12px Arial';
  for (let j = 0; j <= 5; j++) {
    const value = max*j/5;
    ctx.strokeStyle = '#e2dce8'; ctx.beginPath();
    ctx.moveTo(left,y(value)); ctx.lineTo(right,y(value)); ctx.stroke();
    ctx.fillStyle = '#4d4058'; ctx.textAlign = 'right';
    ctx.fillText(Number(value.toPrecision(5)).toLocaleString('id-ID', {maximumFractionDigits: 8}), left-9,y(value)+4);
  }
  ctx.strokeStyle = '#75657f'; ctx.beginPath();
  ctx.moveTo(left,top); ctx.lineTo(left,bottom); ctx.lineTo(right,bottom); ctx.stroke();
  ctx.textAlign = 'center';
  for (const row of result.rows) {
    const px = x(row.n);
    ctx.strokeStyle = '#75657f'; ctx.beginPath(); ctx.moveTo(px,bottom); ctx.lineTo(px,bottom+5); ctx.stroke();
    ctx.fillStyle = '#4d4058'; ctx.fillText(String(row.n), px, bottom+20);
  }
  ctx.fillStyle = '#24123d'; ctx.font = '13px Arial';
  ctx.fillText('Ukuran data (n)', (left+right)/2, 353);
  ctx.save(); ctx.translate(16,(top+bottom)/2); ctx.rotate(-Math.PI/2);
  ctx.fillText('Running time (ms)',0,0); ctx.restore();
  ALGORITHMS.forEach((algorithm, index) => {
    ctx.strokeStyle = algorithm.color; ctx.fillStyle = algorithm.color;
    ctx.lineWidth = 2.6; ctx.beginPath();
    result.rows.forEach((row,j) => {
      const px = x(row.n), py = y(row.metrics[index][metric]);
      if (j===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    });
    ctx.stroke();
    for (const row of result.rows) {
      ctx.beginPath(); ctx.arc(x(row.n),y(row.metrics[index][metric]),3.8,0,Math.PI*2); ctx.fill();
    }
    const lx = 155 + index*185;
    ctx.strokeStyle = algorithm.color; ctx.beginPath(); ctx.moveTo(lx,61); ctx.lineTo(lx+24,61); ctx.stroke();
    ctx.font = '12px Arial'; ctx.textAlign = 'left'; ctx.fillText(algorithm.name,lx+30,65);
  });
  if (metric === 'estimated') {
    ctx.fillStyle = '#625470'; ctx.font = '12px Arial'; ctx.textAlign = 'center';
    ctx.fillText('Asumsi: 1000000 instruksi/detik', width/2, 382);
  }
}


  function status(panel, message, error = false) {
    const node = panel.querySelector('.case-status');
    node.textContent = message;
    node.classList.toggle('error', error);
  }

  function renderTable(panel, items) {
    const body = panel.querySelector('.sorted-rows');
    const fragment = document.createDocumentFragment();
    items.forEach((item, index) => {
      const tr = document.createElement('tr');
      for (const value of [number(index + 1), item.Company, item.TypeName, item.Price.toFixed(2)]) {
        const td = document.createElement('td');
        td.textContent = value; tr.appendChild(td);
      }
      fragment.appendChild(tr);
    });
    body.replaceChildren(fragment);
  }

  function renderMetrics(panel, result, metric) {
    const last = result.rows[result.rows.length - 1];
    panel.querySelector('.insertion-count').textContent = number(last.metrics[0].comparisons);
    panel.querySelector('.merge-count').textContent = number(last.metrics[1].comparisons);
    panel.querySelector('.insertion-time').textContent = time(last.metrics[0][metric], metric);
    panel.querySelector('.merge-time').textContent = time(last.metrics[1][metric], metric);
    const canvas = panel.querySelector('canvas');
    drawChart(canvas, result, metric);
    const fallback = panel.querySelector('.fallback-plot');
    if (fallback) fallback.hidden = true;
    canvas.hidden = false;
    panel.querySelector('.save-chart').href = canvas.toDataURL('image/png');
    panel.querySelector('.save-chart').download = result.file.split('/').pop().replace(/\.csv$/i, '') + '-' + metric + '.png';
    panel.querySelector('.save-chart').hidden = false;
    panel.querySelectorAll('.dataset-count').forEach(cell => { cell.textContent = number(last.n); });
    panel.querySelector('.metric-note').textContent = metric === 'estimated'
      ? 'Asumsi: 1000000 instruksi/detik. C_op Insertion Sort = 1 µs, Merge Sort = 2 µs.'
      : 'Median 5 batch, masing-masing 20 eksekusi; waktu pembacaan CSV dan rendering tidak dihitung.';
    const body = panel.querySelector('.sample-results');
    const fragment = document.createDocumentFragment();
    for (const row of result.rows) {
      const tr = document.createElement('tr');
      for (const value of [number(row.n), time(row.metrics[0][metric], metric), time(row.metrics[1][metric], metric)]) {
        const td = document.createElement('td'); td.textContent = value; tr.appendChild(td);
      }
      fragment.appendChild(tr);
    }
    body.replaceChildren(fragment);
  }

  async function run(panel) {
    const custom = panel.dataset.case === 'custom';
    const uploaded = custom ? uploads.get(panel) : null;
    if (custom && !uploaded) return;
    const scenario = custom ? { name: 'Dataset CSV Sendiri', file: uploaded.name } : SCENARIOS[Number(panel.dataset.case)];
    let info = state.get(panel);
    if (info && info.busy) return;
    info = { busy: true, result: null };
    state.set(panel, info);
    const select = panel.querySelector('.metric');
    select.disabled = true;
    select.value = 'estimated';
    panel.querySelector('.view-data').disabled = true;
    panel.querySelector('.rerun').disabled = true;
    if (custom) panel.querySelector('.csv-input').disabled = true;
    status(panel, 'Memuat dataset dan menjalankan kedua algoritma…');
    try {
      const input = custom ? uploaded.data : await loadCSV(scenario.file);
      const result = await benchmarkScenario(input, n => status(panel, 'Sedang menguji n = ' + number(n) + '…'));
      info.result = { ...scenario, ...result, input };
      panel.querySelector('.view-data').value = 'sorted';
      renderTable(panel, result.sorted);
      renderMetrics(panel, info.result, 'estimated');
      panel.dataset.live = 'true';
      if (custom) panel.querySelector('.custom-results').hidden = false;
      status(panel, 'Sorting berhasil dijalankan ulang: ' + number(input.length) + ' data. Hasil kedua algoritma sama.');
      select.disabled = false;
      panel.querySelector('.view-data').disabled = false;
    } catch (error) {
      console.error(error);
      status(panel, 'Pengujian gagal: ' + error.message + (custom ? '' : '. Hasil uji tersimpan tetap dapat dilihat.'), true);
    } finally {
      info.busy = false;
      panel.querySelector('.rerun').disabled = false;
      if (custom) panel.querySelector('.csv-input').disabled = false;
    }
  }

  async function changeMetric(panel) {
    const info = state.get(panel);
    const metric = panel.querySelector('.metric').value;
    if (!info || !info.result || info.busy) return;
    if (metric === 'estimated' || info.result.rows.every(row => row.metrics.every(m => m.measured !== null))) {
      renderMetrics(panel, info.result, metric); return;
    }
    info.busy = true;
    const select = panel.querySelector('.metric');
    select.disabled = true; panel.querySelector('.rerun').disabled = true;
    const fileInput = panel.querySelector('.csv-input');
    if (fileInput) fileInput.disabled = true;
    try {
      await measureScenario(info.result.input, info.result.rows, n => status(panel, 'Mengukur waktu aktual n = ' + number(n) + '…'));
      renderMetrics(panel, info.result, metric);
      status(panel, 'Pengukuran waktu aktual berhasil.');
    } catch (error) {
      console.error(error);
      select.value = 'estimated';
      renderMetrics(panel, info.result, 'estimated');
      status(panel, 'Pengukuran waktu aktual gagal: ' + error.message, true);
    } finally {
      info.busy = false; select.disabled = false; panel.querySelector('.rerun').disabled = false;
      if (fileInput) fileInput.disabled = false;
    }
  }

  function initUpload(panel) {
    const fileInput = panel.querySelector('.csv-input');
    const fileLabel = panel.querySelector('.custom-file-label');
    const rerun = panel.querySelector('.rerun');
    let generation = 0;
    fileInput.disabled = false;
    rerun.disabled = true;
    fileInput.addEventListener('change', async () => {
      const current = ++generation;
      const file = fileInput.files && fileInput.files[0];
      uploads.delete(panel);
      state.delete(panel);
      delete panel.dataset.live;
      panel.querySelector('.custom-results').hidden = true;
      panel.querySelector('.metric').disabled = true;
      panel.querySelector('.view-data').disabled = true;
      rerun.disabled = true;
      fileLabel.hidden = true;
      if (!file) {
        status(panel, 'Pilih file CSV untuk memulai.');
        return;
      }
      status(panel, 'Membaca dan memeriksa format CSV…');
      try {
        const data = await readUploadedCSV(file);
        if (current !== generation) return;
        uploads.set(panel, { name: file.name, data });
        fileLabel.textContent = file.name + ' — ' + number(data.length) + ' baris data';
        fileLabel.hidden = false;
        status(panel, 'CSV siap. Klik Jalankan Sorting CSV untuk menguji kedua algoritma.');
        rerun.disabled = false;
      } catch (error) {
        if (current !== generation) return;
        status(panel, 'CSV tidak dapat dimuat: ' + error.message, true);
      }
    });
  }

  function init() {
    const panels = Array.from(document.querySelectorAll('details[data-case]'));
    if (!panels.length) throw new Error('Panel pengujian tidak ditemukan.');
    for (const panel of panels) {
      const custom = panel.dataset.case === 'custom';
      if (custom) initUpload(panel);
      else panel.querySelector('.rerun').disabled = false;
      panel.querySelector('.rerun').addEventListener('click', () => run(panel));
      panel.querySelector('.metric').addEventListener('change', () => changeMetric(panel));
      panel.querySelector('.view-data').addEventListener('change', () => {
        const info = state.get(panel);
        if (info && info.result) renderTable(panel, panel.querySelector('.view-data').value === 'input' ? info.result.input : info.result.sorted);
      });
      panel.addEventListener('toggle', () => {
        if (!panel.open) return;
        for (const other of panels) if (other !== panel && other.open) other.open = false;
        if (!custom) run(panel);
      });
      if (panel.open && !custom) run(panel);
    }
    document.getElementById('script-status').textContent = 'JavaScript aktif — klik skenario untuk menjalankan sorting.';
  }

  // Tidak mengandalkan event setelah load; script diletakkan di akhir body.
  try { init(); } catch (error) {
    console.error(error);
    document.getElementById('script-status').textContent = 'JavaScript gagal: ' + error.message + '. Hasil pengujian tersimpan tetap bisa dibuka.';
  }
})();
