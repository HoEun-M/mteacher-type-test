/**
 * ================================================================
 *  엠티처 활용 유형 테스트 · 응모용 구글 폼 (Google Apps Script)
 * ================================================================
 *  폼은 세 쪽으로 나뉩니다.
 *   ① 결과 유형  : 테스트 결과 화면에서 [응모하기]를 누르면 이미 골라져 있습니다.
 *   ② 추천 서비스 : ①에서 고른 유형의 쪽으로만 넘어갑니다(유형마다 다른 쪽).
 *                  서비스 소개·바로가기 링크, 맨 아래 첫인상·활용 사례 칸(선택)
 *   ③ 응모 정보  : 엠티처 정회원 확인, 이름, 휴대폰 번호, 지역(드롭다운), 세부 지역, 학교명, 개인정보 동의
 *
 *  함수 (편집기 위쪽 함수 선택에서 골라 [실행])
 *   - createEventForm          : 폼과 응답 시트를 새로 만들고, config.js 에 넣을 값을 [실행 로그]에 보여 줍니다.
 *                                한 번 실행할 때마다 폼이 새로 하나 생깁니다. 여러 번 누르지 마세요.
 *   - applyTextsToCurrentForm  : 지금 쓰는 폼(EDIT_FORM_ID)의 글만 아래 TEXTS·TYPE_PAGES 대로 다시 씁니다.
 *                                폼 주소·entry 번호·응답은 그대로입니다. 문구를 고친 뒤에는 이것만 실행하세요.
 *
 *  처음 쓰는 법 (README 2장에 순서대로 적어 두었습니다)
 *   1. https://script.google.com 에서 [새 프로젝트]를 만듭니다.
 *   2. 원래 있던 내용을 지우고 이 파일 내용을 통째로 붙여 넣은 뒤 저장합니다.
 *   3. 아래 TEXTS 의 문구(특히 개인정보 동의 문구, 당첨 발표)를 확인합니다.
 *   4. 함수 선택이 createEventForm 인지 보고 [실행]을 누릅니다. 처음 한 번은 권한 승인 창이 뜹니다.
 *   5. [실행 로그]에 나온 config.js 내용을 복사해 config.js 에 붙여 넣습니다.
 *
 *  유형 이름·서비스를 바꿨다면 아래 TYPE_PAGES 도 config.js 와 똑같이 고쳐 주세요.
 *  유형 이름이 다르면 응모 링크를 눌러도 결과 유형이 골라지지 않습니다.
 *  (node test.js 가 두 파일이 같은지 확인합니다)
 * ================================================================
 */

// 지금 쓰는 폼의 ID (폼 편집 주소의 /d/ 와 /edit 사이). applyTextsToCurrentForm 이 씁니다.
// 공개 저장소에는 비워 둡니다. Apps Script에 붙여 넣은 뒤 채우세요(담당자 PC의 local-notes.md 참고).
const EDIT_FORM_ID = '';

// 엠티처 회원가입 주소
const JOIN_URL = 'https://e.m-teacher.co.kr/pages/common/User/Join.mrn';

// 지역 드롭다운 보기 (광주·전남은 통합 지역으로 하나)
const REGIONS = ['서울', '부산', '대구', '인천', '대전', '울산', '세종', '경기',
                 '강원', '충북', '충남', '전북', '전남광주', '경북', '경남', '제주'];

// ----- 폼에 보이는 글 -----
// 제목(title)은 응답 시트의 열 이름이 됩니다.
const TEXTS = {
  formTitle: '엠티처 활용 유형 테스트 이벤트 응모 🎉',
  formDescription: [
    '유형 테스트에 참여해 주셔서 고마워요, 선생님! 😊',
    '',
    '🎁 이벤트 선물',
    '• 응모해 주신 선생님 선착순 200분께 네이버페이 5천 원을 드려요.',
    '• 추천 서비스의 첫인상이나 활용 사례를 남겨 주신 선생님 중 10분을 골라 학교로 간식 상자를 보내 드려요 🍪',
    '',
    '📝 응모 방법',
    '① 내 결과 유형 확인 → ② 추천 서비스 둘러보고 한 줄 남기기 → ③ 응모 정보 적고 제출!',
    '',
    '📢 당첨 발표: (발표 날짜와 방법을 적어 주세요)',
    '※ 엠티처 정회원만 응모할 수 있어요.'
  ].join('\n'),
  confirmationMessage: '응모 완료! 🎉 참여해 주셔서 고마워요, 선생님. 즐거운 수업 되세요 😊',

  resultTitle: '🔍 나의 결과 유형',
  resultHelp: '테스트 결과 화면에서 [응모하기]를 눌렀다면 이미 골라져 있어요. 그대로 두고 [다음]을 눌러 주세요 👉',

  impressionHelp: '써 본 적이 없다면 첫인상만 적어도 좋아요. 남겨 주신 선생님 중 10분을 골라 학교로 간식 상자를 보내 드려요 🍪 (선택)',

  applyTitle: '🎁 응모 정보',
  applyHelp: '거의 다 왔어요! 아래 정보를 적고 제출하면 응모 끝이에요 🙌',

  memberTitle: '✅ 엠티처 정회원이신가요?',
  memberHelp: [
    '엠티처 정회원이 아니면 응모가 취소될 수 있어요 🥲',
    '아직 회원이 아니라면 먼저 회원가입을 해 주세요!',
    '👉 회원가입: ' + JOIN_URL
  ].join('\n'),
  memberChoices: ['네, 정회원이에요 🙋', '아니요 (회원가입 후 응모해 주세요)'],

  nameTitle: '🙂 이름',
  phoneTitle: '📱 휴대폰 번호',
  phoneHelp: '네이버페이 발송과 당첨 확인에만 사용해요.',
  phoneRuleHelp: '010-1234-5678 처럼 적어 주세요.',
  regionTitle: '📍 지역',
  regionHelp: '시·도를 골라 주세요.',
  subregionTitle: '🏘️ 세부 지역',
  subregionHelp: '시·군·구를 적어 주세요. 예: 은평, 화성, 전주',
  schoolTitle: '🏫 학교명',
  schoolHelp: '간식 상자를 보내 드릴 학교예요. 예: 미래초등학교',

  consentTitle: '🔒 개인정보 수집·이용 동의',
  // 회사 개인정보 담당 부서와 확인한 뒤, 괄호 부분을 채워 주세요.
  consentHelp: [
    '1. 수집 항목: 이름, 휴대폰 번호, 지역(시·도, 시·군·구), 학교명',
    '2. 수집 목적: 이벤트 당첨자 확인(엠티처 회원 여부 확인 포함), 경품(네이버페이·간식 상자) 발송, 지역별 참여 현황 파악',
    '3. 보유 및 이용 기간: 경품 발송 완료 후 (기간) 이내 파기',
    '4. 동의를 거부할 수 있으며, 거부하면 이벤트에 응모할 수 없습니다.'
  ].join('\n'),
  consentChoice: '동의합니다'
};

// 응답을 모을 구글 시트를 createEventForm 에서 함께 만들지
const CREATE_RESPONSE_SHEET = true;

// 유형별 추천 서비스 쪽에 들어갈 내용. name·desc·services 는 config.js 의 types·services 와 같게 맞춥니다.
// 서비스: [이름, 소개, 바로가기 주소]. 소개가 아직 없으면 '' 로 둡니다.
const TYPE_PAGES = [
  { emoji: '💬', name: '생각 수집가형', desc: '아이들 목소리로 수업을 채우는 선생님', services: [
    ['모아보드', '생각을 모으고, 나누고, 함께 완성해요!', 'https://q.mirae-n.com/yTt3E'],
    ['엠리서치', '우리 반의 새로운 온라인 조사 도구!', 'https://mresearch.m-teacher.co.kr/teacher']
  ] },
  { emoji: '🎲', name: '놀이판 설계자형', desc: '수업을 한 판의 게임으로 만드는 선생님', services: [
    ['교실마블', '교실에서 펼쳐지는 즐거운 배움의 한 판!', 'https://classmarble.m-teacher.co.kr/teacher'],
    ['카드톡', '뒤집고, 맞추고, 바꾸고! 디지털 카드 게임', 'https://q.mirae-n.com/DEw79'],
    ['퀴즈온', '퀴즈로, 더 재미있게!', 'https://aiclass.m-teacher.co.kr/#/teacher/elem/quiz-on']
  ] },
  { emoji: '🔭', name: '호기심 탐험가형', desc: '질문과 탐구로 깊이 파고드는 선생님', services: [
    ['상상 실험실', '우리 반 학생들이 과학자가 되는 곳, 상상 실험실!', 'https://q.mirae-n.com/3MnPy'],
    ['디지털 지도', '지도 위에 펼쳐지는 교과서', 'https://q.mirae-n.com/pN8Gk'],
    ['주제별 매트릭스', '주제별로 완성하는 깊이 있는 주제 학습', 'https://q.mirae-n.com/7n9Ge']
  ] },
  { emoji: '🛠️', name: '금손 제작자형', desc: '내 손으로 만든 자료와 기기로 수업하는 선생님', services: [
    ['MakeX', '카드뉴스부터 문항까지! 원하는 대로, 교사용 저작도구', 'https://q.mirae-n.com/GjbB2'],
    ['애플 넘버스 교과서', '2022개정 교과서를 iPad로 수업해 보세요', 'https://q.mirae-n.com/2FFla']
  ] },
  { emoji: '📚', name: '기본기 코치형', desc: '빈틈없는 준비로 기초를 다지는 선생님', services: [
    ['초코클래스', '초등 공부 코어, 미래엔 디지털 학습 솔루션!', 'https://www.miraenchoco.com/brand/chococlass'],
    ['전 과목 교과서 준비물', '미래엔 엠티처몰', 'https://www.m-teachermall.co.kr/category/5907'],
    ['AI 학습지', '자동채점 학습지 생성부터 간편 공유', 'https://aiclass.m-teacher.co.kr/#/teacher/elem/worksheet/%EC%A3%BC%EC%A0%9C%EB%B3%84%ED%95%99%EC%8A%B5']
  ] }
];

function typePageTitle(t) {
  return t.emoji + ' ' + t.name + ' 선생님께 추천해요';
}

function typePageText(t) {
  const lines = [t.desc + '이시군요! ✨', ''];
  t.services.forEach(function (s) {
    lines.push('✅ ' + s[0]);
    if (s[1]) lines.push(s[1]);
    lines.push('👉 ' + s[2]);
    lines.push('');
  });
  lines.push('써 보셨거나 눈에 띄는 서비스가 있다면 아래에 한 줄 남겨 주세요 ✍️');
  lines.push('다 적으셨다면 [다음]을 눌러 응모를 이어가 주세요.');
  return lines.join('\n');
}

// 응답 시트에서 유형별로 열이 구분되도록 제목 뒤에 서비스 이름을 붙입니다.
function impressionTitle(t) {
  return '✍️ 첫인상이나 활용 사례를 들려주세요 (' + t.services.map(function (s) { return s[0]; }).join('·') + ')';
}

/**
 * 폼의 모든 글(제목·설명·보기)을 TEXTS·TYPE_PAGES 대로 씁니다.
 * 문항은 아래 순서로 있어야 합니다(createEventForm 이 이 순서로 만듭니다).
 *   결과 유형 / (유형 쪽, 첫인상 칸) × 5 / 응모 정보 쪽 / 정회원 / 이름 / 휴대폰 / 지역 / 세부 지역 / 학교명 / 동의
 * 결과 유형 보기(유형 이름)와 쪽 넘김 규칙은 건드리지 않습니다.
 */
function applyTexts(form) {
  const T = FormApp.ItemType;
  const expected = [T.MULTIPLE_CHOICE];
  TYPE_PAGES.forEach(function () { expected.push(T.PAGE_BREAK, T.TEXT); });
  expected.push(T.PAGE_BREAK, T.MULTIPLE_CHOICE, T.TEXT, T.TEXT, T.LIST, T.TEXT, T.TEXT, T.MULTIPLE_CHOICE);

  const items = form.getItems();
  const actual = items.map(function (it) { return String(it.getType()); });
  if (actual.join() !== expected.map(String).join()) {
    throw new Error('폼 문항 순서가 예상과 달라서 글을 바꾸지 않았습니다.\n예상: ' + expected.join(', ') + '\n지금: ' + actual.join(', '));
  }

  form.setTitle(TEXTS.formTitle)
    .setDescription(TEXTS.formDescription)
    .setConfirmationMessage(TEXTS.confirmationMessage);

  let i = 0;
  items[i++].setTitle(TEXTS.resultTitle).setHelpText(TEXTS.resultHelp);

  TYPE_PAGES.forEach(function (t) {
    items[i++].setTitle(typePageTitle(t)).setHelpText(typePageText(t));
    items[i++].setTitle(impressionTitle(t)).setHelpText(TEXTS.impressionHelp);
  });

  items[i++].setTitle(TEXTS.applyTitle).setHelpText(TEXTS.applyHelp);

  const member = items[i++].asMultipleChoiceItem();
  member.setTitle(TEXTS.memberTitle).setHelpText(TEXTS.memberHelp);
  member.setChoiceValues(TEXTS.memberChoices);

  items[i++].setTitle(TEXTS.nameTitle);
  items[i++].setTitle(TEXTS.phoneTitle).setHelpText(TEXTS.phoneHelp);

  const region = items[i++].asListItem();
  region.setTitle(TEXTS.regionTitle).setHelpText(TEXTS.regionHelp);
  region.setChoiceValues(REGIONS);

  items[i++].setTitle(TEXTS.subregionTitle).setHelpText(TEXTS.subregionHelp);
  items[i++].setTitle(TEXTS.schoolTitle).setHelpText(TEXTS.schoolHelp);

  const consent = items[i++].asMultipleChoiceItem();
  consent.setTitle(TEXTS.consentTitle).setHelpText(TEXTS.consentHelp);
  consent.setChoiceValues([TEXTS.consentChoice]);
}

function createEventForm() {
  const form = FormApp.create(TEXTS.formTitle);
  form.setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setProgressBar(false);

  // ----- 문항 틀 만들기 (글은 맨 끝 applyTexts 가 채웁니다) -----
  const typeItem = form.addMultipleChoiceItem().setRequired(true);

  const typePages = TYPE_PAGES.map(function () {
    const page = form.addPageBreakItem();
    form.addTextItem().setRequired(false);
    return page;
  });

  const applyPage = form.addPageBreakItem();
  form.addMultipleChoiceItem().setChoiceValues(TEXTS.memberChoices).setRequired(true);
  form.addTextItem().setRequired(true);
  form.addTextItem()
    .setValidation(FormApp.createTextValidation()
      .setHelpText(TEXTS.phoneRuleHelp)
      .requireTextMatchesPattern('^01[016789]-?[0-9]{3,4}-?[0-9]{4}$')
      .build())
    .setRequired(true);
  form.addListItem().setChoiceValues(REGIONS).setRequired(true);
  form.addTextItem().setRequired(true);
  form.addTextItem().setRequired(true);
  form.addMultipleChoiceItem().setChoiceValues([TEXTS.consentChoice]).setRequired(true);

  // ----- 쪽 넘김 규칙 -----
  // 결과 유형을 고르면 그 유형의 쪽으로 갑니다.
  typeItem.setChoices(TYPE_PAGES.map(function (t, i) {
    return typeItem.createChoice(t.name, typePages[i]);
  }));
  // 각 유형 쪽을 다 보면 다른 유형 쪽을 건너뛰고 응모 정보로 갑니다.
  // (setGoToPage 는 '바로 앞 쪽을 마친 뒤 어디로 갈지'를 정합니다. 마지막 유형 쪽은 원래 응모 정보로 이어집니다)
  for (let i = 1; i < typePages.length; i++) typePages[i].setGoToPage(applyPage);

  applyTexts(form);

  // ----- entry 번호 알아내기: 미리 채워진 링크를 만들어 거기서 읽습니다 -----
  const prefilled = form.createResponse()
    .withItemResponse(typeItem.createResponse(TYPE_PAGES[0].name))
    .toPrefilledUrl();
  const m = /(entry\.\d+)=/.exec(prefilled);
  const resultTypeEntry = m ? m[1] : '';

  // 새로 만든 폼이 응답을 받도록 게시 (계정에 따라 이 기능이 없으면 건너뜁니다)
  try { form.setPublished(true); } catch (e) { /* 아래 안내 참고 */ }
  form.setAcceptingResponses(true);

  let sheetUrl = '(만들지 않음)';
  if (CREATE_RESPONSE_SHEET) {
    const ss = SpreadsheetApp.create('엠티처 활용 유형 테스트 이벤트 응모 (응답)');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();
  }

  const viewform = form.getPublishedUrl().split('?')[0];
  Logger.log([
    '',
    '========== 아래를 config.js 에 붙여 넣으세요 (formBaseUrl ~ entryIds 자리) ==========',
    '  formBaseUrl: "' + viewform + '",',
    '  entryIds: {',
    '    resultType: "' + resultTypeEntry + '",',
    '    q1: "", q2: "", q3: "", q4: "", q5: "", q6: ""',
    '  },',
    '======================================================================',
    '',
    '폼 편집 화면: ' + form.getEditUrl(),
    '응답 시트:   ' + sheetUrl,
    '폼 ID(EDIT_FORM_ID 에 넣기): ' + form.getId(),
    '',
    '마지막 확인: 폼 편집 화면 오른쪽 위가 [게시됨]인지 봐 주세요. [게시] 버튼이 보이면 눌러 주세요.',
    '            [설정 → 응답 → 로그인 필요]가 켜져 있으면 꺼 주세요(선생님들이 로그인 없이 응모할 수 있게).'
  ].join('\n'));
}

/**
 * 지금 쓰는 폼(EDIT_FORM_ID)의 글을 TEXTS·TYPE_PAGES 대로 다시 씁니다.
 * 폼 주소·entry 번호·응답은 그대로입니다.
 */
function applyTextsToCurrentForm() {
  if (!EDIT_FORM_ID) throw new Error('EDIT_FORM_ID 가 비어 있습니다. 폼 편집 주소의 /d/ 와 /edit 사이 값을 넣어 주세요.');
  const form = FormApp.openById(EDIT_FORM_ID);
  applyTexts(form);
  Logger.log('글을 다시 썼습니다. 지금 폼 순서:\n' + form.getItems().map(function (it, i) {
    return (i + 1) + '. ' + (it.getType() === FormApp.ItemType.PAGE_BREAK ? '[쪽] ' : '') + it.getTitle();
  }).join('\n'));
}
