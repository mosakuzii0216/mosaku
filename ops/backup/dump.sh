#!/bin/sh
# DBを丸ごと1つのファイルに書き出して、/backup(GCSのバケット)に置く。Cloud Runのジョブの中で動かす
set -eu

# 日本の日付を名前にする。例：mosaku-2027-01-10.dump
name="mosaku-$(TZ=JST-9 date +%F).dump"

# 接続先のうしろの「?schema=…」はPrismaだけの書き方で、pg_dumpは読めないので外す
pg_dump "${DATABASE_URL%%\?*}" --schema=public --no-owner --no-privileges \
  --format=custom --file="/tmp/$name"

# 途中で切れたファイルを置かないように、読み直せるかを確かめてから置く
pg_restore --file=/dev/null "/tmp/$name"
cp "/tmp/$name" "/backup/$name"
echo "書き出しました: $name"
