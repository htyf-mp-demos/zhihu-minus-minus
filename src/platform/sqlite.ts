import {open, type NitroSQLiteConnection, type SQLiteValue, type Transaction} from 'react-native-nitro-sqlite';

export interface SQLiteDatabase {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T extends object>(sql: string, params?: SQLiteValue[]): Promise<T | null>;
  getAllAsync<T extends object>(sql: string, params?: SQLiteValue[]): Promise<T[]>;
  runAsync(sql: string, params?: SQLiteValue[]): Promise<void>;
  withTransactionAsync<T>(operation: () => Promise<T>): Promise<T>;
  closeAsync(): Promise<void>;
}

class DatabaseAdapter implements SQLiteDatabase {
  private transaction: Transaction | null = null;
  constructor(private connection: NitroSQLiteConnection) {}
  private executor() { return this.transaction ?? this.connection; }
  async execAsync(sql: string) {
    const statements = sql.replace(/--.*$/gm, '').split(';').map(value => value.trim()).filter(Boolean);
    for (const statement of statements) await this.executor().executeAsync(statement);
  }
  async getFirstAsync<T extends object>(sql: string, params: SQLiteValue[] = []) {
    const result = await this.executor().executeAsync(sql, params);
    return (result.rows.item(0) as T | undefined) ?? null;
  }
  async getAllAsync<T extends object>(sql: string, params: SQLiteValue[] = []) {
    const result = await this.executor().executeAsync(sql, params);
    return result.rows._array as T[];
  }
  async runAsync(sql: string, params: SQLiteValue[] = []) { await this.executor().executeAsync(sql, params); }
  async withTransactionAsync<T>(operation: () => Promise<T>) {
    return this.connection.transaction(async transaction => {
      this.transaction = transaction;
      try { return await operation(); } finally { this.transaction = null; }
    });
  }
  async closeAsync() { this.connection.close(); }
}

export async function openDatabaseAsync(name: string): Promise<SQLiteDatabase> {
  return new DatabaseAdapter(open({name}));
}
