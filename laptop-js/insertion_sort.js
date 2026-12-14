class InsertionSort {
    Sort(data) {
        for (let i = 1; i < data.length; i++) {
            const key = data[i];
            let j = i - 1;

            while (j >= 0 && data[j].Price > key.Price) {
                data[j + 1] = data[j];
                j--;
            }

            data[j + 1] = key;
        }
    }
}