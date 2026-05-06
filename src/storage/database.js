import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const isWeb = Platform.OS === 'web';

const WEB_KEYS = {
  checkins: '@wc_checkins',
  goals: '@wc_goals',
  bookmarks: '@wc_bookmarks',
  preferences: '@wc_preferences',
};

async function webGetArray(key) {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : [];
}

async function webSetArray(key, arr) {
  await AsyncStorage.setItem(key, JSON.stringify(arr));
}

async function webGetObj(key) {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : {};
}

async function webSetObj(key, obj) {
  await AsyncStorage.setItem(key, JSON.stringify(obj));
}

let db = null;

async function getNativeDb() {
  if (db) return db;
  const { SQLite } = require('./sqliteProvider');
  db = await SQLite.openDatabaseAsync('wellcare.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS daily_checkins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE NOT NULL,
      mood INTEGER NOT NULL CHECK(mood >= 1 AND mood <= 5),
      energy INTEGER NOT NULL CHECK(energy >= 1 AND energy <= 5),
      note TEXT,
      tags TEXT,
      prompt_question TEXT,
      prompt_answer TEXT,
      goal_completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS micro_goals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      is_custom INTEGER DEFAULT 0,
      completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS resource_bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resource_id TEXT NOT NULL UNIQUE,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS preferences (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  const migrations = [
    "ALTER TABLE daily_checkins ADD COLUMN updated_at TEXT",
    "ALTER TABLE micro_goals ADD COLUMN uuid TEXT",
    "ALTER TABLE micro_goals ADD COLUMN updated_at TEXT",
  ];
  for (const stmt of migrations) {
    try { await db.execAsync(stmt); } catch (e) { }
  }
  return db;
}

export async function getDatabase() {
  if (isWeb) return null;
  return getNativeDb();
}

export async function saveCheckIn(data) {
  const { date, mood, energy, note, tags, promptQuestion, promptAnswer, goalCompleted } = data;

  const nowIso = new Date().toISOString();

  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.checkins);
    const idx = all.findIndex((c) => c.date === date);
    const entry = {
      id: idx >= 0 ? all[idx].id : Date.now(),
      date, mood, energy,
      note: note || null,
      tags: tags || null,
      prompt_question: promptQuestion || null,
      prompt_answer: promptAnswer || null,
      goal_completed: goalCompleted ? 1 : 0,
      created_at: idx >= 0 ? (all[idx].created_at || nowIso) : nowIso,
      updated_at: nowIso,
    };
    if (idx >= 0) all[idx] = entry;
    else all.push(entry);
    await webSetArray(WEB_KEYS.checkins, all);
    return;
  }

  const ndb = await getNativeDb();
  await ndb.runAsync(
    `INSERT OR REPLACE INTO daily_checkins
       (date, mood, energy, note, tags, prompt_question, prompt_answer, goal_completed, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [date, mood, energy, note || null, tags || null, promptQuestion || null, promptAnswer || null, goalCompleted ? 1 : 0, nowIso]
  );
}

export async function getCheckIn(date) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.checkins);
    return all.find((c) => c.date === date) || null;
  }
  const ndb = await getNativeDb();
  return ndb.getFirstAsync('SELECT * FROM daily_checkins WHERE date = ?', [date]);
}

export async function getCheckIns(startDate, endDate) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.checkins);
    return all.filter((c) => c.date >= startDate && c.date <= endDate).sort((a, b) => a.date.localeCompare(b.date));
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync(
    'SELECT * FROM daily_checkins WHERE date >= ? AND date <= ? ORDER BY date ASC',
    [startDate, endDate]
  );
}

export async function getAllCheckIns() {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.checkins);
    return all.sort((a, b) => b.date.localeCompare(a.date));
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync('SELECT * FROM daily_checkins ORDER BY date DESC');
}

export async function getStreak() {
  let rows;
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.checkins);
    rows = all.sort((a, b) => b.date.localeCompare(a.date));
  } else {
    const ndb = await getNativeDb();
    rows = await ndb.getAllAsync('SELECT date FROM daily_checkins ORDER BY date DESC');
  }

  if (!rows || rows.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < rows.length; i++) {
    const checkDate = new Date(rows[i].date + 'T00:00:00');
    const expectedDate = new Date(today);
    expectedDate.setDate(expectedDate.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    if (checkDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else if (i === 0) {
      expectedDate.setDate(expectedDate.getDate() - 1);
      if (checkDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else break;
    } else break;
  }
  return streak;
}

let goalIdCounter = Date.now();

export async function saveGoal(data) {
  const { date, title, isCustom, uuid } = data;
  const nowIso = new Date().toISOString();

  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    const id = ++goalIdCounter;
    all.push({
      id,
      uuid: uuid || null,
      date,
      title,
      is_custom: isCustom ? 1 : 0,
      completed: 0,
      created_at: nowIso,
      updated_at: nowIso,
    });
    await webSetArray(WEB_KEYS.goals, all);
    return { id };
  }

  const ndb = await getNativeDb();
  const result = await ndb.runAsync(
    'INSERT INTO micro_goals (uuid, date, title, is_custom, updated_at) VALUES (?, ?, ?, ?, ?)',
    [uuid || null, date, title, isCustom ? 1 : 0, nowIso]
  );
  return { id: result.lastInsertRowId };
}

export async function getGoalsForDate(date) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    return all.filter((g) => g.date === date);
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync('SELECT * FROM micro_goals WHERE date = ?', [date]);
}

export async function getGoalById(id) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    return all.find((g) => g.id === id) || null;
  }
  const ndb = await getNativeDb();
  return ndb.getFirstAsync('SELECT * FROM micro_goals WHERE id = ?', [id]);
}

export async function setGoalUuid(id, uuid) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    const g = all.find((g) => g.id === id);
    if (g) g.uuid = uuid;
    await webSetArray(WEB_KEYS.goals, all);
    return;
  }
  const ndb = await getNativeDb();
  await ndb.runAsync('UPDATE micro_goals SET uuid = ? WHERE id = ?', [uuid, id]);
}

export async function toggleGoalComplete(id, completed) {
  const nowIso = new Date().toISOString();
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    const g = all.find((g) => g.id === id);
    if (g) {
      g.completed = completed ? 1 : 0;
      g.updated_at = nowIso;
    }
    await webSetArray(WEB_KEYS.goals, all);
    return;
  }
  const ndb = await getNativeDb();
  await ndb.runAsync(
    'UPDATE micro_goals SET completed = ?, updated_at = ? WHERE id = ?',
    [completed ? 1 : 0, nowIso, id]
  );
}

export async function deleteGoal(id) {
  if (isWeb) {
    let all = await webGetArray(WEB_KEYS.goals);
    all = all.filter((g) => g.id !== id);
    await webSetArray(WEB_KEYS.goals, all);
    return;
  }
  const ndb = await getNativeDb();
  await ndb.runAsync('DELETE FROM micro_goals WHERE id = ?', [id]);
}

export async function getAllGoals() {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    return all.slice();
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync('SELECT * FROM micro_goals');
}

export async function upsertGoalByUuid(row) {
  const nowIso = row.updated_at || new Date().toISOString();
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    const idx = all.findIndex((g) => g.uuid === row.uuid);
    const entry = {
      id: idx >= 0 ? all[idx].id : ++goalIdCounter,
      uuid: row.uuid,
      date: row.date,
      title: row.title,
      is_custom: row.is_custom ? 1 : 0,
      completed: row.completed ? 1 : 0,
      created_at: row.created_at || (idx >= 0 ? all[idx].created_at : nowIso),
      updated_at: nowIso,
    };
    if (idx >= 0) all[idx] = entry;
    else all.push(entry);
    await webSetArray(WEB_KEYS.goals, all);
    return;
  }
  const ndb = await getNativeDb();
  const existing = await ndb.getFirstAsync(
    'SELECT id FROM micro_goals WHERE uuid = ?',
    [row.uuid]
  );
  if (existing) {
    await ndb.runAsync(
      'UPDATE micro_goals SET date = ?, title = ?, is_custom = ?, completed = ?, updated_at = ? WHERE uuid = ?',
      [row.date, row.title, row.is_custom ? 1 : 0, row.completed ? 1 : 0, nowIso, row.uuid]
    );
  } else {
    await ndb.runAsync(
      'INSERT INTO micro_goals (uuid, date, title, is_custom, completed, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [row.uuid, row.date, row.title, row.is_custom ? 1 : 0, row.completed ? 1 : 0, nowIso]
    );
  }
}

export async function deleteGoalByUuid(uuid) {
  if (isWeb) {
    let all = await webGetArray(WEB_KEYS.goals);
    all = all.filter((g) => g.uuid !== uuid);
    await webSetArray(WEB_KEYS.goals, all);
    return;
  }
  const ndb = await getNativeDb();
  await ndb.runAsync('DELETE FROM micro_goals WHERE uuid = ?', [uuid]);
}

export async function getGoalsSummary(startDate, endDate) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.goals);
    return all.filter((g) => g.date >= startDate && g.date <= endDate).sort((a, b) => a.date.localeCompare(b.date));
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync(
    'SELECT * FROM micro_goals WHERE date >= ? AND date <= ? ORDER BY date ASC',
    [startDate, endDate]
  );
}

export async function toggleBookmark(resourceId) {
  if (isWeb) {
    let all = await webGetArray(WEB_KEYS.bookmarks);
    const idx = all.findIndex((b) => b.resource_id === resourceId);
    if (idx >= 0) {
      all.splice(idx, 1);
      await webSetArray(WEB_KEYS.bookmarks, all);
      return false;
    } else {
      all.push({ resource_id: resourceId });
      await webSetArray(WEB_KEYS.bookmarks, all);
      return true;
    }
  }

  const ndb = await getNativeDb();
  const existing = await ndb.getFirstAsync('SELECT * FROM resource_bookmarks WHERE resource_id = ?', [resourceId]);
  if (existing) {
    await ndb.runAsync('DELETE FROM resource_bookmarks WHERE resource_id = ?', [resourceId]);
    return false;
  } else {
    await ndb.runAsync('INSERT INTO resource_bookmarks (resource_id) VALUES (?)', [resourceId]);
    return true;
  }
}

export async function getBookmarks() {
  if (isWeb) {
    return webGetArray(WEB_KEYS.bookmarks);
  }
  const ndb = await getNativeDb();
  return ndb.getAllAsync('SELECT resource_id FROM resource_bookmarks');
}

export async function isBookmarked(resourceId) {
  if (isWeb) {
    const all = await webGetArray(WEB_KEYS.bookmarks);
    return all.some((b) => b.resource_id === resourceId);
  }
  const ndb = await getNativeDb();
  const row = await ndb.getFirstAsync('SELECT id FROM resource_bookmarks WHERE resource_id = ?', [resourceId]);
  return !!row;
}

export async function setPreference(key, value) {
  if (isWeb) {
    const prefs = await webGetObj(WEB_KEYS.preferences);
    prefs[key] = value;
    await webSetObj(WEB_KEYS.preferences, prefs);
    return;
  }
  const ndb = await getNativeDb();
  await ndb.runAsync('INSERT OR REPLACE INTO preferences (key, value) VALUES (?, ?)', [key, JSON.stringify(value)]);
}

export async function getPreference(key) {
  if (isWeb) {
    const prefs = await webGetObj(WEB_KEYS.preferences);
    return prefs[key] !== undefined ? prefs[key] : null;
  }
  const ndb = await getNativeDb();
  const row = await ndb.getFirstAsync('SELECT value FROM preferences WHERE key = ?', [key]);
  if (row) return JSON.parse(row.value);
  return null;
}

export async function exportAllData() {
  try {
    if (isWeb) {
      const checkins = await webGetArray(WEB_KEYS.checkins);
      const goals = await webGetArray(WEB_KEYS.goals);
      const bookmarks = await webGetArray(WEB_KEYS.bookmarks);
      const preferences = await webGetObj(WEB_KEYS.preferences);
      return {
        brand: 'WellCare',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        data: { checkins, goals, bookmarks, preferences },
        disclaimer: 'This data export is provided for user portability as per UK GDPR rights. WellCare does not store or process this data externally.'
      };
    }
    const ndb = await getNativeDb();
    const checkins = await ndb.getAllAsync('SELECT * FROM daily_checkins ORDER BY date DESC');
    const goals = await ndb.getAllAsync('SELECT * FROM micro_goals ORDER BY date DESC');
    const bookmarks = await ndb.getAllAsync('SELECT * FROM resource_bookmarks');
    const prefs = await ndb.getAllAsync('SELECT * FROM preferences');

    const preferences = {};
    prefs.forEach(p => {
      try { preferences[p.key] = JSON.parse(p.value); } catch (e) { preferences[p.key] = p.value; }
    });

    return {
      brand: 'WellCare',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: { checkins, goals, bookmarks, preferences },
      disclaimer: 'This data export is provided for user portability as per UK GDPR rights. WellCare does not store or process this data externally.'
    };
  } catch (error) {
    console.error('Failed to export data', error);
    throw new Error('Data export failed. Please ensure the app has necessary permissions.');
  }
}

export async function deleteAllData() {
  try {
    if (isWeb) {
      await AsyncStorage.multiRemove([WEB_KEYS.checkins, WEB_KEYS.goals, WEB_KEYS.bookmarks, WEB_KEYS.preferences]);
      return;
    }
    const ndb = await getNativeDb();
    await ndb.withTransactionAsync(async () => {
      await ndb.execAsync(`
        DELETE FROM daily_checkins;
        DELETE FROM micro_goals;
        DELETE FROM resource_bookmarks;
        DELETE FROM preferences;
      `);
    });
    await ndb.execAsync('VACUUM;');
  } catch (error) {
    console.error('Failed to delete all data', error);
    throw new Error('Total data erasure failed. Please try again or contact support.');
  }
}
