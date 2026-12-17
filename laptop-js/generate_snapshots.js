// Membuat hasil estimasi cadangan dengan menjalankan kode sorting asli pada CSV.
// Dipakai saat build website, tidak diperlukan oleh browser.
const fs = require('fs');
const vm = require('vm');
const context = vm.createContext({ performance, console, setTimeout });
for (const filename of ['dataset.js', 'insertion_sort.js', 'merge_sort.js', 'benchmark.js']) {
  vm.runInContext(fs.readFileSync(filename, 'utf8'), context, { filename });
}
(async () => {
  const paths = [
    'data/01_best_case.csv',
    'data/02_average_case.csv',
    'data/03_worst_case_insertion_sort.csv'
  ];
  const results = [];
  for (const file of paths) {
    context.csv = fs.readFileSync(file, 'utf8');
    const result = await vm.runInContext('benchmarkScenario(parseCSV(csv), () => {}, false)', context);
    results.push(result);
  }
  process.stdout.write(JSON.stringify(results));
})();
