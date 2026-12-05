# Notes for 2026-12-05_143946Z_security-audit_69b1cb7

## 2026-12-05 14:40 UTC

Script that ran (outside the checkout): set -euo pipefail;cd app;npm ci --ignore-scripts --no-fund --no-audit;npm ls dompurify;npm test;npm run build;echo "bundled DOMPurify version strings:"; grep -oh 'version="\?3\.[0-9]*\.[0-9]*' dist/assets/*.js | sort | uniq -c || true;grep -l '3\.5\.1' dist/assets/*.js | head -3;npm audit --omit=dev;echo ALL-DONE;
