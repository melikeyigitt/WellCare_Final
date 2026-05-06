import NetInfo from '@react-native-community/netinfo';
import * as db from '../storage/database';
import { supabase, supabaseConfig } from '../auth/supabaseClient';
import { deriveKey, encryptString, decryptString } from '../auth/crypto';
import { remoteWins } from './conflictPolicy';
import { uuidv4 } from '../utils/uuid';
import * as queue from './syncQueue';

async function getMode() {
  return (await db.getPreference('accountMode')) || null;
}

async function getCurrentUserId() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.user?.id || null;
}

async function isOnline() {
  try {
    const state = await NetInfo.fetch();
    return !!state.isConnected;
  } catch {
    return false;
  }
}

async function shouldSync() {
  if (supabaseConfig.isPlaceholder) return false;
  const mode = await getMode();
  return mode === 'account';
}

export async function saveCheckIn(data) {
  await db.saveCheckIn(data);

  if (!(await shouldSync())) return;
  const userId = await getCurrentUserId();
  if (!userId) return;

  const key = deriveKey(userId);
  const noteEnc = encryptString(key, data.note);
  const promptEnc = encryptString(key, data.promptAnswer);

  await queue.enqueue({
    table: 'daily_checkins',
    op: 'upsert',
    payload: {
      user_id: userId,
      date: data.date,
      mood: data.mood,
      energy: data.energy,
      note_ciphertext: noteEnc.ciphertext,
      note_nonce: noteEnc.nonce,
      tags: data.tags || null,
      prompt_question: data.promptQuestion || null,
      prompt_answer_ciphertext: promptEnc.ciphertext,
      prompt_answer_nonce: promptEnc.nonce,
      goal_completed: !!data.goalCompleted,
    },
  });
}

export async function saveGoal(data) {
  const goalUuid = uuidv4();
  const result = await db.saveGoal({ ...data, uuid: goalUuid });

  if (!(await shouldSync())) return result;
  const userId = await getCurrentUserId();
  if (!userId) return result;

  await queue.enqueue({
    table: 'micro_goals',
    op: 'upsert',
    payload: {
      id: goalUuid,
      user_id: userId,
      date: data.date,
      title: data.title,
      is_custom: !!data.isCustom,
      completed: false,
    },
  });
  return result;
}

export async function toggleGoalComplete(id, completed) {
  await db.toggleGoalComplete(id, completed);

  if (!(await shouldSync())) return;
  const userId = await getCurrentUserId();
  if (!userId) return;

  let row = await db.getGoalById(id);
  if (!row) return;
  if (!row.uuid) {
    const newUuid = uuidv4();
    await db.setGoalUuid(id, newUuid);
    row = { ...row, uuid: newUuid };
  }

  await queue.enqueue({
    table: 'micro_goals',
    op: 'upsert',
    payload: {
      id: row.uuid,
      user_id: userId,
      date: row.date,
      title: row.title,
      is_custom: !!row.is_custom,
      completed: !!row.completed,
    },
  });
}

export async function deleteGoal(id) {
  const row = await db.getGoalById(id);
  await db.deleteGoal(id);

  if (!(await shouldSync())) return;
  if (!row?.uuid) return;
  const userId = await getCurrentUserId();
  if (!userId) return;

  await queue.enqueue({
    table: 'micro_goals',
    op: 'delete',
    payload: { id: row.uuid, user_id: userId },
  });
}

export async function toggleBookmark(resourceId) {
  const isNowBookmarked = await db.toggleBookmark(resourceId);

  if (!(await shouldSync())) return isNowBookmarked;
  const userId = await getCurrentUserId();
  if (!userId) return isNowBookmarked;

  if (isNowBookmarked) {
    await queue.enqueue({
      table: 'resource_bookmarks',
      op: 'upsert',
      payload: { user_id: userId, resource_id: resourceId },
    });
  } else {
    await queue.enqueue({
      table: 'resource_bookmarks',
      op: 'delete',
      payload: { user_id: userId, resource_id: resourceId },
    });
  }
  return isNowBookmarked;
}

const UPSERT_CONFLICT_KEY = {
  daily_checkins: 'user_id,date',
  micro_goals: 'id',
  resource_bookmarks: 'user_id,resource_id',
};

async function pushItem(item) {
  if (item.op === 'upsert') {
    return supabase
      .from(item.table)
      .upsert(item.payload, { onConflict: UPSERT_CONFLICT_KEY[item.table] });
  }
  if (item.op === 'delete') {
    let q = supabase.from(item.table).delete();
    for (const [k, v] of Object.entries(item.payload)) {
      q = q.eq(k, v);
    }
    return q;
  }
  return { error: { message: 'unknown op: ' + item.op } };
}

export async function drain() {
  if (!(await shouldSync())) return { pushed: 0, skipped: 0 };
  if (!(await isOnline())) return { pushed: 0, skipped: 0 };
  const userId = await getCurrentUserId();
  if (!userId) return { pushed: 0, skipped: 0 };

  const due = await queue.peekDue();
  let pushed = 0;
  let skipped = 0;

  for (const item of due) {
    try {
      const { error } = await pushItem(item);
      if (error) {
        const status = error.code || error.status || '';
        const isClientError = String(status).startsWith('4') && status !== 401;
        if (isClientError) {
          console.warn('[syncEngine] drop bad payload', item.id, error);
          await queue.remove(item.id);
          skipped += 1;
        } else {
          console.warn('[syncEngine] backing off', item.id, error);
          await queue.backoff(item.id);
          skipped += 1;
        }
      } else {
        await queue.remove(item.id);
        pushed += 1;
      }
    } catch (e) {
      console.warn('[syncEngine] drain error', e);
      await queue.backoff(item.id);
      skipped += 1;
    }
  }

  return { pushed, skipped };
}

const LAST_PULL_KEY = {
  daily_checkins: 'lastPullAt_daily_checkins',
  micro_goals: 'lastPullAt_micro_goals',
  resource_bookmarks: 'lastPullAt_resource_bookmarks',
};

export async function pullDailyCheckins() {
  if (!(await shouldSync())) return { pulled: 0 };
  if (!(await isOnline())) return { pulled: 0 };
  const userId = await getCurrentUserId();
  if (!userId) return { pulled: 0 };

  const key = deriveKey(userId);
  const since = (await db.getPreference(LAST_PULL_KEY.daily_checkins)) || '1970-01-01T00:00:00Z';

  const { data, error } = await supabase
    .from('daily_checkins')
    .select('*')
    .eq('user_id', userId)
    .gt('updated_at', since)
    .order('updated_at', { ascending: true });

  if (error) {
    console.warn('[syncEngine] pullDailyCheckins error', error);
    return { pulled: 0 };
  }

  let pulled = 0;
  let maxUpdatedAt = since;

  for (const remote of data || []) {
    const local = await db.getCheckIn(remote.date);
    if (remoteWins(local, remote)) {
      const note = decryptString(key, remote.note_ciphertext, remote.note_nonce);
      const promptAnswer = decryptString(key, remote.prompt_answer_ciphertext, remote.prompt_answer_nonce);
      await db.saveCheckIn({
        date: remote.date,
        mood: remote.mood,
        energy: remote.energy,
        note,
        tags: remote.tags,
        promptQuestion: remote.prompt_question,
        promptAnswer,
        goalCompleted: !!remote.goal_completed,
      });
      pulled += 1;
    }
    if (remote.updated_at > maxUpdatedAt) maxUpdatedAt = remote.updated_at;
  }

  if (maxUpdatedAt !== since) {
    await db.setPreference(LAST_PULL_KEY.daily_checkins, maxUpdatedAt);
  }
  return { pulled };
}

export async function pullGoals() {
  if (!(await shouldSync())) return { pulled: 0 };
  if (!(await isOnline())) return { pulled: 0 };
  const userId = await getCurrentUserId();
  if (!userId) return { pulled: 0 };

  const since = (await db.getPreference(LAST_PULL_KEY.micro_goals)) || '1970-01-01T00:00:00Z';

  const { data, error } = await supabase
    .from('micro_goals')
    .select('*')
    .eq('user_id', userId)
    .gt('updated_at', since)
    .order('updated_at', { ascending: true });

  if (error) {
    console.warn('[syncEngine] pullGoals error', error);
    return { pulled: 0 };
  }

  let pulled = 0;
  let maxUpdatedAt = since;

  for (const remote of data || []) {
    await db.upsertGoalByUuid({
      uuid: remote.id,
      date: remote.date,
      title: remote.title,
      is_custom: !!remote.is_custom,
      completed: !!remote.completed,
      created_at: remote.created_at,
      updated_at: remote.updated_at,
    });
    pulled += 1;
    if (remote.updated_at > maxUpdatedAt) maxUpdatedAt = remote.updated_at;
  }

  if (maxUpdatedAt !== since) {
    await db.setPreference(LAST_PULL_KEY.micro_goals, maxUpdatedAt);
  }
  return { pulled };
}

export async function pullBookmarks() {
  if (!(await shouldSync())) return { pulled: 0 };
  if (!(await isOnline())) return { pulled: 0 };
  const userId = await getCurrentUserId();
  if (!userId) return { pulled: 0 };

  const { data, error } = await supabase
    .from('resource_bookmarks')
    .select('resource_id')
    .eq('user_id', userId);

  if (error) {
    console.warn('[syncEngine] pullBookmarks error', error);
    return { pulled: 0 };
  }

  const remoteIds = new Set((data || []).map((r) => r.resource_id));
  const localRows = await db.getBookmarks();
  const localIds = new Set(localRows.map((r) => r.resource_id));

  let pulled = 0;
  for (const id of remoteIds) {
    if (!localIds.has(id)) {
      await db.toggleBookmark(id);
      pulled += 1;
    }
  }
  return { pulled };
}

export async function pullAll() {
  const [checkins, goals, bookmarks] = await Promise.all([
    pullDailyCheckins(),
    pullGoals(),
    pullBookmarks(),
  ]);
  return {
    pulled: checkins.pulled + goals.pulled + bookmarks.pulled,
    checkins: checkins.pulled,
    goals: goals.pulled,
    bookmarks: bookmarks.pulled,
  };
}

export async function importLocalToRemote() {
  if (!(await shouldSync())) return { imported: 0 };
  const userId = await getCurrentUserId();
  if (!userId) return { imported: 0 };
  const key = deriveKey(userId);

  let imported = 0;

  const checkins = await db.getAllCheckIns();
  for (const c of checkins || []) {
    const noteEnc = encryptString(key, c.note);
    const promptEnc = encryptString(key, c.prompt_answer);
    await queue.enqueue({
      table: 'daily_checkins',
      op: 'upsert',
      payload: {
        user_id: userId,
        date: c.date,
        mood: c.mood,
        energy: c.energy,
        note_ciphertext: noteEnc.ciphertext,
        note_nonce: noteEnc.nonce,
        tags: c.tags || null,
        prompt_question: c.prompt_question || null,
        prompt_answer_ciphertext: promptEnc.ciphertext,
        prompt_answer_nonce: promptEnc.nonce,
        goal_completed: !!c.goal_completed,
      },
    });
    imported += 1;
  }

  const goals = await db.getAllGoals();
  for (const g of goals || []) {
    let goalUuid = g.uuid;
    if (!goalUuid) {
      goalUuid = uuidv4();
      await db.setGoalUuid(g.id, goalUuid);
    }
    await queue.enqueue({
      table: 'micro_goals',
      op: 'upsert',
      payload: {
        id: goalUuid,
        user_id: userId,
        date: g.date,
        title: g.title,
        is_custom: !!g.is_custom,
        completed: !!g.completed,
      },
    });
    imported += 1;
  }

  const bookmarks = await db.getBookmarks();
  for (const b of bookmarks || []) {
    await queue.enqueue({
      table: 'resource_bookmarks',
      op: 'upsert',
      payload: { user_id: userId, resource_id: b.resource_id },
    });
    imported += 1;
  }

  return { imported };
}
