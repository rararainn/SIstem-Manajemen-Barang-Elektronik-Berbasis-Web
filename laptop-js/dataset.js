class Laptop {
  constructor(Company, TypeName, Price) {
    this.Company = Company.trim();
    this.TypeName = TypeName.trim();
    this.Price = Number(Price);
    if (!this.Company || !this.TypeName || !String(Price).trim() || !Number.isFinite(this.Price) || this.Price < 0) throw new Error('Data laptop tidak valid.');
  }
}

// Dataset ini terdiri dari tiga kolom; tanda kutip dan koma di dalam
// field CSV juga ditangani agar format CSV standar dapat dibaca.
function parseCSVRecords(text, delimiter = ',') {
  const records = [];
  let row = [], field = '', quoted = false;
  const addField = () => { row.push(field); field = ''; };
  const addRow = () => {
    addField();
    if (row.some(value => value.trim())) records.push(row);
    row = [];
  };
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && char === delimiter) addField();
    else if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && text[i + 1] === '\n') i++;
      addRow();
    } else field += char;
  }
  if (quoted) throw new Error('Tanda kutip CSV belum ditutup.');
  if (field !== '' || row.length) addRow();
  return records;
}

function parseCSV(text) {
  const records = parseCSVRecords(text);
  const header = records.shift();
  if (!header || header.length !== 3 ||
      header.map(x => x.trim().toLowerCase()).join(',') !== 'company,typename,price') {
    throw new Error('Header CSV harus Company,TypeName,Price.');
  }
  return records.map((fields, i) => {
    if (fields.length !== 3) throw new Error('CSV tidak valid pada baris ' + (i + 2));
    return new Laptop(...fields);
  });
}

// Unggah CSV milik pengguna: kolom boleh berurutan bebas dan punya kolom tambahan.
// Data tetap dalam urutan file asli. Harga wajib numerik.
const MAX_UPLOAD_ROWS = 5000;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function parseUploadedCSV(text) {
  // Deteksi delimiter menurut header, bukan isi harga atau teks yang dikutip.
  const candidates = [',', ';'];
  const normalize = name => name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  const aliases = [
    ['company', 'brand', 'merek'],
    ['typename', 'type', 'jenis'],
    ['price', 'priceeuro', 'priceeuros', 'priceeur', 'harga']
  ];
  let matched;
  for (const delimiter of candidates) {
    const records = parseCSVRecords(text, delimiter);
    if (!records.length) continue;
    const header = records[0].map(normalize);
    const indices = aliases.map(options => header.findIndex(name => options.includes(name)));
    if (indices.every(index => index >= 0)) {
      matched = { records, header, indices, delimiter };
      break;
    }
  }
  if (!matched) throw new Error('Header wajib berisi Company, TypeName, Price (atau Price_euros).');
  const { records, header, indices, delimiter } = matched;
  const body = records.slice(1);
  if (!body.length) throw new Error('CSV belum berisi baris data.');
  if (body.length > MAX_UPLOAD_ROWS) throw new Error('Maksimal ' + MAX_UPLOAD_ROWS.toLocaleString('id-ID') + ' baris data per pengujian agar browser tetap responsif.');
  return body.map((row, index) => {
    if (row.length !== header.length) throw new Error('Jumlah kolom berbeda pada baris data ke-' + (index + 1) + '.');
    const company = row[indices[0]];
    const type = row[indices[1]];
    let price = row[indices[2]].trim();
    // CSV Excel dengan pemisah titik koma sering memakai koma desimal.
    if (delimiter === ';' && /^\d+,\d+$/.test(price)) price = price.replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(price)) throw new Error('Harga harus angka nonnegatif pada baris data ke-' + (index + 1) + '.');
    try {
      return new Laptop(company, type, price);
    } catch (error) {
      throw new Error('Baris data ke-' + (index + 1) + ': ' + error.message);
    }
  });
}

async function readUploadedCSV(file) {
  if (!file || !/\.csv$/i.test(file.name)) throw new Error('Pilih file dengan ekstensi .csv.');
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('Ukuran file maksimal 10 MB.');
  return parseUploadedCSV(await file.text());
}

async function loadCSV(path) {
  // Prioritas CSV asli pada localhost, dengan cache dinonaktifkan.
  // Bila path salah dan server mengembalikan HTML, parsing juga ditangani.
  if (location.protocol !== 'file:') {
    const prefix = globalThis.CSV_HTTP_PREFIX || '';
    let timer;
    const controller = new AbortController();
    try {
      timer = setTimeout(() => controller.abort(), 2500);
      const response = await fetch(prefix + path, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = parseCSV(await response.text());
      if (!data.length) throw new Error('CSV kosong');
      return data;
    } catch (error) {
      console.warn('CSV tidak terbaca melalui server, menggunakan salinan lokal:', error);
    } finally {
      clearTimeout(timer);
    }
  }
  const text = CSV_BUNDLE[path];
  if (typeof text !== 'string') throw new Error('Dataset tidak ditemukan: ' + path);
  const data = parseCSV(text);
  if (!data.length) throw new Error('Dataset kosong: ' + path);
  return data;
}
