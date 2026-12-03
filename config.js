/*
 * ================================================================
 *  엠티처 활용 유형 테스트 · 설정 파일 (config.js)
 * ================================================================
 *  문구, 문항, 유형, 서비스, 링크는 모두 이 파일에서 고칩니다.
 *  index.html은 건드리지 않아도 됩니다.
 *
 *  고칠 때 지킬 것 (이것만 지키면 깨지지 않아요)
 *   1. 글자는 항상 큰따옴표 " " 안에 씁니다.
 *      글자 안에 큰따옴표를 넣고 싶으면 앞에 \ 를 붙입니다.  예) "\"왜 그럴까?\""
 *   2. 항목과 항목 사이에는 쉼표(,)를 넣습니다.
 *   3. 중괄호 { } 와 대괄호 [ ] 의 짝을 지웁니다.
 *   4. 고친 뒤 index.html 주소 뒤에 ?check 를 붙여 열면
 *      (예: https://내-사이트/index.html?check) 설정 점검 결과가 화면에 나옵니다.
 *
 *  고친 내용이 휴대폰에 바로 안 보이면 index.html 안의
 *  config.js?v=1 의 숫자를 하나 올려 주세요(README "캐시" 항목 참고).
 * ================================================================
 */
window.QUIZ_CONFIG = {

  /* ---------- 화면 문구 ---------- */
  texts: {
    eyebrow: "초등 선생님을 위한 유형 테스트",
    title: "나에게 맞는\n엠티처 활용 유형은?",       // \n 은 줄바꿈
    titleHighlight: "엠티처 활용 유형",             // 제목 안에서 청록색으로 강조할 부분. 비우려면 ""
    intro: "6문항 · 1분",                          // 청록 꼬리표
    introPrize: "🎁 응모하면 네이버페이 5천 원",     // 흰 꼬리표. 비우려면 ""
    introSub: "수업 스타일로 알아보는 나의 엠티처 활용 유형",
    startButton: "테스트 시작하기",
    prevButton: "이전",
    resultLabel: "나의 엠티처 활용 유형은",
    servicesTitle: "{type} 선생님께 추천해요",       // {type} 자리에 유형 이름
    serviceButton: "바로가기",
    applyTitle: "🎁 테스트 참여 이벤트에 응모하세요",
    // 경품 안내 카드. icon 은 그림 글자(이모지), label 은 위쪽 작은 꼬리표, text 는 경품, sub 는 조건(선택). 비우려면 []
    applyPrizes: [
      { icon: "💚", label: "선착순 200명", text: "네이버페이 5천 원" },
      { icon: "🍪", label: "10명 선정", text: "학교로 간식 상자", sub: "첫인상·활용 사례를 남겨 주신 선생님 중" }
    ],
    applyCondition: "※ 엠티처 정회원만 응모할 수 있어요.",   // 경품 아래 한 줄. 비우려면 ""
    applySteps: [                                       // 응모 순서 안내. 비우려면 []
      "아래 응모하기를 누르면 구글 폼이 새 창으로 열려요.",
      "결과 유형이 골라져 있어요. 다음을 눌러 추천 서비스를 확인해요.",
      "마지막 쪽에서 정회원 확인, 이름·연락처·지역·학교를 적고 제출하면 응모 끝!"
    ],
    applyNote: "이 테스트 페이지는 개인정보를 받지 않아요. 응모 정보는 구글 폼에서만 받아요.",
    applyButton: "응모하기",
    applyPending: "응모 폼 연결 전이에요",               // ?check 로 열었을 때, 폼 주소가 비어 있으면 보이는 글자
    shareButton: "결과 공유하기",
    retryButton: "다시 하기",
    // 공유 메시지. {type} 자리에 결과 유형 이름이 들어갑니다. 주소는 항상 테스트 시작 주소입니다.
    shareTitle: "나에게 맞는 엠티처 활용 유형은?",
    shareText: "나는 {type}! 선생님의 엠티처 활용 유형은? 6문항으로 알아보세요.",
    copied: "링크를 복사했어요",
    copyFailed: "아래 주소를 길게 눌러 복사해 주세요"
  },

  /* ---------- 로고 (선택) ----------
   * 로고 파일을 images 폴더에 넣고 파일 이름을 적습니다. 비워 두면 그 자리의 로고가 숨겨집니다.
   * logo: 시작 화면 위쪽과 결과 화면 위쪽에 나오는 로고
   * footerLogo: 모든 화면 맨 아래에 작게 나오는 회사 로고
   * 지금 파일은 엠티처 초등 사이트(e.m-teacher.co.kr)의 상단 로고와 하단 미래엔 로고입니다. */
  logo: "images/mteacher-logo.svg",
  logoAlt: "엠티처 초등",
  footerLogo: "images/mirae-n-logo.svg",
  footerLogoAlt: "미래엔",

  /* ---------- 시작 화면 아이콘 (선택) ----------
   * 시작 화면 아래쪽에 서비스 아이콘을 4개씩 줄지어 보여 줍니다.
   * 아래 services 의 name 과 똑같이 적으면 그 서비스의 icon 그림을 씁니다. 비우려면 [] */
  startIcons: ["모아보드", "교실마블", "카드톡", "상상 실험실", "디지털 지도", "MakeX", "초코클래스", "엠리서치"],

  /* ---------- 공유 주소 (선택) ----------
   * 비워 두면 지금 열린 페이지 주소(물음표 뒤는 뺀 주소)를 공유합니다.
   * 주소를 고정하고 싶을 때만 적습니다. 예) "https://내-사이트-주소/" */
  shareUrl: "",

  /* ---------- 구글 폼 (응모하기) ----------
   * formBaseUrl: 구글 폼의 viewform 주소. 비워 두면 응모하기 버튼이 숨겨집니다.
   *   예) "https://docs.google.com/forms/d/e/1FAIpQL.../viewform"
   *   forms.gle 로 시작하는 짧은 주소는 미리 채우기가 안 되니 쓰지 마세요.
   * entryIds: 폼 각 질문의 entry 번호. 찾는 방법은 README를 보세요.
   *   비어 있는 항목은 링크에서 빠집니다.
   *   지금 폼에는 '결과 유형' 칸만 있습니다. q1~q6 은 문항별 답까지 폼에 받을 때만 채웁니다. */
  //   2026-12-03 google-form-setup.gs 로 만든 폼 "엠티처 활용 유형 테스트 이벤트 응모"
  formBaseUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc_2uKyoWzkx2QWqIZpt_EXew5CttadWhB2Y1L-k_k1lK91Tg/viewform",
  entryIds: {
    resultType: "entry.1601039313",   // 결과 유형
    q1: "",
    q2: "",
    q3: "",
    q4: "",
    q5: "",
    q6: ""
  },

  /* ---------- 익명 참여 집계 (선택, 기본 꺼짐) ----------
   * 비워 두면 아무 것도 보내지 않습니다.
   * Google Apps Script 웹 앱 주소를 넣으면, 결과 화면이 뜰 때 한 번
   * 결과 유형과 Q1~Q6 답, 시각만 보냅니다. (README "익명 참여 집계" 참고) */
  statsEndpoint: "",

  /* ---------- 유형 ----------
   * id: 영어 소문자 이름(바꾸면 아래 서비스·문항도 같이 바꿔야 합니다)
   * color: 강조 색. 흰 글자가 잘 보이도록 진한 색을 씁니다.
   *        (엠티처 사이트 톤: 코랄·남색(AI클래스)·청록(대표색)·진분홍·초록) */
  types: [
    { id: "collector", name: "생각 수집가형",  desc: "아이들 목소리로 수업을 채우는 선생님",     color: "#C8461A" },
    { id: "player",    name: "놀이판 설계자형", desc: "수업을 한 판의 게임으로 만드는 선생님",     color: "#4145A0" },
    { id: "explorer",  name: "호기심 탐험가형", desc: "질문과 탐구로 깊이 파고드는 선생님",       color: "#00817E" },
    { id: "maker",     name: "금손 제작자형",  desc: "내 손으로 만든 자료와 기기로 수업하는 선생님", color: "#C2185B" },
    { id: "coach",     name: "기본기 코치형",  desc: "빈틈없는 준비로 기초를 다지는 선생님",     color: "#2E7D32" }
  ],

  /* ---------- 배지 색 ----------
   * 서비스의 badges 에 적은 글자와 이름이 같아야 색이 입혀집니다.
   * 여기에 없는 배지는 회색으로 보입니다.
   * 엠티처 사이트의 배지 색을 따르되, 흰 글자가 잘 읽히도록 업데이트(코랄)는 조금 진하게 했습니다. */
  badgeColors: {
    "NEW":     { bg: "#DC143C", fg: "#FFFFFF" },
    "업데이트": { bg: "#C8461A", fg: "#FFFFFF" },
    "AI클래스": { bg: "#4145A0", fg: "#FFFFFF" }
  },

  /* ---------- 추천 서비스 ----------
   * type: 위 유형의 id. 유형마다 2~3개를 권장합니다(적은 순서대로 보입니다).
   * badges: 배지 목록. 없으면 [] 로 둡니다.
   * desc: 소개 문구. 비워 두거나 "TODO"로 시작하면 문구 줄이 숨겨집니다.
   * icon: 아이콘 파일(images 폴더). 비워 두면 서비스 이름 첫 글자가 들어간 네모가 보입니다.
   *       아이콘과 주소는 2026-12-03 엠티처 초등 메인 화면(e.m-teacher.co.kr)에서 가져왔습니다.
   * url: 바로가기 주소. */
  services: [
    { name: "모아보드",          type: "collector", badges: [], desc: "생각을 모으고, 나누고, 함께 완성해요!",              icon: "images/moaboard.png", url: "https://q.mirae-n.com/yTt3E" },
    { name: "엠리서치",          type: "collector", badges: [],            desc: "우리 반의 새로운 온라인 조사 도구!",                icon: "images/mresearch.png", url: "https://mresearch.m-teacher.co.kr/teacher" },

    { name: "교실마블",          type: "player",    badges: [],            desc: "교실에서 펼쳐지는 즐거운 배움의 한 판!",            icon: "images/classmarble.png", url: "https://classmarble.m-teacher.co.kr/teacher" },
    { name: "카드톡",            type: "player",    badges: [],        desc: "뒤집고, 맞추고, 바꾸고! 디지털 카드 게임",          icon: "images/cardtalk.png", url: "https://q.mirae-n.com/DEw79" },
    { name: "퀴즈온",            type: "player",    badges: [],        desc: "퀴즈로, 더 재미있게!",                              icon: "images/quizon.svg", url: "https://aiclass.m-teacher.co.kr/#/teacher/elem/quiz-on" },

    { name: "상상 실험실",        type: "explorer",  badges: [],            desc: "우리 반 학생들이 과학자가 되는 곳, 상상 실험실!",    icon: "images/imagination-lab.png", url: "https://q.mirae-n.com/3MnPy" },
    { name: "디지털 지도",        type: "explorer",  badges: [],        desc: "지도 위에 펼쳐지는 교과서",                       icon: "images/digital-map.png", url: "https://q.mirae-n.com/pN8Gk" },
    { name: "주제별 매트릭스",     type: "explorer",  badges: [],        desc: "주제별로 완성하는 깊이 있는 주제 학습",             icon: "images/topic-matrix.png", url: "https://q.mirae-n.com/7n9Ge" },

    { name: "MakeX",            type: "maker",     badges: [],        desc: "카드뉴스부터 문항까지! 원하는 대로, 교사용 저작도구", icon: "images/makex.png", url: "https://q.mirae-n.com/GjbB2" },
    { name: "애플 넘버스 교과서",  type: "maker",     badges: [],                 desc: "2022개정 교과서를 iPad로 수업해 보세요",           icon: "images/numbers-textbook.png", url: "https://q.mirae-n.com/2FFla" },

    { name: "초코클래스",         type: "coach",     badges: [],                 desc: "초등 공부 코어, 미래엔 디지털 학습 솔루션!",        icon: "images/chococlass.png", url: "https://www.miraenchoco.com/brand/chococlass" },
    { name: "전 과목 교과서 준비물", type: "coach",     badges: [],                 desc: "미래엔 엠티처몰",                                icon: "images/supplies.png", url: "https://www.m-teachermall.co.kr/category/5907" },
    { name: "AI 학습지",          type: "coach",     badges: [],        desc: "자동채점 학습지 생성부터 간편 공유",                 icon: "images/ai-worksheet.svg", url: "https://aiclass.m-teacher.co.kr/#/teacher/elem/worksheet/%EC%A3%BC%EC%A0%9C%EB%B3%84%ED%95%99%EC%8A%B5" }
  ],

  /* ---------- 문항 ----------
   * options 안의 이름(collector 등)은 그 보기를 고르면 1점을 받는 유형입니다.
   * 보기는 화면에서 문항마다 무작위 순서로 섞여 보입니다. */
  questions: [
    {
      title: "월요일 1교시, 수업을 여는 방식은?",
      options: {
        collector: "주말 이야기부터 나눈다",
        player:    "게임 한 판으로 잠을 깨운다",
        explorer:  "\"왜 그럴까?\" 질문을 던진다",
        maker:     "직접 만든 자료를 화면에 띄운다",
        coach:     "바로 교과서를 편다"
      }
    },
    {
      title: "수업을 준비할 때 나는?",
      options: {
        collector: "아이들 생각부터 물어본다",
        player:    "어떻게 놀이로 바꿀지 궁리한다",
        explorer:  "실험과 자료 조사부터 한다",
        maker:     "자료를 직접 만든다",
        coach:     "준비물과 학습지를 챙긴다"
      }
    },
    {
      title: "우리 반 아이들 눈이 가장 반짝일 때는?",
      options: {
        collector: "친구 생각에 댓글을 달 때",
        player:    "승부가 걸린 게임을 할 때",
        explorer:  "실험하고 지도를 탐색할 때",
        maker:     "태블릿으로 새로운 활동을 할 때",
        coach:     "스스로 해내고 \"다 했어요!\" 외칠 때"
      }
    },
    {
      title: "단원 마무리, 나의 선택은?",
      options: {
        collector: "서로 배운 점을 모아 본다",
        player:    "게임과 퀴즈로 복습한다",
        explorer:  "주제로 엮어 깊이 정리한다",
        maker:     "내가 만든 문항으로 확인한다",
        coach:     "수준별 학습지로 차근차근 복습한다"
      }
    },
    {
      title: "갑자기 생긴 자투리 10분에는?",
      options: {
        collector: "\"오늘 수업 어땠어?\" 즉석 조사",
        player:    "퀴즈나 카드 게임 한 판",
        explorer:  "지도 위 짧은 여행",
        maker:     "다음 수업 자료 손보기",
        coach:     "준비물 점검"
      }
    },
    {
      title: "새 학기에 가장 먼저 하는 일은?",
      options: {
        collector: "우리 반 알아가기 설문",
        player:    "학급 놀이 목록 만들기",
        explorer:  "한 해 프로젝트 주제 구상",
        maker:     "수업 자료 틀과 기기 세팅",
        coach:     "준비물 정리와 주문"
      }
    }
  ]
};
