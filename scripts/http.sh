#!/usr/bin/env bash
# Petit "Postman en ligne de commande" : envoie une requête HTTP et écrit
# la requête + le statut + la réponse JSON au format Markdown.
# Usage : call "Titre" METHODE URL ['{"json":"corps"}'] [TOKEN]
call() {
  local titre="$1" method="$2" url="$3" body="$4" token="$5"
  local args=(-s -o /tmp/_resp.json -w '%{http_code}' -X "$method" "$url")
  [ -n "$body" ] && args+=(-H 'Content-Type: application/json' --data-raw "$body")
  [ -n "$token" ] && args+=(-H "Authorization: Bearer $token")
  local code; code=$(curl "${args[@]}")
  echo "#### $titre"
  echo '```http'
  echo "$method $url"
  [ -n "$token" ] && echo "Authorization: Bearer ${token:0:20}..."
  [ -n "$body" ] && { echo 'Content-Type: application/json'; echo; echo "$body"; }
  echo '```'
  echo "**Statut reçu : \`$code\`**"
  echo '```json'
  (python3 -m json.tool --no-ensure-ascii /tmp/_resp.json 2>/dev/null || cat /tmp/_resp.json) | head -60
  echo '```'
  echo
}
