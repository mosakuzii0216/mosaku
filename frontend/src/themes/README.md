# テーマ

テーマ1つは、`themes/<id>/` のフォルダ1つにまとめる。
`<id>` は `misaki` のような名前で、`data-theme` と、端末への保存に使う。

## テーマを足す

1. `themes/<id>/<id>.css` に見た目を書く
   - `:root[data-theme="<id>"] { ... }`：色。上の帯の色を地の色(`--bg`)と変えたいときは、`background` も書く
   - `:root[data-theme="<id>"] body::before { ... }`：本文の奥に敷く絵
   - `.theme-switch [data-theme="<id>"] { ... }`：設定に並ぶ、テーマの窓
   - 動きのCSSもここに書く。動かすのは `@media (prefers-reduced-motion: no-preference)` の中だけ
2. 本文の奥で動くものがあれば、`themes/<id>/` に部品を作る。飾りなので `aria-hidden="true"` を付ける
3. `themes/<id>/index.ts` で、名前・上の帯の色・動きの部品をまとめる。`as const` を付ける。動きが無ければ `Motion: null`
4. `themes/index.ts` の `THEME_LIST` に足す。この並びが、設定に並ぶ窓の順になる
5. `index.html` の先読みの `themes` と `colors` に足す。Reactより先に色を塗って、開いた瞬間に違う色が見えないようにするため
6. `themes/index.test.ts` の、並びと動きのテーマを直す

App.tsx・main.tsx・theme.ts・index.css・App.css は触らない。

## 足し忘れたら

| 忘れたこと                                                                                                           | 教えてくれるもの |
| -------------------------------------------------------------------------------------------------------------------- | ---------------- |
| CSSの色・本文の奥の絵・テーマの窓                                                                                    | themes.test.ts   |
| フォルダを作ったのに、THEME_LISTに無い                                                                               | themes.test.ts   |
| 上の帯の色が、CSSの地の色とずれている                                                                                | index.test.ts    |
| `as const`                                                                                                           | build            |
| index.html の先読み                                                                                                  | preload.test.ts  |
| index.css や App.css にテーマの見た目                                                                                | themes.test.ts   |
| App.tsx や main.tsx にテーマの名前                                                                                   | wiring.test.ts   |
| （表の空白はそろえなくていいよ。保存したときに Prettier がそろえてくれる。そろわなくても、表としてはちゃんと読める） |

- この手順書は、自分がテーマを足すときのメモで、アタシが作ったテーマの PR をレビューするときのチェック表にもなる。
- 「足し忘れたら」の表は、どの足し忘れをどのテストが教えてくれるかの一覧。PR を見るときに、どのテストが緑なら安心していいかがわかるよ。
