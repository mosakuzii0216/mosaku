# DBのバックアップと、戻し方

Cloud Runのジョブが、DBを1つのファイルに書き出してGCSのバケットに置く(`dump.sh`)。
動かす合図だけをGitHub Actionsが送る(`.github/workflows/backup.yml`)。日記の中身は、Google CloudとSupabaseの外に出ない。

- 1日1つ。30日たったら自動で消える(`lifecycle.json`)
- お金は、置いておく分だけ。1つ5MBで30個あっても、月1円もかからない

## 用意する

```sh
P=igneous-core-480923-j0
SA=mosaku-backup@$P.iam.gserviceaccount.com
B=mosaku-db-backup

# 1. 置き場所。外からは見えない。消したファイルを取っておくGCSの機能は切って、30日で本当に消す
gcloud storage buckets create gs://$B --location=asia-northeast1 \
  --uniform-bucket-level-access --public-access-prevention --soft-delete-duration=0
gcloud storage buckets update gs://$B --lifecycle-file=ops/backup/lifecycle.json

# 2. ジョブが使うアカウント。触れるのは、DBの接続先とこのバケットだけ
gcloud iam service-accounts create mosaku-backup
gcloud secrets add-iam-policy-binding mosaku-database-url \
  --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor
gcloud storage buckets add-iam-policy-binding gs://$B \
  --member=serviceAccount:$SA --role=roles/storage.objectUser

# 3. ジョブ。17は、本番のPostgreSQLと同じか、それより新しい数にする(Supabaseの画面で見られる)
gcloud run jobs create mosaku-backup --region=asia-northeast1 \
  --image=docker.io/library/postgres:17-alpine \
  --command=sh --args="^@^-c@$(cat ops/backup/dump.sh)" \
  --service-account=$SA --set-secrets=DATABASE_URL=mosaku-database-url:latest \
  --set-env-vars=PGSSLMODE=require \
  --add-volume=name=backup,type=cloud-storage,bucket=$B \
  --add-volume-mount=volume=backup,mount-path=/backup \
  --max-retries=1 --task-timeout=10m

# 4. 1回動かして、ファイルができたか見る
gcloud run jobs execute mosaku-backup --region=asia-northeast1 --wait
gcloud storage ls -l gs://$B
```

毎日動かすときは、`backup.yml`の`on:`に足す。失敗したら、GitHubからメールが来る。

```yaml
schedule:
  - cron: "0 18 * * *" # 日本の朝3時
```

## 戻す

いまのDBには上書きしない。空の新しいDBに戻して、中身を見てから切り替える。

```sh
# 1. いちばん新しいファイルを持ってくる
gcloud storage ls gs://mosaku-db-backup
gcloud storage cp gs://mosaku-db-backup/mosaku-2027-01-10.dump .

# 2. 空のDB(Supabaseの新しいプロジェクトなど)に戻す。NEW_URLは「?schema=…」を付けない接続先
docker run --rm -v "$PWD:/w" postgres:17-alpine \
  pg_restore --dbname="$NEW_URL" --schema=public --no-owner --no-privileges /w/mosaku-2027-01-10.dump

# 3. 数を見くらべる
docker run --rm postgres:17-alpine psql "$NEW_URL" -c "select count(*), max(updated_at) from memos"

# 4. 接続先を新しいDBに替えて、デプロイし直す(GitHubのActionsで、最後のTestをRe-run)
printf %s "$NEW_URL?schema=public" | gcloud secrets versions add mosaku-database-url --data-file=-
```

PostgreSQL 16より前のDBに戻すと、`transaction_timeout`のエラーが1つ出る。中身は全部戻るので、気にしなくていい。
使った`.dump`には全員の日記が入っているので、終わったら手元から消す。
