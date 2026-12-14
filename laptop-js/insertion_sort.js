class InsertionSort {
  Sort(data) {
    let comparisons = 0;
    for (let i = 1; i < data.length; i++) {
      const key = data[i];
      let j = i - 1;
      while (j >= 0) {
        comparisons++;
        if (data[j].Price <= key.Price) break;
        data[j + 1] = data[j];
        j--;
      }
      data[j + 1] = key;
    }
    return comparisons;
  }
}
