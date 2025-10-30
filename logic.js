const SIZE = 2500;

export function hashFunction(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % SIZE;
  }
  return hash;
}

export function hashFunction2(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 53 + key.charCodeAt(i)) % (SIZE - 1);
  }
  return 1 + hash;
}

export function isValidKey(key) {
  return /^[A-Z]\d{3}[A-Z]{2}$/.test(key);
}

export class HashTable {
  constructor(size = SIZE) {
    this.size = size;
    this.table = new Array(size);
    this.count = 0;
  }

  insert(key, value) {
    if (!isValidKey(key)) return false;

    const h1 = hashFunction(key);
    const h2 = hashFunction2(key);
    let index = h1;
    let i = 0;

    while (this.table[index] && i < this.size) {
      if (!this.table[index].deleted && this.table[index].key === key) {
        this.table[index].value = value; // обновление
        return true;
      }
      i++;
      index = (h1 + i * h2) % this.size;
    }

    if (this.count >= this.size) return false;

    if (this.table[index] && this.table[index].deleted) {
      this.table[index] = { key, value, deleted: false };
      return true;
    }

    this.table[index] = { key, value, deleted: false };
    this.count++;
    return true;
  }

  search(key) {
    const h1 = hashFunction(key);
    const h2 = hashFunction2(key);
    let index = h1;
    let i = 0;

    while (this.table[index] && i < this.size) {
      if (!this.table[index].deleted && this.table[index].key === key) {
        return this.table[index].value;
      }
      i++;
      index = (h1 + i * h2) % this.size;
    }
    return null;
  }

  remove(key) {
    const h1 = hashFunction(key);
    const h2 = hashFunction2(key);
    let index = h1;
    let i = 0;

    while (this.table[index] && i < this.size) {
      if (!this.table[index].deleted && this.table[index].key === key) {
        this.table[index].deleted = true;
        this.count--;
        return true;
      }
      i++;
      index = (h1 + i * h2) % this.size;
    }
    return false;
  }

  view() {
    console.table(
      this.table.map((cell, idx) => ({
        index: idx,
        key: cell?.deleted ? "[DELETED]" : cell?.key || null,
        value: cell?.deleted ? "[DELETED]" : cell?.value || null,
      }))
    );
  }
}
