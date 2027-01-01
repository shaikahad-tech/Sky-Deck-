#!/bin/bash
set -eu
cd "$(dirname "$0")"
url='http://127.0.0.1:5273/'
if /usr/bin/curl -fsS --max-time 2 "$url" 2>/dev/null | /usr/bin/grep -q 'Sky Deck · Bracken Bay'; then
  exec /usr/bin/open "$url"
fi
(
  for attempt in {1..60}; do
    if /usr/bin/curl -fsS --max-time 1 "$url" 2>/dev/null | /usr/bin/grep -q 'Sky Deck · Bracken Bay'; then
      /usr/bin/open "$url"
      exit
    fi
    sleep 0.5
  done
) &
exec /bin/bash run.sh
