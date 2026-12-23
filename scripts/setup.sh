#!/bin/bash
# stickcast setup.
#   setup.sh check             what is installed and what is missing (changes nothing)
#   setup.sh install [--yes]   installs what is missing: Node, ffmpeg, Python packages, Remotion and its browser.
#                              Prints what and how big first, then asks. --yes: the user has already said yes
#   setup.sh new 001-my-story  a new, empty video folder in the workspace (one placeholder shot, no demo content)
#   setup.sh demo              the demo film as a project, rendered as contact sheets of stills on an estimated
#                              timeline (proves the install works and shows the style; no voice needed)
# Shared installs live in ~/.stickcast (Python venv and Remotion node_modules, installed once for every video).
# Video folders live in $STICKCAST_HOME (default ~/stickcast-videos).
set -e
SKILL="$(cd "$(dirname "$0")/.." && pwd)"
HOME_DIR="${STICKCAST_HOME:-$HOME/stickcast-videos}"
SHARED="${STICKCAST_SHARED:-$HOME/.stickcast}"
VENV="$SHARED/venv"; KIT="$SHARED/kit"
ok() { printf "  \033[32mOK\033[0m       %s\n" "$1"; }
no() { printf "  \033[31mMISSING\033[0m  %s\n" "$1"; MISSING=1; }
have() { command -v "$1" >/dev/null 2>&1; }
node_ok() { have node && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ]; }
OS="$(uname -s)"
pybin() {   # a Python the packages have wheels for
  for p in python3.12 python3.11 python3.10 python3.13 python3; do
    if have $p && $p -c 'import sys; exit(0 if (3,9) <= sys.version_info[:2] <= (3,13) else 1)' 2>/dev/null; then echo $p; return; fi
  done
}

check() {
  MISSING=0
  echo "stickcast check ($OS)"
  node_ok && ok "node $(node -v)" || no "node 20 or newer"
  have npm && ok "npm $(npm -v)" || no "npm"
  have ffmpeg && ok "ffmpeg" || no "ffmpeg"
  have ffprobe && ok "ffprobe" || no "ffprobe (comes with ffmpeg)"
  if [ -x "$VENV/bin/python" ] && "$VENV/bin/python" -c "import numpy, faster_whisper" 2>/dev/null; then ok "python packages (numpy, faster-whisper)"
  else PY=$(pybin); [ -n "$PY" ] && ok "python $($PY -V 2>&1 | cut -d' ' -f2)" || no "python 3.9 to 3.13"; no "python packages in $VENV"; fi
  [ -d "$KIT/node_modules/remotion" ] && ok "remotion $(node -p "require('$KIT/node_modules/remotion/package.json').version")" || no "remotion in $KIT"
  [ -d "$KIT/node_modules/remotion" ] && { [ -x "$KIT/node_modules/.bin/tsc" ] && ok "typescript (checks the film for mistakes)" || echo "  optional typescript, checks the film for mistakes: setup.sh install adds it"; }
  whisper && ok "speech model $MODEL_NAME (finds the word times)" || echo "  later    speech model $MODEL_NAME, about 480 MB, downloads itself the first time voice.py runs"
  echo "  workspace: $HOME_DIR"
  if [ "$MISSING" = 0 ]; then echo "Everything is ready."; else sizes; echo "Ask the user, then run: setup.sh install --yes"; fi
}
MODEL_NAME="${MODEL:-small.en}"
whisper() { [ -d "${HF_HOME:-$HOME/.cache/huggingface}/hub/models--Systran--faster-whisper-$MODEL_NAME" ]; }
venv_ok() { [ -x "$VENV/bin/python" ] && "$VENV/bin/python" -c "import numpy, faster_whisper" 2>/dev/null; }
# what an install puts on the disk (measured on a Mac; the download itself is smaller, and less if npm or pip has it cached)
sizes() {
  echo "Still to install (size on the disk, about):"
  node_ok || echo "  Node.js                         160 MB   the engine runs on it"
  have ffmpeg || echo "  ffmpeg                          90 MB, more with what it needs   cuts and joins video and sound"
  venv_ok || [ -n "$(pybin)" ] || echo "  Python 3.12                     about 100 MB"
  venv_ok || echo "  numpy + faster-whisper          230 MB   in $VENV"
  [ -d "$KIT/node_modules/remotion" ] || echo "  Remotion, and its own browser   780 MB   in $KIT (460 MB of it is the browser)"
  whisper || echo "  speech model, at the first voice  480 MB"
  FREE=$(df -Pk "$HOME" | awk 'NR==2 { printf "%d", $4 / 1048576 }'); echo "  Free on this disk: $FREE GB. Allow a few minutes on a fast line, longer on a slow one."
}

install() {
  sizes
  if [ "$1" != --yes ]; then
    if [ -t 0 ]; then printf "Install these now? [y/N] "; read -r A; case "$A" in y|Y|yes) ;; *) echo "Nothing installed."; exit 0 ;; esac
    else echo "Nothing installed yet. When the user has said yes: setup.sh install --yes"; exit 0; fi
  fi
  mkdir -p "$SHARED"
  if [ "$OS" = Darwin ]; then
    if ! node_ok || ! have ffmpeg || [ -z "$(pybin)" ]; then
      if ! have brew; then
        echo "Homebrew is needed to install Node, ffmpeg and Python on a Mac. It asks for your Mac password, so run it yourself:"
        echo '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
        echo "then run setup.sh install again."; exit 1
      fi
      node_ok || brew install node
      have ffmpeg || brew install ffmpeg
      [ -n "$(pybin)" ] || [ -x "$VENV/bin/python" ] || brew install python@3.12
    fi
  else
    NEED=""
    node_ok || NEED="$NEED nodejs npm"
    have ffmpeg || NEED="$NEED ffmpeg"
    [ -n "$(pybin)" ] || NEED="$NEED python3 python3-venv"
    if [ -n "$NEED" ]; then
      echo "Install these with your package manager (needs your password), then run setup.sh install again:"
      echo "  sudo apt-get update && sudo apt-get install -y$NEED   (Node must be 20 or newer: https://nodejs.org)"; exit 1
    fi
  fi
  if ! [ -x "$VENV/bin/python" ]; then echo "creating the Python environment in $VENV"; $(pybin) -m venv "$VENV"; fi
  echo "1 of 3  Python packages"
  "$VENV/bin/python" -m pip install -q --upgrade pip
  venv_ok || "$VENV/bin/python" -m pip install --progress-bar on numpy faster-whisper
  mkdir -p "$KIT"; cp "$SKILL/templates/remotion/package.json" "$KIT/package.json"
  echo "2 of 3  Remotion"
  (cd "$KIT" && npm install --no-fund --no-audit --loglevel=error)
  echo "3 of 3  Remotion's own browser (a 140 MB download, 460 MB on the disk)"
  (cd "$KIT" && npx --yes remotion browser ensure) || echo "  the browser did not download now; the first render tries again"
  echo "On the disk: $(du -sh "$SHARED" | cut -f1) in $SHARED"
  check
}

new() {
  NAME="$1"; [ -n "$NAME" ] || { echo "usage: setup.sh new 001-what-if-story"; exit 1; }
  D="$HOME_DIR/$NAME"; [ -e "$D" ] && { echo "$D already exists"; exit 1; }
  [ -d "$KIT/node_modules/remotion" ] || { echo "Remotion is not installed yet: run setup.sh install"; exit 1; }
  mkdir -p "$D"/{voice/orig,music,sfx,out,stills,notes,remotion/public}
  cp -R "$SKILL/templates/project/." "$D/"
  cp "$SKILL"/scripts/*.py "$SKILL"/scripts/finish.sh "$D/"
  cp "$SKILL"/templates/remotion/{package.json,render.mjs,stills.mjs,shots.mjs,tsconfig.json} "$D/remotion/"
  SRC="$SKILL/templates/remotion/src"
  if [ "$2" = demo ]; then cp -R "$SRC" "$D/remotion/src"; cp "$SKILL"/templates/demo/{project.json,script.md} "$D/"; cp "$SKILL"/templates/demo/timeline.json "$D/remotion/src/timeline.json"; cp "$SKILL"/templates/demo/conf.json "$D/remotion/src/conf.json"
  else   # a clean video: the engine and a one-shot starter, none of the demo film
    mkdir -p "$D/remotion/src/film"
    cp "$SRC"/{index.ts,Root.tsx,conf.json,timeline.json} "$D/remotion/src/"
    cp -R "$SRC/engine" "$D/remotion/src/engine"
    cp "$SRC/film/CastTest.tsx" "$SRC/film/Scratch.tsx" "$SKILL"/templates/starter/film/Video.tsx "$D/remotion/src/film/"
  fi
  ln -s "$KIT/node_modules" "$D/remotion/node_modules"
  printf '#!/bin/sh\nexec "%s" "$@"\n' "$VENV/bin/python" > "$D/py"; chmod +x "$D/py" "$D"/*.sh
  "$VENV/bin/python" - "$D" "$NAME" "$HOME_DIR/channel.json" <<'PY'
import json, sys, os
d, name, ch = sys.argv[1:4]
p = json.load(open(f'{d}/project.json')); p['slug'] = name
if os.path.exists(ch):   # what stays the same in every video of a channel
    c = json.load(open(ch))
    for k in ('handle', 'wpm'):
        if c.get(k): p[k] = c[k]
    if c.get('voices'): p['voices'].update(c['voices'])
json.dump(p, open(f'{d}/project.json', 'w'), indent=1)
PY
  [ "$2" = demo ] || (cd "$D" && ./py est-timeline.py >/dev/null)
  echo "$D"
}

demo() {
  [ -f "$HOME_DIR/channel.json" ] || echo "note: no channel.json yet, so the demo shows @yourchannel. Ask for the handle first."
  D=$(new "${1:-000-demo}" demo | tail -1)
  cd "$D"
  ./py checkcues.py || true
  cd remotion && node shots.mjs 0.5 out/demo > /dev/null
  cd .. && ./py mksheets.py remotion/out/demo 12 480
  echo "demo ready: $D (contact sheets in remotion/out/sheets/; the timing is the real timing of the demo voice, the voice files are not shipped)"
}

case "$1" in
  check) check ;; install) install "$2" ;; new) new "$2" "$3" ;; demo) demo "$2" ;;
  *) echo "usage: setup.sh check | install [--yes] | new 001-what-if-story | demo"; exit 1 ;;
esac
