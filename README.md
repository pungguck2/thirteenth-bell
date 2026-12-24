# 열세 번째 종소리

도트풍 턴제 스토리 RPG. 지금은 Stage 1까지 만들어져 있습니다.

- `game/`: 게임 본체. 앱은 켤 때마다 이 폴더의 `manifest.txt`를 보고 새 버전을 받습니다.
- `app/`: 안드로이드 앱 껍데기
- `tools/release.sh`: 게임을 고친 뒤 실행하고 `main`에 올리면 모든 앱에 반영됩니다.
- `tools/test-updater.sh`: 자동 업데이트 시험
- `tools/build-apk.sh`: APK 만들기 (서명 키는 저장소에 없습니다)

글꼴은 Galmuri(SIL OFL 1.1)이며, 라이선스는 `game/fonts/OFL.md`에 있습니다.
