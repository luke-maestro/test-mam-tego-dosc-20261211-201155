#!/usr/bin/env bash
# Uruchamia workflow wlaczenie.yml dla commitu $1 i czeka na jego koniec; kod różny od 0, gdy przebieg nie przeszedł.
set -euo pipefail
commit="$1"
gh workflow run wlaczenie.yml -f "commit=$commit"
id=""
for _ in $(seq 1 30); do
  sleep 4
  id=$(gh run list --workflow wlaczenie.yml --json databaseId,displayTitle \
    --jq "[.[] | select(.displayTitle == \"wlaczenie $commit\")][0].databaseId // empty")
  test -n "$id" && break
done
test -n "$id"
gh run watch "$id" --exit-status
