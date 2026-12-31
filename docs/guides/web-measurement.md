# Web計測運用契約 v1

## 状態と責任境界

- `readiness_blocked`: 管理画面設定、GA4受信、GSC所有権は未検証。欠測は0ではない。
- 本候補は元旦公開済み候補とは別。予約SHA、PR、DNS、費用設定は変更しない。
- Digital Omikujiはsemantic event producer、GTMはadapter、GA4/GSCは観測源。
- AMO（main `2090b11ee8180ed93a5f453b9b108230e56187e4`）は仮説・評価・学習を管理する。
- Growth Lab Analyticsとの接続は別途合意。既存L1 CTA契約・property IDを流用しない。

## P0〜P2イベントと判定

| 優先 | semantic event（GTM） | 計測時点・用途 |
| --- | --- | --- |
| P0 | `omikuji_page_view` | 同意した文書内のページ遷移、PV。GA4のpage_viewへ変換 |
| P0 | `omikuji_draw_start` | 受理された抽選開始。method、mode、選択theme、文書内first/repeat |
| P0 | `omikuji_draw_ready` | 筒から出て開封待ちになった時点 |
| P0 | `omikuji_open` | 開封遷移 |
| P0 | `omikuji_result_view` | 新規抽選のRESULT遷移 |
| P0 | `omikuji_result_revisit` | 保存済み結果の再表示（新規抽選ではない） |
| P0 | `omikuji_next` | 次のおみくじへの選択（再抽選そのものではない） |
| P1 | `omikuji_theme_select` / `omikuji_theme_drawn` | 選択／実際の種類（ランダム分離） |
| P1 | `omikuji_tie` / `omikuji_keep` | 受理された結果操作。再表示分も含む |
| P1 | `omikuji_share_intent` | シェア画像準備の意向（投稿の証明ではない） |
| P1 | `omikuji_share_action` | 画像/文の共有試行、コピー成功、保存/表示クリック。投稿の証明なし |
| P2 | `omikuji_tree_view` | 福結びの木のページ遷移 |

GA4同一期間・同じカバレッジの計測対象だけで、`open / draw_ready`、
`result_view / open`、method別 `draw_start / draw_start`、
`repeat draw_start / draw_start`（**文書内イベント比率**）を算出。
次の選択は `next / (result_view + result_revisit)`。
結ぶ/持ち帰る・共有意向も再表示を含む結果表示を分母にしたイベント比率であり、
利用者割合や共有成功率ではない。複数操作可能なため100%超もあり得る。
session単位の再抽選率はGA4で同一sessionの抽選回数を検証できるまで未計測。
GSCクリック・表示回数・CTRとGA4利用者・セッションは混ぜない。

## 管理画面設定（未実行、無料サービスのみ）

1. 対象サイト専用GA4 propertyとWeb streamを用意。実際のproperty ID/timezoneを記録。
2. Google Signals、広告パーソナライズ、広告連携、拡張計測を無効化。最小保持期間。
3. 専用GTM Web containerを用意。Custom HTMLや広告タグ、任意のURL変数は禁止。
4. Google tagの`send_page_view=false`、`cookie_expires=0`、`cookie_domain=none`、広告関連同意は常にdenied。
5. manual event triggerを上表のイベントに限定し、page_viewのみGA4名へ変換。
   `measurement_schema`, `source_group`, sanitized `page_location`、空 `page_referrer`と
   当該イベント固有の許可済みparamのみ送信。URL query/referrer/raw値、残留変数の送信を禁止。
6. `EXPO_PUBLIC_GTM_ID` と `EXPO_PUBLIC_GA4_ID` を専用の公開IDに設定。
   **`EXPO_PUBLIC_ANALYTICS_ENABLED=true`はタグレビュー・実送信確認の承認前に本番設定しない。**
7. Search Consoleは `https://digital-omikuji.vercel.app/` のURLプレフィックスで登録。
   提示されたmeta tokenを `EXPO_PUBLIC_GSC_VERIFICATION` に設定して再ビルド。
   HTML確認、所有権確認、sitemap.xml送信、インデックスとデータ到着を別々に確認。
   独自ドメイン切替時は所有権・sitemap・canonicalを改めて検証。

## プライバシーと運用ゲート

- 計測は文書ごとの成人の能動同意のみ、初期オフ。子供の利用端末ではオフ。
- ネイティブ・preview・localhost・設定なしではGTMをロードしない。
- 同意なしでは外部送信ゼロ（Googleタグのリクエスト自体なし）。
- 無効化でapp側を即停止し、GA停止フラグ、Cookie削除、reload。設定は永続化しない。
- 送信データに運勢、神名、履歴ID、センサー、連絡先、共有文を含めない。
- 既存Sentryの責務は分離。分析用タグを経由させない。
- AMO受入ゲート：ブラウザ → dataLayer → GTM → GA4 DebugView/Realtime → Data APIの
  計測経路を一段ずつ確認。タグ版・SHA・property/timezone・同意対象・網羅率・欠測理由を記録。
- 7完全property-calendar daysを最初の計測窓とする。SHA/タグ/対象境界の変更は窓を無効化し再QA。
- 元旦・通常日の季節性、SNS施策・同意バイアスを分離。実験結果を仮想ペルソナと混同しない。
- 合成イベントは実プロパティに送らない。AMOへは承認後の匿名集計のみ、raw/個別IDを渡さない。

参考: [GTM dataLayer](https://developers.google.com/tag-platform/tag-manager/datalayer)、
[GSC所有権確認](https://support.google.com/webmasters/answer/9008080)。
