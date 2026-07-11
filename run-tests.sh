#!/usr/bin/env bash
set -u
ROOT="$(cd "$(dirname "$0")" && pwd)"
fail=0
for t in "$ROOT"/tests/researcher-*.test.sh; do
  out="$(bash "$t" 2>/dev/null | tail -1)"
  case "$out" in
    *" 0 failed"*|*skipped*) printf '  ok   %-38s %s\n' "$(basename "$t")" "$out" ;;
    *) printf '  FAIL %-38s %s\n' "$(basename "$t")" "$out"; fail=1 ;;
  esac
done
[ "$fail" -eq 0 ] && echo "all suites green" || echo "SUITES FAILED"
exit "$fail"
