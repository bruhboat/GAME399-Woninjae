// ─────────────────────────────────────────────────────────────
// 투어 내용. 에디터(edit.bat)에서 고치거나 이 파일을 직접 고칩니다.
//   yaw   : 좌우 각도 (0 = 영상 정면, + 오른쪽, - 왼쪽, -180~180)
//   pitch : 상하 각도 (+ 위, - 아래)
//   주석은 줄 전체(// 로 시작하는 줄)로만 쓰고, 에디터로 저장하면 이 머리말만 남습니다.
// ─────────────────────────────────────────────────────────────
window.TOUR = {
  "title": "360° 원인재 둘러보기",
  "titleEn": "360° Tour of Woninjae",
  "subtitle": "화살표로 걷고, 버튼을 눌러 해설을 들어 보세요",
  "subtitleEn": "Walk with the arrows and press the buttons to hear the commentary",
  "start": "gate",
  "spots": {
    "gate": {
      "name": "첨소문",
      "nameEn": "Cheomsomun Gate",
      "video": "media/video/gate.mp4",
      "poster": "media/video/gate.jpg",
      "startYaw": -20,
      "startPitch": 2,
      "links": [
        {
          "to": "pond",
          "label": "원인재 안으로",
          "labelEn": "Into Woninjae",
          "yaw": 0,
          "arriveYaw": -35
        }
      ],
      "points": [
        {
          "id": "gate-stele",
          "label": "신도비 (神道碑)",
          "labelEn": "Sindobi Memorial Stele (神道碑)",
          "yaw": -93.1,
          "pitch": -17.1,
          "text": "인천 이씨의 중시조인 이허겸의 생애와 가문의 내력을 기리기 위해 세운 비석입니다. ",
          "textEn": "This stele was erected to honor the life of Yi Heo-gyeom, revered as the second founder (jungsijo) of the Incheon Yi clan, and the history of his family.",
          "audio": "media/audio/gate-stele-tts.wav",
          "photos": [
            {
              "src": "media/photo/스크린샷_2026-11-23_224610.png",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/gate-stele-en-tts-2.wav"
        },
        {
          "id": "gate-sign",
          "label": "안내문",
          "labelEn": "Information Sign",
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
          "labelEn": "Cheomsomun Gate (瞻掃門)",
          "yaw": 12.6,
          "pitch": 11.8,
          "text": "유교 예법에서 '첨소'는 조상의 산소나 사당을 찾아뵙고 잡초를 베며 주변을 정갈하게 청소하는 행위(성묘와 수호)를 뜻합니다.\n\n원래 건축 배치상으로는 후문 성격의 문이었으나, 1994년 이전 및 복원 이후 현재는 방문객과 후손들이 가장 먼저 드나드는 주출입문 역할을 하고 있습니다.\n",
          "textEn": "In Confucian etiquette, 'cheomso' means visiting the graves or shrines of one's ancestors, cutting the weeds, and keeping the surroundings clean and neat (paying respects at the graves and caring for them).\n\nIn the original layout this was a rear gate. Since the relocation and restoration in 1994, it has served as the main entrance, the first gate that visitors and descendants pass through.",
          "audio": "media/audio/gate-3-tts-2.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261124_001601248.jpg",
              "caption": ""
            }
          ],
          "icon": "mix"
        }
      ]
    },
    "pond": {
      "name": "방 지와 돈인재의 누마루",
      "nameEn": "Bangji Pond and the Numaru of Doninjae",
      "video": "media/video/pond.mp4",
      "poster": "media/video/pond.jpg",
      "startYaw": -35,
      "startPitch": 2,
      "links": [
        {
          "to": "gate",
          "label": "원인재 밖으로",
          "labelEn": "Out of Woninjae",
          "yaw": 91,
          "arriveYaw": 180
        },
        {
          "to": "court",
          "label": "안마당으로",
          "labelEn": "To the Inner Courtyard",
          "yaw": -63,
          "arriveYaw": 0
        }
      ],
      "points": [
        {
          "id": "pond-numaru",
          "label": "누마루",
          "labelEn": "Numaru (Raised Wooden Floor)",
          "yaw": 4.6,
          "pitch": 28.6,
          "text": "돈인재의 맨 오른쪽 칸(우측 퇴칸) 바닥을 다른 마루보다 한 단 높게 띄우고 사방을 트여 놓아, 경치를 감상하거나 바람을 쐴 수 있는 대청 마루 공간입니다. ",
          "textEn": "In the rightmost bay of Doninjae (the right-hand side bay), the floor is raised one step above the other wooden floors and left open on all sides. It is an open wooden-floored hall for enjoying the scenery and the breeze.",
          "audio": "media/audio/pond-numaru-tts.wav",
          "photos": [
            {
              "src": "media/photo/pond-numaru.jpg",
              "caption": ""
            }
          ],
          "audioEn": "media/audio/pond-numaru-en-tts.wav"
        },
        {
          "id": "pond-water",
          "label": "방 지 (方池)",
          "labelEn": "Bangji Pond (方池)",
          "yaw": 177.4,
          "pitch": -9.5,
          "text": "'하늘은 둥글고 땅은 네모나다'는 동양의 전통 우주관을 반영해 사각형으로 조성한 연못이며, 우리나라 전통 건축과 조경에서 자주 볼 수 있는 양식입니다. 화재를 막고 기운을 다스린다는 풍수적·상징적 의미를 담고 있습니다.",
          "textEn": "This pond was made square to reflect the traditional East Asian view of the universe that 'heaven is round and earth is square,' a style often seen in traditional Korean architecture and landscaping. In feng shui and symbolic terms, it is meant to ward off fire and keep the energy of the site in balance.",
          "audio": "media/audio/pond-water-tts-2.wav",
          "photos": [
            {
              "src": "media/photo/pond-water.jpg",
              "caption": ""
            }
          ],
          "audioEn": "media/audio/pond-water-en-tts.wav"
        },
        {
          "id": "pond-3",
          "label": "주련 1",
          "labelEn": "Juryeon 1",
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
          "labelEn": "Juryeon 2",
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
          "labelEn": "Juryeon 3",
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
          "labelEn": "Juryeon 4",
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
          "labelEn": "Juryeon 5",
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
      "nameEn": "Inner Courtyard",
      "video": "media/video/court.mp4",
      "poster": "media/video/court.jpg",
      "startYaw": 0,
      "startPitch": 2,
      "links": [
        {
          "to": "pond",
          "label": "연못 쪽으로",
          "labelEn": "Toward the Pond",
          "yaw": 37,
          "arriveYaw": 100
        }
      ],
      "points": [
        {
          "id": "court-main",
          "label": "돈인재 (敦仁齋)",
          "labelEn": "Doninjae (敦仁齋)",
          "yaw": -1.5,
          "pitch": 15,
          "text": "돈인재와 율수실 그리고 승휴당은 전통 서원이나 큰 재실에서 볼 수 있는 전형적인 '전학후묘(강당과 재실이 앞에 있고 묘역이 뒤에 있는 배치)' 구조를 이루며, 시간이 지날수록 푸른빛이 깊어지는 동기와를 얹어 통일감을 줍니다.\n\n돈인재는 원인재 경내에서 가장 큰 중심 건물로, 승기천과 오봉산 방향(동남향)을 바라보고 자리합니다. 문중 회의나 제례 모임, 향토사 및 전통 예절 교육이 열리는 강당 공간입니다.",
          "textEn": "Doninjae, Yulsusil and Seunghyudang form the 'jeonhak-humyo' layout typical of traditional Confucian academies and large ritual houses, with the lecture hall and ritual houses in front and the graves behind. All are roofed with copper tiles whose blue-green tone deepens over time, giving them a unified look.\n\nDoninjae is the largest and central building in the Woninjae compound, facing southeast toward Seunggicheon Stream and Obongsan Mountain. It is a lecture hall used for clan meetings, ancestral rite gatherings, and classes on local history and traditional etiquette.",
          "audio": "media/audio/court-main-tts.wav",
          "photos": [
            {
              "src": "media/photo/court-main.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/court-main-en-tts.wav"
        },
        {
          "id": "court-left",
          "label": "율수실 (聿修室)",
          "labelEn": "Yulsusil (聿修室)",
          "yaw": -72,
          "pitch": 14,
          "text": "승휴당과 함께 제사 준비를 돕고 문중 인사나 방문객이 기거, 수련하는 거처 역할을 맡습니다.\n",
          "textEn": "Together with Seunghyudang, it is used to help prepare for ancestral rites and serves as lodging where clan members and visitors stay and train.",
          "audio": "media/audio/court-left-tts.wav",
          "photos": [
            {
              "src": "media/photo/court-left.jpg",
              "caption": "율수실 (서재)",
              "captionEn": "Yulsusil (Seojae, West Hall)"
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/court-left-en-tts.wav"
        },
        {
          "id": "court-right",
          "label": "승휴당 (承休堂)",
          "labelEn": "Seunghyudang (承休堂)",
          "yaw": 78,
          "pitch": 14,
          "text": "전통 재실 구조에서 동재는 제례에 참여하는 제관들이 머물며 몸과 마음을 정갈히 하거나 후손들이 학문을 닦고 휴식하던 공간으로 쓰입니다.",
          "textEn": "In the traditional layout of a ritual house, the dongjae (east hall) was where officiants taking part in ancestral rites stayed to purify body and mind, and where descendants studied and rested.",
          "audio": "media/audio/court-right.wav",
          "photos": [
            {
              "src": "media/photo/court-right.jpg",
              "caption": "승휴당 (동재)",
              "captionEn": "Seunghyudang (Dongjae, East Hall)"
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/court-right-en-tts.wav"
        }
      ]
    }
  }
};
