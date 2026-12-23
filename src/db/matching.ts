// Translate a selection into readable SQL using only the fixed simulator choices.
export function matchingSQL(unit: number, settings: string): string {
  const [a, b, c, d] = Array.from(settings, Number)
  if (unit === 1) {
    const tests = [
      ['', "status = 'paid'", "status = 'open'"][a],
      ['', 'total >= 20', 'total >= 40', 'total IS NULL'][b],
    ].filter(Boolean)
    return (
      [
        '-- Filter first, then resolve ties by ID',
        'SELECT id, customer_id, total, status FROM orders',
        tests.length ? 'WHERE ' + tests.join(' AND ') : '',
        'ORDER BY ' + ['id', 'total DESC NULLS LAST, id', 'total ASC NULLS LAST, id'][c],
        d ? 'LIMIT ' + d : '',
      ]
        .filter(Boolean)
        .join('\n') + ';'
    )
  }
  if (unit === 2) {
    const left = c ? '(SELECT * FROM customers WHERE id = ' + (c === 1 ? 1 : 4) + ')' : 'customers'
    const paid = "o.status = 'paid'"
    const join = ['INNER', 'LEFT', 'FULL', 'CROSS'][a]
    const right = a === 3 && b === 1 ? "(SELECT * FROM orders WHERE status = 'paid')" : 'orders'
    return (
      [
        '-- Show each pair or project unique names',
        d ? 'SELECT DISTINCT c.name' : 'SELECT c.name, o.id, o.status',
        'FROM ' + left + ' AS c',
        join + ' JOIN ' + right + ' AS o',
        a === 3 ? '' : '  ON c.id = o.customer_id' + (b === 1 ? ' AND ' + paid : ''),
        b === 2 ? 'WHERE ' + paid : '',
      ]
        .filter(Boolean)
        .join('\n') + ';'
    )
  }
  if (unit === 3) {
    const group = ["'Shop'", "COALESCE(c.name, 'Guest')", 'o.status'][a]
    const source =
      [
        'WITH receipts AS (',
        '  SELECT ' + group + ' AS bucket, o.id, o.total',
        '  FROM orders AS o',
        a === 1 ? '  LEFT JOIN customers AS c ON c.id = o.customer_id' : '',
        c ? "  WHERE o.status = 'paid'" : '',
      ]
        .filter(Boolean)
        .join('\n') + '\n)'
    if (b !== 3)
      return (
        source +
        '\nSELECT bucket, ' +
        ['COUNT(*)', 'COUNT(total)', 'SUM(total)'][b] +
        ' AS measure\nFROM receipts GROUP BY bucket\nHAVING COUNT(*) >= ' +
        (d + 1) +
        '; -- Keep eligible groups'
      )
    return (
      source +
      ', sized AS (\n  SELECT *, COUNT(*) OVER (PARTITION BY bucket) AS n\n  FROM receipts\n)\nSELECT bucket, id, SUM(total) OVER (\n  PARTITION BY bucket ORDER BY id\n  ROWS UNBOUNDED PRECEDING\n) AS balance\nFROM sized WHERE n >= ' +
      (d + 1) +
      ' -- Keep the entire group\nORDER BY bucket, id;'
    )
  }
  return ''
}
