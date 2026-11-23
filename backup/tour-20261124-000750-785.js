// ─────────────────────────────────────────────────────────────
// 투어 내용. 에디터(edit.bat)에서 고치거나 이 파일을 직접 고칩니다.
//   yaw   : 좌우 각도 (0 = 영상 정면, + 오른쪽, - 왼쪽, -180~180)
//   pitch : 상하 각도 (+ 위, - 아래)
//   주석은 줄 전체(// 로 시작하는 줄)로만 쓰고, 에디터로 저장하면 이 머리말만 남습니다.
// ─────────────────────────────────────────────────────────────
window.TOUR = {
  "title": "360° 원인재 둘러보기",
  "subtitle": "화살표로 걷고, 표식을 눌러 해설을 들어 보세요",
  "start": "gate",
  "spots": {
    "gate": {
      "name": "첨소문",
      "video": "media/video/gate.mp4",
      "poster": "media/video/gate.jpg",
      "startYaw": -20,
      "startPitch": 2,
      "links": [
        {
          "to": "pond",
          "label": "원인재 안으로",
          "yaw": 0,
          "arriveYaw": -35
        }
      ],
      "points": [
        {
          "id": "gate-stele",
          "label": "신도비 (神道碑)",
          "yaw": -93.1,
          "pitch": -17.1,
          "text": "인천 이씨의 중시조인 이허겸의 생애와 가문의 내력을 기리기 위해 세운 비석입니다. ",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/스크린샷_2026-11-23_224610.png",
              "caption": ""
            }
          ],
          "icon": "mix"
        },
        {
          "id": "gate-sign",
          "label": "안내문",
          "yaw": 31,
          "pitch": 2,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_223156944.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        },
        {
          "id": "gate-3",
          "label": "첨소문 (瞻掃門)",
          "yaw": 3.5,
          "pitch": 4.7,
          "text": "",
          "audio": "",
          "photos": [],
          "icon": "photo"
        }
      ]
    },
    "pond": {
      "name": "방 지와 돈인재의 누마루",
      "video": "media/video/pond.mp4",
      "poster": "media/video/pond.jpg",
      "startYaw": -35,
      "startPitch": 2,
      "links": [
        {
          "to": "gate",
          "label": "첨소문 밖으로",
          "yaw": 91,
          "arriveYaw": 180
        },
        {
          "to": "court",
          "label": "안마당으로",
          "yaw": -63,
          "arriveYaw": 0
        }
      ],
      "points": [
        {
          "id": "pond-numaru",
          "label": "누마루",
          "yaw": 4.6,
          "pitch": 28.6,
          "text": "돈인재의 맨 오른쪽 칸(우측 퇴칸) 바닥을 다른 마루보다 한 단 높게 띄우고 사방을 트여 놓아, 경치를 감상하거나 바람을 쐴 수 있는 대청 마루 공간입니다. ",
          "audio": "media/audio/pond-numaru.wav",
          "photos": [
            {
              "src": "media/photo/pond-numaru.jpg",
              "caption": ""
            }
          ]
        },
        {
          "id": "pond-water",
          "label": "방 지 (方池)",
          "yaw": 177.4,
          "pitch": -9.5,
          "text": "'하늘은 둥글고 땅은 네모나다'는 동양의 전통 우주관을 반영해 사각형으로 조성한 연못이며, 우리나라 전통 건축과 조경에서 자주 볼 수 있는 양식입니다. 화재를 막고 기운을 다스린다는 풍수적·상징적 의미를 담고 있습니다.",
          "audio": "media/audio/pond-water-tts.wav",
          "photos": [
            {
              "src": "media/photo/pond-water.jpg",
              "caption": ""
            }
          ]
        },
        {
          "id": "pond-3",
          "label": "주련 1",
          "yaw": -46.4,
          "pitch": -0.1,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        },
        {
          "id": "pond-4",
          "label": "주련 2",
          "yaw": -33.2,
          "pitch": 0.1,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428_01-2.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        },
        {
          "id": "pond-5",
          "label": "주련 3",
          "yaw": 5,
          "pitch": 2.6,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428_02-2.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        },
        {
          "id": "pond-6",
          "label": "주련 4",
          "yaw": 42,
          "pitch": 1.4,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_230729441-2.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        },
        {
          "id": "pond-7",
          "label": "주련 5",
          "yaw": 54.3,
          "pitch": 0.4,
          "text": "",
          "audio": "",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_230729441_01-2.jpg",
              "caption": ""
            }
          ],
          "icon": "photo"
        }
      ]
    },
    "court": {
      "name": "안마당",
      "video": "media/video/court.mp4",
      "poster": "media/video/court.jpg",
      "startYaw": 0,
      "startPitch": 2,
      "links": [
        {
          "to": "pond",
          "label": "연못 쪽으로",
          "yaw": 37,
          "arriveYaw": 100
        }
      ],
      "points": [
        {
          "id": "court-main",
          "label": "돈인재",
          "yaw": -1.5,
          "pitch": 15,
          "text": "마당 정면의 본채입니다. 돌 기단 위에 청기와 지붕을 얹었고, 가운데 현판이 걸려 있습니다.",
          "audio": "media/audio/court-main.wav",
          "photos": [
            {
              "src": "media/photo/court-main.jpg",
              "caption": "본채 정면 (360 영상에서 뽑은 임시 사진)"
            }
          ],
          "icon": "mix"
        },
        {
          "id": "court-left",
          "label": "율수실",
          "yaw": -72,
          "pitch": 14,
          "text": "마당 왼쪽에 마주 앉은 건물입니다. 앞에 툇마루가 길게 놓여 있습니다.",
          "audio": "media/audio/court-left.wav",
          "photos": [
            {
              "src": "media/photo/court-left.jpg",
              "caption": "왼쪽 건물 (360 영상에서 뽑은 임시 사진)"
            }
          ]
        },
        {
          "id": "court-right",
          "label": "승휴당",
          "yaw": 78,
          "pitch": 14,
          "text": "마당 오른쪽에 마주 앉은 건물입니다. 왼쪽 건물과 짝을 이루어 마당을 감쌉니다.",
          "audio": "media/audio/court-right.wav",
          "photos": [
            {
              "src": "media/photo/court-right.jpg",
              "caption": "오른쪽 건물 (360 영상에서 뽑은 임시 사진)"
            }
          ]
        }
      ]
    }
  }
};
