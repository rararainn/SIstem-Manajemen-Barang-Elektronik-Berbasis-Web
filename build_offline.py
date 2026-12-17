"""Bangun ulang halaman source dan HTML mandiri; Node.js + matplotlib hanya saat build."""
from pathlib import Path
import base64, json, re, html, subprocess
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

root = Path(__file__).resolve().parent
source = root / 'laptop-js'
names = ['01_best_case.csv', '02_average_case.csv', '03_worst_case_insertion_sort.csv']
csv = {f'data/{name}':(source/'data'/name).read_text(encoding='utf-8') for name in names}
(source/'csv-bundle.js').write_text('// Salinan isi CSV lokal.\nconst CSV_BUNDLE = Object.freeze('+json.dumps(csv,ensure_ascii=False,indent=2)+');\n',encoding='utf-8')
results = json.loads(subprocess.check_output(['node','generate_snapshots.js'],cwd=source,text=True))
labels=['Best Case','Average Case','Worst Case']
descriptions=['Data sudah terurut (menaik)','Data acak','Data terbalik (menurun)']
plots=source/'plots';plots.mkdir(exist_ok=True)
escape=html.escape
def fmt(n): return f'{n:,.0f}'.replace(',','.')
def ms(v): return f'{v:,.3f}'.replace(',','_').replace('.',',').replace('_','.')
def render_case(i):
    r=results[i]; last=r['rows'][-1]
    fig,ax=plt.subplots(figsize=(8,4.6),dpi=150)
    n=[x['n'] for x in r['rows']]
    for j,(name,color) in enumerate([('Insertion Sort','#2563eb'),('Merge Sort','#15803d')]):
        ax.plot(n,[x['metrics'][j]['estimated'] for x in r['rows']],marker='o',label=name,color=color,linewidth=2)
    ax.set(xlabel='Ukuran data (n)',ylabel='Running time (ms)',title=labels[i],ylim=(0,None));ax.set_xticks(n);ax.grid(axis='y',alpha=.25)
    ax.legend(loc='upper center',ncol=2,frameon=False);fig.text(.5,.025,'Asumsi: 1000000 instruksi/detik',ha='center',fontsize=9)
    fig.tight_layout(rect=(0,.06,1,1));fig.savefig(plots/f'{i}.png');plt.close(fig)
    rows=''.join(f'<tr><td>{fmt(j+1)}</td><td>{escape(x["Company"])}</td><td>{escape(x["TypeName"])}</td><td>{x["Price"]:.2f}</td></tr>' for j,x in enumerate(r['sorted']))
    samples=''.join(f'<tr><td>{x["n"]}</td><td>{ms(x["metrics"][0]["estimated"])}</td><td>{ms(x["metrics"][1]["estimated"])}</td></tr>' for x in r['rows'])
    return f'''<details class="case-panel" data-case="{i}" name="cases">
      <summary><span>{labels[i]}<small>{descriptions[i]}</small></span></summary>
      <div class="case-body">
        <p class="case-status" role="status" aria-live="polite">Hasil estimasi tersimpan dari pengujian kode asli (belum dijalankan ulang di browser).</p>
        <div class="toolbar metric-controls">
          <label>Running time <select class="metric" disabled><option value="estimated">Estimasi T(n)</option><option value="measured">Waktu aktual</option></select></label>
          <button type="button" class="rerun" disabled>Jalankan ulang sorting</button>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Algoritma</th><th>Jumlah data</th><th>C(n)</th><th>Running time (ms)</th></tr></thead>
          <tbody><tr><td>Insertion Sort</td><td>{fmt(last["n"])}</td><td class="insertion-count">{fmt(last["metrics"][0]["comparisons"])}</td><td class="insertion-time">{ms(last["metrics"][0]["estimated"])}</td></tr>
          <tr><td>Merge Sort</td><td>{fmt(last["n"])}</td><td class="merge-count">{fmt(last["metrics"][1]["comparisons"])}</td><td class="merge-time">{ms(last["metrics"][1]["estimated"])}</td></tr></tbody>
        </table></div>
        <h3>Grafik Perbandingan Running Time</h3>
        <div class="chart-card">
          <img class="fallback-plot" src="plots/{i}.png" alt="Grafik estimasi {labels[i]}">
          <canvas hidden role="img" aria-label="Grafik perbandingan Insertion Sort dan Merge Sort"></canvas>
          <a class="save-chart" href="plots/{i}.png" download="{labels[i].replace(' ','-')}.png">Simpan grafik PNG</a>
          <details><summary>Lihat nilai pengujian per ukuran data</summary><table><thead><tr><th>n</th><th>Insertion (ms)</th><th>Merge (ms)</th></tr></thead><tbody class="sample-results">{samples}</tbody></table></details>
        </div>
        <p class="metric-note summary-note">Asumsi: 1000000 instruksi/detik. C_op Insertion Sort = 1 µs, Merge Sort = 2 µs.</p>
        <h3>Hasil Sorting Harga</h3>
        <label>Tampilkan: <select class="view-data" disabled><option value="sorted">Data setelah sorting</option><option value="input">Data sebelum sorting</option></select></label>
        <div class="table-wrap sorted-wrap"><table><thead><tr><th>No.</th><th>Company</th><th>TypeName</th><th>Price (€)</th></tr></thead><tbody class="sorted-rows">{rows}</tbody></table></div>
      </div>
    </details>'''

page=(source/'index.template.html').read_text(encoding='utf-8').replace('<!-- GENERATED_CASES -->','\n'.join(render_case(i) for i in [2,0,1]))
(source/'index.html').write_text(page,encoding='utf-8')
def inline_script(match):
    script=(source/match.group(1).split('?')[0]).read_text(encoding='utf-8')
    script=re.sub(r'</script',r'<\\/script',script,flags=re.I)
    return '<script>\n'+script+'\n</script>'
standalone=re.sub(r'<script src="([^"]+)"></script>',inline_script,page)
standalone=standalone.replace('</head>',"<script>globalThis.CSV_HTTP_PREFIX = 'laptop-js/';</script>\n</head>")
for name in ['flame.webp','laptop.webp','title.webp', 'plots/0.png','plots/1.png','plots/2.png']:
    mime='image/png' if name.endswith('.png') else 'image/webp'
    url=f'data:{mime};base64,'+base64.b64encode((source/name).read_bytes()).decode('ascii')
    standalone=standalone.replace(f'src="{name}"',f'src="{url}"').replace(f'href="{name}"',f'href="{url}"')
for name in ['index.html','Buka-Website.html']:
    (root/name).write_text(standalone,encoding='utf-8')
print('Generated root index.html, Buka-Website.html and laptop-js/index.html')
