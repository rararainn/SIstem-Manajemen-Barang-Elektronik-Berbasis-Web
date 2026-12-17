// Pengukuran dilakukan di luar algoritma asli.
const INSTRUCTIONS_PER_SECOND = 1000000;
const ALGORITHMS = [
  { name: 'Insertion Sort', create: () => new InsertionSort(), instructionsPerComparison: 1, color: '#2563eb' },
  { name: 'Merge Sort', create: () => new MergeSort(), instructionsPerComparison: 2, color: '#15803d' }
];
const SCENARIOS = [
  { name: 'Best Case', file: 'data/01_best_case.csv' },
  { name: 'Average Case', file: 'data/02_average_case.csv' },
  { name: 'Worst Case', file: 'data/03_worst_case_insertion_sort.csv' }
];

// Operasi dasar kedua algoritma membandingkan tepat dua properti Price.
// Getter hanya dipakai di pengujian C(n), bukan saat mengukur waktu aktual.
function countComparisons(strategy, input) {
  let priceReads = 0;
  const data = input.map(laptop => {
    const price = laptop.Price;
    return { Company: laptop.Company, TypeName: laptop.TypeName,
      get Price() { priceReads++; return price; } };
  });
  strategy.Sort(data);
  return priceReads / 2;
}

function estimatedMs(comparisons, instructionsPerComparison) {
  const Cop = instructionsPerComparison / INSTRUCTIONS_PER_SECOND; // detik/operasi dasar
  return comparisons * Cop * 1000; // milidetik
}

// Median dari 5 batch, setiap batch 20 kali sorting data asli.
// Penyalinan input dan pembuatan strategi di luar interval pengukuran.
function measureMs(algorithm, input) {
  const strategy = algorithm.create();
  for (let i = 0; i < 3; i++) strategy.Sort(input.slice());
  const times = [];
  for (let batch = 0; batch < 5; batch++) {
    const copies = Array.from({ length: 20 }, () => input.slice());
    const start = performance.now();
    for (const copy of copies) strategy.Sort(copy);
    times.push((performance.now() - start) / copies.length);
  }
  times.sort((a, b) => a - b);
  return times[2];
}

function getSizes(total) {
  if (total <= 200) return [...new Set([1, 2, 3, 4].map(part => Math.ceil(total * part / 4)))];
  return [...new Set([100, 200, 400, 600, 800, 1000, total].filter(n => n <= total))].sort((a,b) => a-b);
}

async function benchmarkScenario(data, onProgress = () => {}, includeMeasured = false) {
  const rows = [];
  for (const n of getSizes(data.length)) {
    onProgress(n);
    await new Promise(resolve => setTimeout(resolve, 0));
    const input = data.slice(0, n);
    const metrics = ALGORITHMS.map(algorithm => {
      const comparisons = countComparisons(algorithm.create(), input);
      return { comparisons, estimated: estimatedMs(comparisons, algorithm.instructionsPerComparison),
        measured: includeMeasured ? measureMs(algorithm, input) : null };
    });
    rows.push({ n, metrics });
  }
  const sorted = ALGORITHMS.map(algorithm => {
    const copy = data.slice();
    algorithm.create().Sort(copy);
    return copy;
  });
  for (let i = 0; i < data.length; i++) {
    if ((i > 0 && sorted[0][i - 1].Price > sorted[0][i].Price) ||
      sorted[0][i] !== sorted[1][i]) {
      throw new Error('Hasil kedua algoritma tidak sama atau belum terurut.');
    }
  }
  return { rows, sorted: sorted[0] };
}

// Waktu aktual hanya diukur ketika mode stopwatch dipilih.
async function measureScenario(data, rows, onProgress = () => {}) {
  for (const row of rows) {
    onProgress(row.n);
    await new Promise(resolve => setTimeout(resolve, 0));
    const input = data.slice(0, row.n);
    row.metrics.forEach((metric, i) => {
      metric.measured = measureMs(ALGORITHMS[i], input);
    });
  }
}
