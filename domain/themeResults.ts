import { FortuneLevel } from "../types/omikuji";
import { RankThemeId } from "./fortuneThemes";

export const RANK_THEME_IDS = ["money", "love", "bond", "courage"] as const;
type Detail = { values: [string, string, string]; action: string };
const entry = (a: string, b: string, c: string, action: string): Detail => ({
  values: [a, b, c],
  action,
});
type Theme = {
  labels: [string, string, string];
  paper: string;
  results: Record<FortuneLevel, Detail>;
};

export const THEME_DETAILS: Record<RankThemeId, Theme> = {
  money: {
    labels: ["貯蓄", "買い物", "豊かさ"],
    paper: "#fff6df",
    results: {
      daikichi: entry(
        "小さな積み重ねが実る",
        "長く使えるものを",
        "感謝の気持ちを大切に",
        "今月の支出を一つ振り返る"
      ),
      chukichi: entry(
        "無理のない目標を",
        "必要なものから選ぶ",
        "工夫に目を向けて",
        "欲しいものリストを整理する"
      ),
      shokichi: entry(
        "少しずつ続けて",
        "手持ちのものを活かす",
        "日常の楽しみを見つける",
        "使っていないものを一つ整理する"
      ),
      kichi: entry(
        "自分のペースで",
        "予算を決めてから",
        "今あるものを大切に",
        "買い物前に必要か考える"
      ),
      suekichi: entry("目標を見直す時", "急がず比較する", "焦らず整える", "財布の中を整理する"),
      kyo: entry(
        "無理な計画は避ける",
        "一呼吸おいて考える",
        "休息も大切な価値",
        "買う予定を一晩寝かせる"
      ),
      daikyo: entry(
        "まず暮らしを整える",
        "大きな決断は急がない",
        "身近な安心を大切に",
        "必要な出費を確認する"
      ),
    },
  },
  love: {
    labels: ["出会い", "気持ち", "距離感"],
    paper: "#fff0f2",
    results: {
      daikichi: entry(
        "自然な会話を楽しむ",
        "素直な言葉を",
        "相手のペースも尊重",
        "大切な人にありがとうを伝える"
      ),
      chukichi: entry(
        "身近な縁を大切に",
        "相手の話に耳を傾ける",
        "ゆっくり近づいて",
        "相手の好きなことを聞く"
      ),
      shokichi: entry("小さなきっかけを", "優しい言葉を添える", "無理なく過ごす", "笑顔で挨拶する"),
      kichi: entry(
        "自分らしさを大切に",
        "落ち着いて伝える",
        "心地よさを優先",
        "自分の好きな時間を持つ"
      ),
      suekichi: entry("焦らず自然に", "気持ちを整理する", "答えを急がない", "今の気持ちを短く書く"),
      kyo: entry(
        "無理な行動は控える",
        "自分にも優しく",
        "一人の時間も大切",
        "好きな飲み物でひと息つく"
      ),
      daikyo: entry(
        "休むことも大切",
        "答えを強いない",
        "お互いの境界を尊重",
        "心が落ち着く場所で過ごす"
      ),
    },
  },
  bond: {
    labels: ["出会い", "つながり", "心遣い"],
    paper: "#edf6ef",
    results: {
      daikichi: entry(
        "新しい会話を楽しむ",
        "感謝を言葉に",
        "相手を尊重する",
        "久しぶりの人に挨拶する"
      ),
      chukichi: entry(
        "いつもの場所にも縁",
        "会話を大切に",
        "話を最後まで聞く",
        "身近な人にお礼を伝える"
      ),
      shokichi: entry(
        "小さな縁を育てる",
        "気軽な挨拶から",
        "無理のない親切を",
        "誰かに一言ねぎらいを"
      ),
      kichi: entry(
        "自然な流れを楽しむ",
        "互いの時間を尊重",
        "自分にも優しく",
        "好きな人と穏やかに話す"
      ),
      suekichi: entry("急がず待つ", "ゆっくり育てる", "見返りを求めない", "大切な縁を思い出す"),
      kyo: entry("無理に広げない", "心地よい距離を", "休む余裕を持つ", "気持ちを一度整理する"),
      daikyo: entry(
        "自分をいたわる時",
        "負担を抱え込まない",
        "助けを求めてもよい",
        "信頼できる人と話す"
      ),
    },
  },
  courage: {
    labels: ["挑戦", "準備", "心構え"],
    paper: "#f9efe4",
    results: {
      daikichi: entry(
        "小さな一歩から",
        "できることを確認",
        "努力を認める",
        "やりたいことを一つ始める"
      ),
      chukichi: entry("得意なことを活かす", "順序を考える", "焦らず前へ", "今日の目標を一つ決める"),
      shokichi: entry("身近な変化を楽しむ", "小さく試す", "結果を急がない", "いつもと違う道を選ぶ"),
      kichi: entry("自分のペースで", "一歩ずつ整える", "比べすぎない", "できたことを一つ書く"),
      suekichi: entry("準備の時", "必要なものを確認", "焦らず力を蓄える", "次の一歩をメモする"),
      kyo: entry(
        "立ち止まる勇気を",
        "無理な計画は見直す",
        "休息を大切に",
        "今日の予定を一つ軽くする"
      ),
      daikyo: entry("今は整える時", "助けを頼ってよい", "自分を責めない", "深呼吸して休む"),
    },
  },
};
