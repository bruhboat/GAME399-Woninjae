# 360 VR 투어

- 화면: `index.html`, `js/viewer.js`(WebGL/WebXR), `js/app.js`(투어), `js/editor.js`(에디터, `?edit`)
- 내용: `tour.js` (`window.TOUR = JSON;` 형식. 주석은 줄 전체 `//`만. 에디터가 이 파일을 다시 쓴다)
- 서버: `server.py` (127.0.0.1 전용, Range 지원, 에디터 `/api/*`). 저장 전 내용은 `backup/`에 남는다.
- 사용자는 에디터를 열어 둔 채 일할 수 있다. `tour.js`를 고쳤으면 에디터를 새로고침하라고 알려 준다(에디터는 그 사이 바뀐 파일을 덮어쓰지 않고 경고한다).
- `360_videos/` 원본과 사용자가 넣은 `media/audio`, `media/photo` 파일은 지우거나 덮어쓰지 않는다.
- 영어: `tour.js`의 같은 이름 + `En`(`titleEn`, `subtitleEn`, `nameEn`, `labelEn`, `textEn`, `captionEn`), 화면 글자는 `js/app.js`의 `UI`. 한자는 번역하지 않고 그대로 둔다. `audioEn`·`photosEn`·`iconEn`은 ENG 전용 값으로, 없으면 KOR 것을 쓰고 빈 값(`""`, `[]`)이면 ENG에는 없음(아이콘은 자동)이라는 뜻이다. "영어 번역 다시 맞춰 줘"는 한국어와 어긋나거나 빈 `En`만 고친다.
- 퀴즈: `tour.js`의 `quiz`(`label`, `spot`, `yaw`, `pitch`, `items[]`: `text`, `choices[].text`, `answer`(0부터), `why`, `askAudio`, `audio`와 각각의 `En`; `askAudio`는 문제가 나오면 재생되고 답을 고르면 멈춤, `audio`는 정답일 때만 재생. 녹음 원본은 `Assets/Audio/{Korean,English} Recordings/Quiz/Questions·Answers`의 Q1…, A1…). 모든 장소를 둘러본 뒤 `spot`에서만 보인다. 화면은 `js/app.js`의 "퀴즈"(PC는 DOM, VR은 캔버스). `퀴즈.md`는 처음 문항의 기록이고 투어는 `tour.js`를 쓴다.
- 제사상 차리기: 퀴즈를 처음 열면 먼저 나오는 미니게임(후손을 도와 제대로 모셔지지 못한 조상님께 상을 차려 드리고 나면 퀴즈로 넘어간다. 조상님은 화면에 나오지 않는다. 한 번 마치면 그 방문 동안은 퀴즈가 바로 열림). `js/app.js`의 "제사상 차리기"(`RITE`: 음식·자리·대사, PC는 끌어 놓기, VR은 골라서 누르기), 그림은 `media/rite/`(원본 `Assets/Art`를 줄인 것). 자리는 일반적인 전통 상차림이며 원인재 진설도가 생기면 `u`, `v`를 고친다.
- 배경 음악·현장음: "둘러보기 시작"을 누르면 둘 다 켜진다(에디터는 꺼진 채). 현장음 크기는 `js/app.js`의 `AMB_VOL`. 켜고 끄기는 오른쪽 위 톱니바퀴 "설정"(배경 음악, 현장음, 전체 화면. 사진·일시정지·미니게임·퀴즈 창이 열려 있으면 숨는다). 파일은 `Assets/Audio/Music/Hanok Tranquility (1).mp3`(`js/app.js`의 `MUSIC`), 해설·퀴즈 음성이 나오면 작아진다.
- 일시정지: 아무 창·메뉴도 열려 있지 않을 때 Esc나 하단 메뉴의 "일시정지" 버튼(휴대폰용, 열린 해설·목록은 닫고 연다)으로 연다(계속하기, 처음부터 다시 = 새로 불러오기). 열린 것이 있으면 Esc는 그것을 닫는다. 에디터와 VR에서는 쓰지 않는다. `js/app.js`의 "일시정지".
- 왼쪽 아래 장소 버튼(`#spots`)은 에디터에서만 보인다. 투어에서는 바닥 화살표로만 이동한다. 투어에서는 오른쪽 클릭 메뉴도 막는다(에디터는 그대로).
- 불투명 배경의 `position:sticky` 층을 화면 위에 만들지 않는다(일부 GPU에서 상하가 뒤집힌 자리에 흰 상자가 그려진다).

## "영상 수정 요청 처리해 줘"
1. `video_requests.json`에서 `status`가 `open`인 항목을 읽는다. `memo`는 사용자의 바람이고, `from`/`to`는 에디터에서 본 재생 시각(초)이다.
2. `source_from`/`source_to`는 원본 기준으로 환산한 시각이다(재생 t초 = 원본 `start + 1 + t`초). 요청을 남긴 뒤 `clips.json`이 바뀌었어도 `source_*`는 그대로 쓸 수 있다.
3. `tools/clips.json`을 고친다. 첫 1초는 반복 이음새로 끝에 붙으므로 **`start = source_from - 1`**, `end = source_to`. 원본 범위를 벗어나지 않게 하고, 경계에 촬영자나 사람이 걸리지 않는지 프레임을 뽑아 확인한다. 구간은 4초 이상.
4. 변환: `& "C:\Program Files\Blender Foundation\Blender 5.2\5.2\python\bin\python.exe" tools\stitch.py <장소id>` (장소당 1~3분, mp4와 대기 화면 jpg를 새로 만든다)
5. 결과를 확인한 뒤 해당 항목의 `status`를 `"done"`으로 바꾸고 `reply`에 무엇을 했는지 한 문장으로 쓴다.

`ffmpeg`는 BlueStacks에 들어 있는 4.4를 쓴다(AAC 디코더와 PNG 디코더가 없음).
