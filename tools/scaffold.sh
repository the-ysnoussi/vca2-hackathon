#!/usr/bin/env bash
# Run at 09:30 Saturday, not before (rules: the MVP is built during the event).
# Creates the Next.js app in app/ with Tailwind + TypeScript + Framer Motion.
set -e
cd "$(dirname "$0")/.."
[ -d app ] && { echo "app/ already exists"; exit 1; }
npx --yes create-next-app@latest app --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --turbopack --skip-install --yes
cd app && npm install && npm install framer-motion
echo "Done. cd app && npm run dev  ->  http://localhost:3000"
