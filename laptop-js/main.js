
const inputRows = document.getElementById('inputRows');
const result = document.getElementById('result');

function updateCount() {
    document.getElementById('count').textContent =
        inputRows.rows.length;
}

function resetResult() {
    result.textContent = 'Belum ada hasil pengurutan.';
}

function addRow(laptop = {
    Company: '',
    TypeName: '',
    Price: ''
}) {
    const row = inputRows.insertRow();

    for (const field of ['Company', 'TypeName', 'Price']) {
        const input = document.createElement('input');

        input.type = field === 'Price' ? 'number' : 'text';

        if (field === 'Price') {
            input.step = 'any';
            input.min = '0';
        }

        input.value = laptop[field];
        input.addEventListener('input', resetResult);

        row.insertCell().append(input);
    }

    updateCount();
    resetResult();
}

function pasteToTable() {
    try {
        const data = parseTXT(
            document.getElementById('paste').value
        );

        if (!data.length) {
            throw new Error('Masukkan data terlebih dahulu.');
        }

        inputRows.replaceChildren();

        for (const laptop of data) {
            addRow(laptop);
        }

        updateCount();
        resetResult();

    } catch (error) {
        alert(error.message);
    }
}

function clearTable() {
    inputRows.replaceChildren();
    document.getElementById('paste').value = '';

    updateCount();
    resetResult();
}

function countComparisons(strategy, input) {
    let priceReads = 0;

    const data = input.map(laptop => {
        const price = laptop.Price;

        return {
            Company: laptop.Company,
            TypeName: laptop.TypeName,

            get Price() {
                priceReads++;
                return price;
            }
        };
    });

    strategy.Sort(data);

    return priceReads / 2;
}

function runSort(algorithm) {
    try {
        const data = Array.from(
            inputRows.rows,
            row => new Laptop(
                ...Array.from(
                    row.querySelectorAll('input'),
                    input => input.value
                )
            )
        );

        if (!data.length) {
            throw new Error('Masukkan data terlebih dahulu.');
        }

        const strategy = algorithm === 'insertion'
            ? new InsertionSort()
            : new MergeSort();

        const input = data.slice();

        const start = performance.now();

        strategy.Sort(data);

        const elapsed = performance.now() - start;

        const comparisons = countComparisons(strategy, input);

        result.replaceChildren();

        for (const text of [
            `Algoritma: ${algorithm === 'insertion'
                ? 'Insertion Sort'
                : 'Merge Sort'}`,

            `Jumlah data: ${data.length}`,

            `Jumlah perbandingan: ${comparisons}`,

            `Waktu eksekusi: ${elapsed.toFixed(6)} ms`
        ]) {
            const p = document.createElement('p');
            p.textContent = text;
            result.append(p);
        }

        const table = document.createElement('table');

        const header = table.createTHead().insertRow();

        for (const label of ['Company', 'TypeName', 'Price (€)']) {
            const th = document.createElement('th');
            th.textContent = label;
            header.append(th);
        }

        const body = table.createTBody();

        for (const laptop of data) {
            const row = body.insertRow();

            for (const value of [
                laptop.Company,
                laptop.TypeName,
                laptop.Price.toFixed(2)
            ]) {
                row.insertCell().textContent = value;
            }
        }

        result.append(table);

    } catch (error) {
        alert(error.message);
    }
}
