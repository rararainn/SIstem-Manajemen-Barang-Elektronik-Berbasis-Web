class MergeSort {
  Sort(data) {
    const temp = new Array(data.length);
    return mergeSort(data, temp, 0, data.length);
  }
}
function mergeSort(data, temp, left, right) {
  if (right - left <= 1) return 0;
  const mid = left + Math.floor((right - left) / 2);
  let comparisons = mergeSort(data, temp, left, mid);
  comparisons += mergeSort(data, temp, mid, right);
  comparisons += merge(data, temp, left, mid, right);
  return comparisons;
}
function merge(data, temp, left, mid, right) {
  let i = left, j = mid, k = left, comparisons = 0;
  while (i < mid && j < right) {
    comparisons++;
    if (data[i].Price <= data[j].Price) temp[k++] = data[i++];
    else temp[k++] = data[j++];
  }
  while (i < mid) temp[k++] = data[i++];
  while (j < right) temp[k++] = data[j++];
  for (let k = left; k < right; k++) data[k] = temp[k];
  return comparisons;
}
