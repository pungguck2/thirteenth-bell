#!/bin/bash
# 자동 업데이트 시험. 주소를 주면 실제 저장소에서도 받아 본다.
set -e; cd "$(dirname "$0")/.."; o=$(mktemp -d); javac -d "$o" app/src/game/thirteenthbell/app/Updater.java app/test/UpdaterTest.java; java -cp "$o" game.thirteenthbell.app.UpdaterTest "$@"; rm -r "$o"
