import React from "react";
import { router } from "expo-router";
import { navigateBackOrReplace } from "../utils/navigation";
import { DocumentScreenTemplate } from "../components/templates/DocumentScreenTemplate";
import { PageHeader } from "../components/design-system/PageHeader";
import { DocumentSection } from "../components/design-system/DocumentSection";
import { Button } from "../components/design-system/Button";

export default function HelpScreen() {
  return (
    <DocumentScreenTemplate
      header={
        <PageHeader
          title="使い方・ヘルプ"
          subtitle="初福 2027"
          tone="document"
          actionPlacement="stacked"
          leadingAction={
            <Button
              label="← 戻る"
              onPress={() => navigateBackOrReplace(router)}
              variant="textLink"
            />
          }
        />
      }
    >
      <DocumentSection title="今日の一枚">
        この端末・ブラウザーで1日1回引けます。引いた結果は履歴に保存され、結ぶ・持ち帰るのどちらを選んでも消えません。ホームの「履歴」「結果をもう一度見る」から確認できます。
      </DocumentSection>
      <DocumentSection title="おみくじの引き方">
        「振って引く」を押し、必要に応じて動きの許可をしてから、スマートフォンを軽く2回振ります。「タップして引く」でも同じように抽選できます。筒からおみくじが出たら「おみくじを開く」をタップして開封します。振る操作が利用できない端末でもタップで引けます。
      </DocumentSection>
      <DocumentSection title="テーマ別みくじ">
        ホームの「テーマ・お試しみくじ」または「もう一枚楽しむ」から、七福神巡り・金・恋・縁・強運・おまかせ・通常のおみくじを選べます。おまかせは5種類からランダムに選びます。結果は履歴に保存されず、今日の一枚には影響しません。七福神巡りは吉凶ではなく7柱の神様から均等（各1/7）に選びます。同じ神様が続くこともあります。ご利益は伝承に基づくもので、効果を保証するものではありません。強運でも大吉が出るとは限りません。
      </DocumentSection>
      <DocumentSection title="結ぶ・持ち帰る・シェア">
        「結ぶ」は願いを結ぶ演出、「持ち帰る」はお守りのように持ち帰る演出です。保存なしモードの「もう一枚引く」は種類の選択に戻ります。「シェア」を押して画像を準備し、「画像を共有する」または「画像を保存」を選べます。iPhoneで保存できない場合は「画像を開く」から長押ししてください。共有先を選ぶまでは投稿されません。
      </DocumentSection>
      <DocumentSection title="福結びの木">
        Web版では「結ぶ」ごとに木に結び目が増えます。今日の一枚を再表示しても同じ結果は重複しません。保存なしモードでも運勢は保存せず、結び目の数だけをこのブラウザーに保存します。ホームの福結びから木を眺めたり、画像を共有したり、結び目だけを消去できます。
      </DocumentSection>
      <DocumentSection title="音・演出・振動">
        ホーム下部で音声や演出の長さを切り替えられます。設定でシェイクや動きを減らす設定も変更できます。Web版では、端末やブラウザーによって振動・シェイク・共有機能が利用できない場合があります。
      </DocumentSection>
      <DocumentSection title="保存とプライバシー">
        履歴は端末内に保存されます。ブラウザーのデータを消去すると履歴も消える場合があります。運勢は娯楽のためのもので、医療・投資などの判断を保証するものではありません。
      </DocumentSection>
      <Button
        label="プライバシーポリシー"
        onPress={() => router.push("/privacy-policy")}
        variant="secondaryQuiet"
      />
    </DocumentScreenTemplate>
  );
}
