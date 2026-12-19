---
name: new-theme
description: 週に1回、mosakuの新しいテーマを1つ作ってPRを出す。開いているテーマのPRがあれば、新しく作らず、そのPRのコメントに沿って直す。
---

# 新しいテーマを作る

毎週のテーマのPRの手順。作るものの決まりは `docs/themes/guide.md`、お題は `docs/themes/ideas.md`、テーマを足す手順は `frontend/src/themes/README.md` にある。最初にこの3つを読む。

リポジトリは `mosakuzii0216/mosaku`。 Githubは `gh api (REST)` で触る。`gh pr` や `gh issue` は、クラウドで通らないことがある。

## 1. 開いているテーマのPRを探す

```bash
gh api "repos/mosakuzii0216/mosaku/pulls?state=open&per_page=100" \
  --jq '.[] | select(.head.ref | startswith("theme/")) | "\(.number) \(.head.ref)"'
```

- 出てきたら、新しいテーマは作らない。「4. コメントに沿って直す」へ進む
- 何も出なければ、「2. 新しく作る」へ進む

## 2. 新しく作る

1. `git switch main && git pull` をして、`npm ci --ignore-scripts` で入れる
2. guide.md の「お題」で、作る案を決める。ブランチは `theme/<id>` (`claude/` は付けない)
3. README の手順で、テーマを作る。guide.md の「トーン」と「触っていい所」を守る
4. guide.md の「出す前に」を全部確かめる。赤いものは直す
5. ネタ帳を直す。作った案を「作った」へ移す。案が尽きていたら、次の案を3つ足す
6. commit して push する。メッセージは `feat(frontend): ⚪︎⚪︎のテーマを追加`。最後に `Co-Authored-By: Claude <noreply@anthropic.com>` を付ける

## 3. PRを出す

PRの本文は、guide.md の「PR」の5つの見出しで書いて、`/tmp/pr.md` に置く(リポジトリには入れない)。

```bash
gh api repos/mosakuzii0216/mosaku/pulls \
  -f title="feat(frontend): ⚪︎⚪︎のテーマを追加" \
  -f head="theme/<id>" -f base=main \
  -F body=@/tmp/pr.md
```

- 「出す前に」を満たせなかったら、`-F draft=true` を付けて、足りないことを本文の「迷ったところ」に書く
- GIFは Actions が自動でコメントに貼る。自分では貼らない

## 4. コメントに沿って直す

```bash
gh api repos/mosakuzii0216/mosaku/issues/<番号>/comments \
  --jq '.[] | select(.body | contains("theme-preview-comment") | not) | "\(.user.login): \(.body)"'
gh api repos/mosakuzii0216/mosaku/pulls/<番号>/comments \
  --jq '.[] | "\(.path):\(.line) \(.user.login): \(.body)"'
```

- 自動のGIFコメント(`theme-preview-comment` を含むもの)は読まない
- コメントが無ければ、何もしないで終わる
- あれば、そのPRの枝(`theme/<id>`)を checkout して直し、同じ枝に push する。GIFは Actions が貼り直す。
- 直したことを、PRに1つコメントする

## 5. 終わったら

PRの番号と、作ったテーマの一言(芯)を答える。

## しないこと

- `main` に push しない。merge しない。force push しない。枝を消さない。
- 今あるテーマとテストを書き換えない。他は guide.md の「触っていい所」と「しないこと」に従う。
- 鍵やトークンを、ファイルにもPRにも書かない
