function normalizeRow(row) {
  if (!row) return null;
  const out = {};
  for (const [key, value] of Object.entries(row)) out[key] = value;
  return out;
}

export function createSqliteAdapter(database) {
  return {
    async all(sql, params = []) {
      return database.prepare(sql).all(...params).map(normalizeRow);
    },
    async first(sql, params = []) {
      return normalizeRow(database.prepare(sql).get(...params) || null);
    },
    async run(sql, params = []) {
      const result = database.prepare(sql).run(...params);
      return { changes: result.changes };
    },
    async exec(sql) {
      database.exec(sql);
    },
  };
}

export function createD1Adapter(d1) {
  return {
    async all(sql, params = []) {
      const result = await d1.prepare(sql).bind(...params).all();
      return (result.results || []).map(normalizeRow);
    },
    async first(sql, params = []) {
      return normalizeRow(await d1.prepare(sql).bind(...params).first());
    },
    async run(sql, params = []) {
      const result = await d1.prepare(sql).bind(...params).run();
      return { changes: result.meta?.changes || 0 };
    },
    async exec(sql) {
      await d1.exec(sql);
    },
  };
}

export function createMemoryMedia() {
  const objects = new Map();
  return {
    async put(key, bytes, contentType) {
      objects.set(key, { bytes: Buffer.from(bytes), contentType });
    },
    async get(key) {
      return objects.get(key) || null;
    },
  };
}

export function createR2Media(bucket) {
  return {
    async put(key, bytes, contentType) {
      await bucket.put(key, bytes, { httpMetadata: { contentType } });
    },
    async get(key) {
      const object = await bucket.get(key);
      if (!object) return null;
      return {
        bytes: Buffer.from(await object.arrayBuffer()),
        contentType: object.httpMetadata?.contentType || 'application/octet-stream',
      };
    },
  };
}
