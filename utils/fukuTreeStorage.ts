/** Only an aggregate count and the last daily draw ID; no guest fortune is retained. */
export const TREE_KEY = "hatsufuku_tree_v1";
const MAX_COUNT = 1000000000;

export interface FukuTreeState {
  count: number;
  lastDailyId: string | null;
}
export interface FukuTreeSnapshot extends FukuTreeState {
  saved: boolean;
  added: boolean;
}

const empty = (): FukuTreeState => ({ count: 0, lastDailyId: null });
let sessionTree = empty();
let memoryOnly = false;

export function parseTree(value: string | null): FukuTreeState {
  if (!value) return empty();
  try {
    const data: unknown = JSON.parse(value);
    if (typeof data !== "object" || data === null) return empty();
    const { count, lastDailyId } = data as FukuTreeState;
    if (
      !Number.isSafeInteger(count) ||
      count < 0 ||
      count > MAX_COUNT ||
      (lastDailyId !== null && (typeof lastDailyId !== "string" || lastDailyId.length > 160))
    )
      return empty();
    return { count, lastDailyId };
  } catch {
    return empty();
  }
}

export function addKnot(state: FukuTreeState, dailyId: string | null): FukuTreeState {
  if (dailyId !== null && state.lastDailyId === dailyId) return state;
  return {
    count: Math.min(MAX_COUNT, state.count + 1),
    lastDailyId: dailyId ?? state.lastDailyId,
  };
}

export function readTree(): FukuTreeSnapshot {
  if (memoryOnly) return { ...sessionTree, saved: false, added: false };
  try {
    sessionTree = parseTree(window.localStorage.getItem(TREE_KEY));
    return { ...sessionTree, saved: true, added: false };
  } catch {
    return { ...sessionTree, saved: false, added: false };
  }
}

export function tieTree(dailyId: string | null): FukuTreeSnapshot {
  const previous = readTree();
  const state = addKnot(previous, dailyId);
  sessionTree = state;
  const added = state.count > previous.count;
  try {
    window.localStorage.setItem(TREE_KEY, JSON.stringify(state));
    memoryOnly = false;
    return { ...state, saved: true, added };
  } catch {
    memoryOnly = true;
    return { ...state, saved: false, added };
  }
}

export function clearTree(): FukuTreeSnapshot {
  try {
    window.localStorage.removeItem(TREE_KEY);
    sessionTree = empty();
    memoryOnly = false;
    return { ...sessionTree, saved: true, added: false };
  } catch {
    return { ...sessionTree, saved: false, added: false };
  }
}
