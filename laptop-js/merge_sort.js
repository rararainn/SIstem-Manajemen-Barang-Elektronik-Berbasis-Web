
class MergeSort {
    Sort(data) {
        const temp = new Array(data.length);
        return mergeSort(data, temp, 0, data.length);
    }
}

function mergeSort(data, temp, left, right) {
    const n = right - left;

    if (n <= 1) {
        return 0;
    }

    const mid = left + (n - n % 2) / 2;

    let comparisons = mergeSort(data, temp, left, mid);
    comparisons += mergeSort(data, temp, mid, right);
    comparisons += merge(data, temp, left, mid, right);

    return comparisons;
}

function merge(data, temp, left, mid, right) {
    let i = left, j = mid, k = left;
    let comparisons = 0;

    while (i < mid && j < right) {
        comparisons++;

        if (data[i].Price <= data[j].Price) {
            temp[k++] = data[i++];
        } else {
            temp[k++] = data[j++];
        }
    }

    while (i < mid) {
        temp[k++] = data[i++];
    }

    while (j < right) {
        temp[k++] = data[j++];
    }

    for (let x = left; x < right; x++) {
        data[x] = temp[x];
    }

    return comparisons;
}
