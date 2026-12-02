import { SQLiteDatabase } from 'expo-sqlite';

export type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
};

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
}

export async function addExpense(
  db: SQLiteDatabase,
  title: string,
  amount: number,
  category: string
) {
  const date = new Date().toISOString().split('T')[0];

  const result = await db.runAsync(
    'INSERT INTO expenses (title, amount, category, date) VALUES (?, ?, ?, ?)',
    [title, amount, category, date]
  );

  return result.lastInsertRowId;
}

export async function updateExpense(
  db: SQLiteDatabase,
  id: number,
  title: string,
  amount: number,
  category: string
) {
  await db.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, category = ? WHERE id = ?',
    [title, amount, category, id]
  );
}

export async function deleteExpense(
  db: SQLiteDatabase,
  id: number
) {
  await db.runAsync(
    'DELETE FROM expenses WHERE id = ?',
    [id]
  );
}

export async function getFilteredExpenses(
  db: SQLiteDatabase,
  category: string,
  searchQuery: string
) {
  let sql = `
    SELECT *
    FROM expenses
    WHERE title LIKE ?
  `;

  const params: (string | number)[] = [`%${searchQuery}%`];

  if (category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }

  sql += ' ORDER BY id DESC';

  return await db.getAllAsync<Expense>(sql, params);
}

export async function getFilteredTotal(
  db: SQLiteDatabase,
  category: string,
  searchQuery: string
) {
  let sql = `
    SELECT SUM(amount) AS total
    FROM expenses
    WHERE title LIKE ?
  `;

  const params: (string | number)[] = [`%${searchQuery}%`];

  if (category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }

  const result = await db.getFirstAsync<{ total: number | null }>(
    sql,
    params
  );

  return result?.total ?? 0;
}