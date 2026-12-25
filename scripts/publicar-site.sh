#!/usr/bin/env bash
# Publica site/ em tralala.alvyntech.com. Exige `gcloud auth login`. Uso: bash scripts/publicar-site.sh
# O servidor é configurado em deploy/, no repositório alvyntech/site.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain -- site)" ]; then
  echo "Há mudanças em site/ sem commit. Faça o commit antes de publicar." >&2
  exit 1
fi

npx vitest run src/domain/__tests__/site.test.ts
SHA=$(git rev-parse HEAD)
# As instruções são para quem mexe no código, não para quem visita.
tar -cz -C site --exclude=./README.md . |
  gcloud --project "${GCP_PROJECT:-dermagenix}" --quiet compute ssh alvyntech-web \
    --zone southamerica-east1-a --tunnel-through-iap \
    --command "sudo -u site /usr/local/bin/publish-site tralala $SHA"

URL=https://tralala.alvyntech.com
for caminho in / /privacidade/ /politica-de-privacidade/; do
  resposta=$(curl -fsS -i "$URL$caminho")
  grep -qi "^content-security-policy: default-src 'none'" <<<"$resposta" || { echo "$caminho sem a CSP." >&2; exit 1; }
  if grep -qiE '<script|^set-cookie:' <<<"$resposta"; then
    echo "$caminho tem script ou cookie, e a página de privacidade diz que não." >&2
    exit 1
  fi
done
echo "Publicado: $SHA"
