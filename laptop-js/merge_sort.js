class MergeSort {
    Sort(data) {
        const temp = new Array(data.length);
        mergeSort(data, temp, 0, data.length);
    }
}

function mergeSort(data, temp, left, right) {
    const n = right - left;

    if (n <= 1) {
        return;
    }

    const mid = left + (n - n % 2) / 2;

    mergeSort(data, temp, left, mid);
    mergeSort(data, temp, mid, right);
    merge(data, temp, left, mid, right);
}

function merge(data, temp, left, mid, right) {
    let i = left, j = mid, k = left;

    while (i < mid && j < right) {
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
}