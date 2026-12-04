export { constant, twoDigits };

// Makes a value a constant: freezes it deeply, and its type is that of its literal (like `as const`).
function constant<const T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const child of Object.values(value)) {
      constant(child);
    }

    Object.freeze(value);
  }

  return value;
}

// A number with at least two digits: `3` is `'03'`.
function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
