#!/bin/bash
# APK 만들기. 필요: ANDROID_HOME(platforms;android-35, build-tools;35.0.0), KEYSTORE, KEY_PASS
# 키 파일과 비밀번호는 저장소에 올리지 않는다. 같은 키로 서명해야 덮어 설치할 수 있다.
set -e; cd "$(dirname "$0")/.."; CODE=1; NAME=1.0
grep -q "int APP = $CODE;" app/src/game/thirteenthbell/app/MainActivity.java || { echo "MainActivity의 APP 번호가 다릅니다"; exit 1; }
BT="$ANDROID_HOME/build-tools/35.0.0"; JAR="$ANDROID_HOME/platforms/android-35/android.jar"; rm -rf build; mkdir -p build/{assets,classes,dex}; cp -r game build/assets/
"$BT/aapt2" compile --dir app/res -o build/res.zip
"$BT/aapt2" link -o build/raw.apk -I "$JAR" --manifest app/AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 35 --version-code $CODE --version-name $NAME -A build/assets build/res.zip
javac -source 11 -target 11 -Xlint:-options -Xlint:-deprecation -classpath "$JAR" -d build/classes app/src/game/thirteenthbell/app/*.java
"$BT/d8" --release --min-api 24 --lib "$JAR" --output build/dex $(find build/classes -name '*.class'); (cd build/dex && zip -q ../raw.apk classes.dex)
"$BT/zipalign" -f 4 build/raw.apk build/aligned.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias bell --ks-pass env:KEY_PASS --key-pass env:KEY_PASS --out build/thirteenth-bell.apk build/aligned.apk
"$BT/apksigner" verify --min-sdk-version 24 build/thirteenth-bell.apk && ls -l build/thirteenth-bell.apk
