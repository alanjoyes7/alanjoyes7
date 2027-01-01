#!/usr/bin/env bash
set -euo pipefail
ref=refs/heads/profile-live
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
files=(studio.svg activity.svg activity-small.svg languages.svg languages-small.svg)
tip=$(git ls-remote --heads origin "$ref")
parent=()
if [[ -n "$tip" ]]; then
  git fetch --depth=1 --no-tags origin "$ref"
  base=$(git rev-parse FETCH_HEAD)
  parent=(-p "$base")
  for f in "${files[@]:1}"; do
    if git cat-file -e "$base:$f"; then git show "$base:$f" > "$out/$f"; fi
  done
fi

status=0
node tools/night/generate.mjs "$out" || status=$?
# A temporary stats failure can still leave a fresh studio and valid older charts.
if [[ "$status" != 0 && "$status" != 2 ]]; then exit "$status"; fi
export GIT_INDEX_FILE="$out/git-index"
if [[ -n "$tip" ]]; then git read-tree "$base"; else git read-tree --empty; fi
for f in "${files[@]}"; do
  test -s "$out/$f"
  blob=$(git hash-object -w "$out/$f")
  git update-index --add --cacheinfo "100644,$blob,$f"
done
tree=$(git write-tree)
if [[ -n "$tip" && "$tree" == "$(git rev-parse "$base^{tree}")" ]]; then
  echo "Scene and activity are unchanged."
  exit "$status"
fi
export GIT_AUTHOR_NAME='github-actions[bot]'
export GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com'
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
commit=$(git commit-tree "$tree" "${parent[@]}" -m 'Update Kochi studio and activity charts')
git push origin "$commit:$ref"
exit "$status"
