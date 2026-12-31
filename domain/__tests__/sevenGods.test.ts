import { drawGuestResult, drawDeity, DEITY_IDS, DEITIES } from "../sevenGods";
import { RANK_THEME_IDS, THEME_DETAILS } from "../themeResults";
import { FortuneLevel } from "../../types/omikuji";
const ranks: FortuneLevel[] = [
  "daikichi",
  "chukichi",
  "shokichi",
  "kichi",
  "suekichi",
  "kyo",
  "daikyo",
];
describe("seven gods and themed results", () => {
  it("uses seven equal intervals and never draws an omikuji for seven", () => {
    const counts = Object.fromEntries(DEITY_IDS.map((id) => [id, 0]));
    for (let i = 0; i < 7000; i++) counts[drawDeity(() => (i + 0.5) / 7000)]++;
    expect(Object.values(counts)).toEqual(Array(7).fill(1000));
    for (let i = 0; i < 7; i++) {
      const rng = jest.fn(() => (i + 0.5) / 7);
      expect(drawGuestResult("seven", rng)).toEqual({
        kind: "deity",
        theme: "seven",
        deity: DEITY_IDS[i],
      });
      expect(rng).toHaveBeenCalledTimes(1);
    }
    expect(drawDeity(() => 0)).toBe(DEITY_IDS[0]);
    expect(drawDeity(() => 1 - Number.EPSILON)).toBe(DEITY_IDS[6]);
    expect(Object.values(DEITIES).map((d) => d.name)).toHaveLength(7);
  });
  it("random resolves to seven gods independently", () => {
    const rng = jest.fn().mockReturnValueOnce(0.01).mockReturnValueOnce(0.99);
    expect(drawGuestResult("random", rng)).toEqual({
      kind: "deity",
      theme: "seven",
      deity: DEITY_IDS[6],
    });
    expect(rng).toHaveBeenCalledTimes(2);
  });
  it.each(RANK_THEME_IDS)("provides unique custom details and action for %s", (id) => {
    for (const r of ranks) {
      const detail = THEME_DETAILS[id].results[r];
      expect(detail.values).toHaveLength(3);
      expect(detail.values.every(Boolean)).toBe(true);
      expect(detail.action).toBeTruthy();
    }
    expect(new Set(THEME_DETAILS[id].labels).size).toBe(3);
    expect(drawGuestResult(id, () => 0.1)).toMatchObject({ kind: "fortune", theme: id });
  });
  it("classic stays a standard rank", () =>
    expect(drawGuestResult("classic", () => 0.1)).toMatchObject({ kind: "fortune", theme: null }));
});
