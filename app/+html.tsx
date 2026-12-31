import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

export default function Root({ children }: PropsWithChildren) {
  const token = process.env.EXPO_PUBLIC_GSC_VERIFICATION ?? "";
  return (
    <html lang="ja">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/^[A-Za-z0-9_-]+$/.test(token) && <meta name="google-site-verification" content={token} />}
        <ScrollViewStyleReset />
      </head>
      <body>{children}</body>
    </html>
  );
}
