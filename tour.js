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
          "yaw": -9.2,
          "arriveYaw": -35,
          "pitch": -22.9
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
          "audio": "media/audio/신도비.wav",
          "photos": [
            {
              "src": "media/photo/스크린샷_2026-11-23_224610.png",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Sindobi.wav"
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
          "audio": "media/audio/첨소문.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261124_001601248.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Cheomsomun_Gate.wav"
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
          "yaw": -61.7,
          "arriveYaw": 0,
          "pitch": -15.6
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
          "audio": "media/audio/누마루-3.wav",
          "photos": [
            {
              "src": "media/photo/pond-numaru.jpg",
              "caption": ""
            }
          ],
          "audioEn": "media/audio/Numaru.wav"
        },
        {
          "id": "pond-water",
          "label": "방 지 (方池)",
          "labelEn": "Bangji Pond (方池)",
          "yaw": 177.4,
          "pitch": -9.5,
          "text": "'하늘은 둥글고 땅은 네모나다'는 동양의 전통 우주관을 반영해 사각형으로 조성한 연못이며, 우리나라 전통 건축과 조경에서 자주 볼 수 있는 양식입니다. 화재를 막고 기운을 다스린다는 풍수적·상징적 의미를 담고 있습니다.",
          "textEn": "This pond was made square to reflect the traditional East Asian view of the universe that 'heaven is round and earth is square,' a style often seen in traditional Korean architecture and landscaping. In feng shui and symbolic terms, it is meant to ward off fire and keep the energy of the site in balance.",
          "audio": "media/audio/방지-2.wav",
          "photos": [
            {
              "src": "media/photo/pond-water.jpg",
              "caption": ""
            }
          ],
          "audioEn": "media/audio/Bangji_Pond.wav"
        },
        {
          "id": "pond-3",
          "label": "주련 1",
          "labelEn": "Juryeon 1",
          "yaw": -46.4,
          "pitch": -0.1,
          "text": "명인승휴 유래천력 (明禋承休 有來千曆)\n\n\"명인사(明禋舍), 승휴당(承休堂)과 함께 천년 만년 유지하리라.\"\n\n주련은 기둥에 세로로 걸어 두는 글귀입니다. 이 구절에는 원인재 경내의 두 건물 이름이 들어 있습니다. '명인'은 정결하게 올리는 제사를, '승휴'는 조상의 복을 이어받음을 뜻하며, 조상을 모시는 일이 오래도록 이어지기를 바라는 마음을 담고 있습니다.",
          "textEn": "Myeongin seunghyu, yurae cheollyeok (明禋承休 有來千曆)\n\n\"Together, Myeonginsa (明禋舍) and Seunghyudang (承休堂) will endure for thousands of years.\"\n\nJuryeon are lines of verse hung vertically on the pillars of a building. This one contains the names of two buildings in the Woninjae compound. 'Myeongin' means a rite offered with purity, and 'seunghyu' means receiving the blessings handed down by one's ancestors. The line expresses the wish that the rites for the ancestors will continue for ages to come.",
          "audio": "media/audio/주련_1.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Juryeon_1.wav"
        },
        {
          "id": "pond-4",
          "label": "주련 2",
          "labelEn": "Juryeon 2",
          "yaw": -33.2,
          "pitch": 0.1,
          "text": "안토돈인 염조수덕 (安土敦仁 念祖修德)\n\n\"곳에 따라 안정을 찾는다는 돈인재(敦仁齋)요, 선조를 생각하면 덕을 닦아야 한다는 율수실(聿修室)일세.\"\n\n돈인재와 율수실의 이름에 담긴 뜻을 풀어 주는 구절입니다. 앞부분은 『주역』의 '안토돈호인(安土敦乎仁)', 뒷부분은 『시경』의 '무념이조 율수궐덕(無念爾祖 聿脩厥德)'과 이어집니다. 머무는 곳에서 편안히 어짊을 두텁게 하고, 조상을 생각하며 덕을 닦으라는 가르침입니다.",
          "textEn": "Anto donin, yeomjo sudeok (安土敦仁 念祖修德)\n\n\"Doninjae (敦仁齋) is where one finds peace in one's place; Yulsusil (聿修室) is where one remembers the ancestors and cultivates virtue.\"\n\nThis line explains the meaning behind the names Doninjae and Yulsusil. Its first half echoes the Book of Changes (安土敦乎仁), and its second half echoes the Book of Songs (無念爾祖 聿脩厥德). It teaches us to be at peace where we live and deepen our benevolence, and to cultivate virtue as we remember our ancestors.",
          "audio": "media/audio/안토돈인.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428_01-2.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Juryeon_2.wav"
        },
        {
          "id": "pond-5",
          "label": "주련 3",
          "labelEn": "Juryeon 3",
          "yaw": 5,
          "pitch": 2.6,
          "text": "거거하옥 당량실욱 (渠渠廈屋 堂凉室燠)\n\n\"깊고도 넓은 재실 총총 들어섰으니, 온돌과 냉방 구비했어라.\"\n\n'당량실욱'은 마루는 시원하고 방은 따뜻하다는 뜻으로, 시원한 마루와 따뜻한 온돌방을 함께 갖춘 한옥의 특징을 보여 줍니다. '거거'는 집이 깊고 넓은 모습을 나타내며, 『시경』에도 '하옥거거(夏屋渠渠)'라는 표현이 나옵니다.",
          "textEn": "Geogeo haok, dangnyang siruk (渠渠廈屋 堂凉室燠)\n\n\"Deep and spacious, the ritual houses stand close together, furnished with warm ondol and cool rooms.\"\n\n'Dangnyang siruk' means that the wooden-floored hall is cool and the rooms are warm. It describes a feature of the traditional Korean house (hanok), which combines a breezy wooden floor with rooms heated by ondol, the underfloor heating system. 'Geogeo' describes a deep and spacious house, and a similar phrase (夏屋渠渠) appears in the Book of Songs.",
          "audio": "media/audio/거거하옥.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_232125428_02-2.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Juryeon_3.wav"
        },
        {
          "id": "pond-6",
          "label": "주련 4",
          "labelEn": "Juryeon 4",
          "yaw": 42,
          "pitch": 1.4,
          "text": "지정문화 월자당국 (指定文化 粤自當局)\n\n\"문화재의 지정은 당국의 올바른 정책일 거야.\"\n\n원인재가 문화재로 지정된 일을 담은 구절입니다. 조상과 건물을 기리는 다른 구절들과 달리, 문화유산을 지키는 오늘날의 이야기를 전합니다. 원인재는 현재 인천광역시 문화유산자료입니다.",
          "textEn": "Jijeong munhwa, wolja dangguk (指定文化 粤自當局)\n\n\"Designating it as cultural heritage must be the right policy of the authorities.\"\n\nThis line refers to the designation of Woninjae as cultural heritage. While the other lines honor the ancestors and the buildings, this one tells a present-day story about protecting heritage. Woninjae is now listed as a Cultural Heritage Material of Incheon Metropolitan City.",
          "audio": "media/audio/지정문화.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_230729441-2.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Juryeon_4.wav"
        },
        {
          "id": "pond-7",
          "label": "주련 5",
          "labelEn": "Juryeon 5",
          "yaw": 54.3,
          "pitch": 0.4,
          "text": "원인재흘 휘비조혁 (源仁齋屹 翬飛鳥革)\n\n\"높직한 저 원인재, 꿩이 날고 새가 나는 듯하다네.\"\n\n우뚝 솟은 원인재의 모습을 꿩과 새가 날개를 펼치고 나는 모습에 빗댄 구절입니다. 궁실의 아름다움을 노래한 『시경』의 '여조사혁 여휘사비(如鳥斯革 如翬斯飛)'에서 온 표현입니다. '원인재'는 인천 이씨의 근원지라는 뜻입니다.",
          "textEn": "Woninjae heul, hwibi johyeok (源仁齋屹 翬飛鳥革)\n\n\"Woninjae stands tall, like a pheasant in flight, like a bird on the wing.\"\n\nThis line compares the towering form of Woninjae to pheasants and birds spreading their wings in flight. The expression comes from the Book of Songs (如鳥斯革 如翬斯飛), in a poem praising the beauty of a palace. The name 'Woninjae' means the place of origin of the Incheon Yi clan.",
          "audio": "media/audio/원인재흘.wav",
          "photos": [
            {
              "src": "media/photo/KakaoTalk_20261123_230729441_01-2.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Juryeon_5.wav"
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
          "audio": "media/audio/돈인재.wav",
          "photos": [
            {
              "src": "media/photo/court-main.jpg",
              "caption": ""
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Doninjae.wav"
        },
        {
          "id": "court-left",
          "label": "율수실 (聿修室)",
          "labelEn": "Yulsusil (聿修室)",
          "yaw": -72,
          "pitch": 14,
          "text": "승휴당과 함께 제사 준비를 돕고 문중 인사나 방문객이 기거, 수련하는 거처 역할을 맡습니다.\n",
          "textEn": "Together with Seunghyudang, it is used to help prepare for ancestral rites and serves as lodging where clan members and visitors stay and train.",
          "audio": "media/audio/율수실.wav",
          "photos": [
            {
              "src": "media/photo/court-left.jpg",
              "caption": "율수실 (서재)",
              "captionEn": "Yulsusil (Seojae, West Hall)"
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Yulsusil.wav"
        },
        {
          "id": "court-right",
          "label": "승휴당 (承休堂)",
          "labelEn": "Seunghyudang (承休堂)",
          "yaw": 78,
          "pitch": 14,
          "text": "전통 재실 구조에서 동재는 제례에 참여하는 제관들이 머물며 몸과 마음을 정갈히 하거나 후손들이 학문을 닦고 휴식하던 공간으로 쓰입니다.",
          "textEn": "In the traditional layout of a ritual house, the dongjae (east hall) was where officiants taking part in ancestral rites stayed to purify body and mind, and where descendants studied and rested.",
          "audio": "media/audio/승휴당.wav",
          "photos": [
            {
              "src": "media/photo/court-right.jpg",
              "caption": "승휴당 (동재)",
              "captionEn": "Seunghyudang (Dongjae, East Hall)"
            }
          ],
          "icon": "mix",
          "audioEn": "media/audio/Seunghyudang.wav"
        }
      ]
    }
  },
  "quiz": {
    "label": "원인재 퀴즈",
    "labelEn": "Woninjae Quiz",
    "spot": "court",
    "yaw": -36,
    "pitch": 4,
    "items": [
      {
        "id": "quiz-1",
        "text": "'첨소문'의 '첨소'는 무엇을 뜻하나요?",
        "textEn": "What does 'cheomso' in Cheomsomun Gate (瞻掃門) mean?",
        "choices": [
          {
            "text": "손님을 맞아 잔치를 베푸는 일",
            "textEn": "Holding a feast for guests"
          },
          {
            "text": "조상의 산소나 사당을 찾아뵙고 주변을 깨끗이 하는 일",
            "textEn": "Visiting ancestors' graves or shrines and keeping the surroundings clean"
          },
          {
            "text": "과거 시험을 준비하며 글을 읽는 일",
            "textEn": "Reading to prepare for the state examination"
          },
          {
            "text": "연못에 배를 띄우고 시를 짓는 일",
            "textEn": "Composing poems while boating on a pond"
          }
        ],
        "answer": 1,
        "why": "유교 예법에서 '첨소'는 성묘하고 잡초를 베며 주변을 정갈하게 하는 일을 뜻합니다.",
        "whyEn": "In Confucian etiquette, 'cheomso' means paying respects at the graves, cutting the weeds, and keeping the surroundings neat.",
        "audio": "media/audio/A1_KOR.wav",
        "audioEn": "media/audio/A1_ENG.wav",
        "askAudio": "media/audio/Q1_KOR.wav",
        "askAudioEn": "media/audio/Q1_ENG.wav"
      },
      {
        "id": "quiz-2",
        "text": "방 지를 네모난 모양으로 만든 까닭은 무엇인가요?",
        "textEn": "Why was Bangji Pond (方池) made square?",
        "choices": [
          {
            "text": "물고기를 기르기 쉬워서",
            "textEn": "It made raising fish easier"
          },
          {
            "text": "돌을 쌓기 쉬워서",
            "textEn": "It made stacking the stones easier"
          },
          {
            "text": "'하늘은 둥글고 땅은 네모나다'는 우주관을 담아서",
            "textEn": "It reflects the belief that 'heaven is round and earth is square'"
          },
          {
            "text": "주변 건물이 모두 네모나서",
            "textEn": "All the buildings around it are square"
          }
        ],
        "answer": 2,
        "why": "동양의 전통 우주관을 반영한 모양으로, 화재를 막고 기운을 다스린다는 의미도 담고 있습니다.",
        "whyEn": "Its shape reflects the traditional East Asian view of the universe. It is also meant to ward off fire and keep the energy of the site in balance.",
        "audio": "media/audio/A2_KOR.wav",
        "audioEn": "media/audio/A2_ENG.wav",
        "askAudio": "media/audio/Q2_KOR.wav",
        "askAudioEn": "media/audio/Q2_ENG.wav"
      },
      {
        "id": "quiz-3",
        "text": "돈인재, 율수실, 승휴당의 지붕에 얹은, 시간이 지날수록 푸른빛이 깊어지는 기와는 무엇인가요?",
        "textEn": "What covers the roofs of Doninjae, Yulsusil and Seunghyudang, turning a deeper blue-green over time?",
        "choices": [
          {
            "text": "동기와",
            "textEn": "Copper tiles"
          },
          {
            "text": "청자 기와",
            "textEn": "Celadon tiles"
          },
          {
            "text": "너와",
            "textEn": "Wooden shingles"
          },
          {
            "text": "볏짚",
            "textEn": "Rice straw"
          }
        ],
        "answer": 0,
        "why": "세 건물에 모두 동기와를 얹어 통일감을 줍니다.",
        "whyEn": "All three buildings are roofed with copper tiles, giving them a unified look.",
        "audio": "media/audio/A3_KOR.wav",
        "audioEn": "media/audio/A3_ENG.wav",
        "askAudio": "media/audio/Q3_KOR.wav",
        "askAudioEn": "media/audio/Q3_ENG.wav"
      },
      {
        "id": "quiz-4",
        "text": "전통 재실에서 승휴당과 같은 '동재'는 어떤 공간이었나요?",
        "textEn": "In a traditional ritual house, what was an east hall (dongjae) such as Seunghyudang (承休堂) used for?",
        "choices": [
          {
            "text": "곡식과 농기구를 보관하던 창고",
            "textEn": "Storing grain and farm tools"
          },
          {
            "text": "외적을 살피던 망루",
            "textEn": "Watching for enemies"
          },
          {
            "text": "말을 묶어 두던 마구간",
            "textEn": "Keeping horses"
          },
          {
            "text": "제관들이 머물며 몸과 마음을 정갈히 하던 곳",
            "textEn": "Lodging for officiants, who purified body and mind there"
          }
        ],
        "answer": 3,
        "why": "제례에 참여하는 제관들이 머물거나, 후손들이 학문을 닦고 휴식하던 공간입니다.",
        "whyEn": "Officiants taking part in ancestral rites stayed there, and descendants used it to study and rest.",
        "audio": "media/audio/A4_KOR.wav",
        "audioEn": "media/audio/A4_ENG.wav",
        "askAudio": "media/audio/Q4_KOR.wav",
        "askAudioEn": "media/audio/Q4_ENG.wav"
      },
      {
        "id": "quiz-5",
        "text": "주련 '원인재흘 휘비조혁(源仁齋屹 翬飛鳥革)'은 우뚝 솟은 원인재를 무엇에 빗대었나요?",
        "textEn": "In the juryeon 'Woninjae heul, hwibi johyeok (源仁齋屹 翬飛鳥革)', what is the towering Woninjae compared to?",
        "choices": [
          {
            "text": "구름 위로 오르는 용",
            "textEn": "A dragon rising above the clouds"
          },
          {
            "text": "날개를 펼치고 나는 꿩과 새",
            "textEn": "A pheasant and a bird in flight"
          },
          {
            "text": "바람에 흔들리는 소나무",
            "textEn": "A pine tree swaying in the wind"
          },
          {
            "text": "물 위에 핀 연꽃",
            "textEn": "A lotus blooming on the water"
          }
        ],
        "answer": 1,
        "why": "\"높직한 저 원인재, 꿩이 날고 새가 나는 듯하다네\"라는 뜻입니다.",
        "whyEn": "The line means \"Woninjae stands tall, like a pheasant in flight, like a bird on the wing.\"",
        "audio": "media/audio/A5_KOR.wav",
        "audioEn": "media/audio/A5_ENG.wav",
        "askAudio": "media/audio/Q5_KOR.wav",
        "askAudioEn": "media/audio/Q5_ENG.wav"
      }
    ]
  }
};
