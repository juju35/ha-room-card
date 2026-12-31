#!/usr/bin/env bash
# Print the release notes for a version from CHANGELOG.md.
#   release-notes.sh X.Y.Z            -> the "## X.Y.Z" section, without its heading
#   release-notes.sh X.Y.Z A.B.C      -> every section from X.Y.Z down to A.B.C (excluded), so that
#                                        one release carries all the versions bumped since the previous
#                                        tag; the headings are kept when there is more than one section.
set -euo pipefail
notes="$(awk -v v="$1" -v prev="${2:-}" '
  /^## / {
    if (!started) {
      if ($2 != v) next
      started = 1
    } else if (prev == "" || $2 == prev) {
      exit
    }
    n++; head[n] = $0; body[n] = ""; next
  }
  started { if (body[n] == "" && $0 == "") next; body[n] = body[n] $0 "\n" }
  END {
    for (i = 1; i <= n; i++) {
      if (n > 1) printf "%s\n\n", head[i]
      printf "%s", body[i]
    }
  }
' CHANGELOG.md | sed -e '/./,$!d')"

# No section for this version: print nothing, so that the `test -s notes.md` of the workflows still fails.
[ -n "$notes" ] || exit 0

cat <<EOF
## 💛 Support this project

This project is free and open source. If it is useful in your home, you can support my work with a coffee: it helps me maintain it, fix bugs and add new features. Thank you!

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>

⭐ Another way to help, for free: [star the project on GitHub](https://github.com/${GITHUB_REPOSITORY:-juju35/$(basename "$PWD")}), so that others find it.

---

$notes
EOF
