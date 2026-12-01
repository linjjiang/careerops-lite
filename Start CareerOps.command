#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  printf 'Install Node.js 22 or newer, then reopen this launcher.\nPress Enter to close.\n'
  read -r answer
  exit 1
fi
node job-search-manager/server.mjs
printf '\nServer stopped. Press Enter to close.\n'
read -r answer
