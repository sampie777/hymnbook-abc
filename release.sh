#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: $0 <patch|minor|major>"
  exit 1
}

if [[ $# -ne 1 ]]; then
  usage
fi

BUMP="$1"
case "$BUMP" in
  patch|minor|major) ;;
  *)
    echo "Error: invalid version type '$BUMP'."
    usage
    ;;
esac

echo "Checking git working tree..."
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Error: working tree is not clean. Commit or stash changes before releasing."
  exit 1
fi

echo "Running tests..."
yarn test

echo "Verifying npm authentication..."
if ! npm whoami >/dev/null 2>&1; then
  echo "Not logged in to npm. Running npm login..."
  npm login
fi
echo "Logged in to npm as: $(npm whoami)"

echo "Bumping $BUMP version..."
npm version "$BUMP"

echo "Building package..."
npm run build

echo "Publishing to npm (follow any browser/login confirmation prompt)..."
npm publish --access public

echo "Pushing commits and tags to git remote..."
git push --follow-tags

echo "Release complete!"
