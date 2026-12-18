#!/bin/sh
# SessionStart hook: print every rule file so Claude reads it as context.
dir="$(dirname "$0")/../rules"
echo "House rules (from the house-rules plugin). Follow these in every session:"
for f in "$dir"/*.md; do
  [ -f "$f" ] || continue
  echo
  cat "$f"
done
