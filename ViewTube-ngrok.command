#!/bin/zsh -f
set -eu
umask 077
project="${0:A:h}"
demo="$project/scripts/ngrok-demo"
cd "$project"

# Finder does not load the user's nvm shell setup.
export PATH="$HOME/.nvm/versions/node/v20.19.4/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ ! -x node_modules/.bin/next ]]; then
  echo "Установи зависимости ViewTube через npm ci в папке проекта."
  exit 1
fi
if ! /usr/bin/curl -fsS --max-time 5 http://127.0.0.1:4200/api/auth/check_token >/dev/null; then
  echo "Сначала запусти API ViewTube на порту 4200."
  exit 1
fi
if [[ ! -d "$demo/node_modules/@ngrok/ngrok" ]]; then
  npm ci --prefix "$demo" --ignore-scripts --no-audit --no-fund
fi

# Use a fresh copy so next build never overwrites the developer's .next or tsconfig.
work=$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/viewtube-build.XXXXXXXX")
trap 'cd "$project" && /bin/rm -rf -- "$work"' EXIT
echo "ViewTube · Собираю гостевую версию из текущих файлов проекта…"
/bin/cp -cR app src pages public proxy.ts next.config.ts tsconfig.json package.json package-lock.json node_modules "$work/"
cd "$work"
/usr/bin/env -i PATH="$PATH" HOME="$HOME" NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 \
  NEXT_PUBLIC_API_URL=/api node node_modules/next/dist/bin/next build
[[ -s .next/BUILD_ID ]] || exit 1

if [[ "${1:-}" == --check-local ]]; then
  node "$demo/share.cjs" --check-local
  exit $?
fi
if /usr/sbin/lsof -nP -iTCP:3467 -iTCP:3468 -sTCP:LISTEN >/dev/null; then
  echo "Демо уже работает. Останови его через Ctrl+C в прежнем окне. Жду освобождения портов…"
  while /usr/sbin/lsof -nP -iTCP:3467 -iTCP:3468 -sTCP:LISTEN >/dev/null; do sleep 1; done
fi
echo "Сборка готова. Скопируй Authtoken с https://dashboard.ngrok.com/get-started/your-authtoken"
echo "Ввод скрыт. Токен не записывается в файл."
IFS= read -rs 'demo_token?Authtoken > ' || exit 1
echo
if [[ -z "$demo_token" ]]; then echo "Пустой токен. Запуск отменён."; exit 1; fi
builtin printf '%s' "$demo_token" | node "$demo/share.cjs"
