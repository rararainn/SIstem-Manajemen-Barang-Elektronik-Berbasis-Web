class Laptop {
  constructor(Company, TypeName, Price) {
    this.Company = Company.trim();
    this.TypeName = TypeName.trim();
    this.Price = Number(Price);
    if (!this.Company || !this.TypeName || !String(Price).trim() || !Number.isFinite(this.Price) || this.Price < 0) throw new Error('Data laptop tidak valid.');
  }
}
function parseTXT(text) {
  const rows = [];
  for (const line of text.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const fields = line.includes('\t') ? line.split('\t') : line.includes(',') ? line.split(',') : line.trim().split(/\s{2,}/);
    if (fields.length !== 3) throw new Error('Format data harus Company, TypeName, Price: ' + line);
    if (fields[0].trim().toLowerCase() === 'company' && fields[1].trim().toLowerCase() === 'typename') continue;
    rows.push(new Laptop(...fields));
  }
  return rows;
}
