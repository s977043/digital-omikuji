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
        「おみくじを引く」をタップします。筒からおみくじが出たら「おみくじを開く」をタップして開封します。振って引く場合は「振って引く」を押し、必要に応じて動きの許可をしてください。利用できない端末でもタップで引けます。
      </DocumentSection>
      <DocumentSection title="テーマ別みくじ">
        ホームの「テーマ・お試しみくじ」または「もう一枚楽しむ」から、七福神・金・恋・縁・強運・おまかせ・通常のおみくじを選べます。おまかせは5種類からランダムに選びます。結果は履歴に保存されず、今日の一枚には影響しません。強運でも大吉が出るとは限りません。
      </DocumentSection>
      <DocumentSection title="結ぶ・持ち帰る・シェア">
        「結ぶ」は願いを結ぶ演出、「持ち帰る」はお守りのように持ち帰る演出です。保存なしモードの「次の人へ」はその結果を閉じます。「シェア」では結果の画像を共有・ダウンロードできます。共有先を選ぶまでは投稿されません。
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
