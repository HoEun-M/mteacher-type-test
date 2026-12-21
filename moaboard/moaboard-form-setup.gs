/**
 * 모아보드 한마디 이벤트 응모용 구글 폼 만들기 (Google Apps Script)
 *
 * 폼 모양 (한 쪽)
 *   🏷️ 모아보드 닉네임 (이벤트 페이지에서 미리 채워짐, 한글 5자) / 🙂 이름 / 📱 휴대폰 번호
 *   / 📍 지역 (드롭다운) / 🏘️ 세부 지역 / 🏫 학교명 / 🔒 개인정보 동의
 *
 * 쓰는 법
 *   1. script.google.com 의 프로젝트에 새 스크립트 파일을 만들고 이 파일 내용을 통째로 붙여 넣습니다.
 *      (유형 테스트용 google-form-setup.gs 와 같은 프로젝트에 두어도 이름이 겹치지 않게 MOA_ 를 붙였습니다)
 *   2. 아래 MOA_TEXTS 의 문구(특히 경품·당첨 발표·개인정보 보유 기간)를 확인합니다.
 *   3. 함수 선택에서 createMoaboardForm 을 골라 실행합니다.
 *   4. 실행 로그에 나온 formBaseUrl 과 nicknameEntry 를 moaboard/config.js 에 붙여 넣습니다.
 *
 * 이미 만든 폼에 지역·세부 지역·학교명만 더하려면
 *   MOA_EDIT_FORM_ID 를 채우고 addMoaRegionItems 를 실행합니다(한 번만).
 *   폼 주소와 닉네임 entry 번호는 그대로이고, 동의 문구도 새 수집 항목에 맞게 바뀝니다.
 *
 * 이미 만든 폼의 설명(경품·응모 방법·당첨 발표)만 아래 MOA_TEXTS 로 바꾸려면
 *   MOA_EDIT_FORM_ID 를 채우고 applyMoaFormDescription 을 실행합니다.
 */

// 이미 만든 폼의 ID (폼 편집 주소의 /d/ 와 /edit 사이). addMoaRegionItems 가 씁니다.
// 공개 저장소에는 비워 둡니다(담당자 PC의 local-notes.md 참고).
const MOA_EDIT_FORM_ID = '';

// 지역 드롭다운 보기 (유형 테스트 폼과 같음. 광주·전남은 통합 지역으로 하나)
const MOA_REGIONS = ['서울', '부산', '대구', '인천', '대전', '울산', '세종', '경기',
                     '강원', '충북', '충남', '전북', '전남광주', '경북', '경남', '제주'];

const MOA_TEXTS = {
  formTitle: '[미래엔] 엠티처에 전하는 따뜻한 한마디 응모 🎉',
  formDescription: [
    '모아보드에 한마디를 남겨 주셔서 고마워요, 선생님! 😊',
    '',
    '📅 이벤트 기간: 2026. 12. 14.(월) ~ 12. 18.(금)',
    '',
    '🎁 이벤트 선물',
    '• 선착순 100명: 네이버페이 포인트 1만 원',
    '• 추첨 50명: 우리 반 친구들과 함께 나눠 먹을 간식 세트',
    '',
    '📝 응모 방법',
    '① 이벤트 페이지에서 닉네임 뽑기 → ② 그 닉네임으로 모아보드에 한마디 남기기 → ③ 이 폼 제출',
    '',
    '📢 당첨 안내: 당첨자에게 적어 주신 휴대폰 번호로 개별 연락드려요.',
    '• 선착순은 모아보드에 한마디를 남기고 이 폼 제출까지 마친 순서예요.',
    '• 선착순과 추첨은 중복 당첨될 수 있어요.',
    '• 같은 이름·휴대폰 번호로 여러 번 응모하면 1회만 인정돼요.',
    '• 간식 세트는 적어 주신 학교로 택배를 보내 드려요.',
    '※ 모아보드에 남긴 닉네임과 이 폼의 닉네임이 같아야 당첨 확인이 돼요.'
  ].join('\n'),
  confirmationMessage: '응모 완료! 🎉 따뜻한 한마디 고마워요. 당첨되면 적어 주신 번호로 연락드릴게요 📱',

  nicknameTitle: '🏷️ 모아보드 닉네임',
  nicknameHelp: '이벤트 페이지에서 뽑은 닉네임이 미리 채워져 있어요. 모아보드에 들어갈 때 쓴 닉네임과 같은지 확인해 주세요.',
  nicknameRuleHelp: '한글 5자 닉네임을 적어 주세요. 예: 칭찬요정쌤',

  nameTitle: '🙂 이름',
  phoneTitle: '📱 휴대폰 번호',
  phoneHelp: '경품 발송과 당첨 확인에만 사용해요.',
  phoneRuleHelp: '010-1234-5678 처럼 적어 주세요.',

  regionTitle: '📍 지역',
  regionHelp: '시·도를 골라 주세요.',
  subregionTitle: '🏘️ 세부 지역',
  subregionHelp: '시·군·구를 적어 주세요. 예: 은평, 화성, 전주',
  schoolTitle: '🏫 학교명',
  schoolHelp: '지금 근무하시는 학교예요. 간식 세트에 당첨되면 이 학교로 택배를 보내 드려요. 예: 미래초등학교',

  consentTitle: '🔒 개인정보 수집·이용 동의',
  consentHelp: [
    '1. 수집 항목: 이름, 휴대폰 번호, 모아보드 닉네임, 지역(시·도, 시·군·구), 학교명',
    '2. 수집 목적: 이벤트 참여 확인, 당첨자 확인 및 경품 발송, 지역별 참여 현황 파악',
    '3. 보유 및 이용 기간: 경품 발송 완료 후 1년 이내 파기',
    '4. 동의를 거부할 수 있으며, 거부하면 이벤트에 응모할 수 없습니다.'
  ].join('\n'),
  consentChoice: '동의합니다'
};

// 응답을 모을 구글 시트를 함께 만들지
const MOA_CREATE_RESPONSE_SHEET = true;

function createMoaboardForm() {
  const T = MOA_TEXTS;
  const form = FormApp.create(T.formTitle);
  form.setDescription(T.formDescription)
    .setConfirmationMessage(T.confirmationMessage)
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setProgressBar(false);

  const nick = form.addTextItem()
    .setTitle(T.nicknameTitle)
    .setHelpText(T.nicknameHelp)
    .setValidation(FormApp.createTextValidation()
      .setHelpText(T.nicknameRuleHelp)
      .requireTextMatchesPattern('^[가-힣]{5}$')
      .build())
    .setRequired(true);

  form.addTextItem().setTitle(T.nameTitle).setRequired(true);

  form.addTextItem()
    .setTitle(T.phoneTitle)
    .setHelpText(T.phoneHelp)
    .setValidation(FormApp.createTextValidation()
      .setHelpText(T.phoneRuleHelp)
      .requireTextMatchesPattern('^01[016789]-?[0-9]{3,4}-?[0-9]{4}$')
      .build())
    .setRequired(true);

  moaAddRegionItems_(form);

  form.addMultipleChoiceItem()
    .setTitle(T.consentTitle)
    .setHelpText(T.consentHelp)
    .setChoiceValues([T.consentChoice])
    .setRequired(true);

  // entry 번호 알아내기: 미리 채워진 링크를 만들어 거기서 읽습니다
  const prefilled = form.createResponse()
    .withItemResponse(nick.createResponse('칭찬요정쌤'))
    .toPrefilledUrl();
  const m = /(entry\.\d+)=/.exec(prefilled);
  const nicknameEntry = m ? m[1] : '';

  try { form.setPublished(true); } catch (e) { /* 계정에 따라 이 기능이 없으면 건너뜁니다 */ }
  form.setAcceptingResponses(true);

  let sheetUrl = '(만들지 않음)';
  if (MOA_CREATE_RESPONSE_SHEET) {
    const ss = SpreadsheetApp.create('모아보드 한마디 이벤트 응모 (응답)');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    sheetUrl = ss.getUrl();
  }

  const viewform = form.getPublishedUrl().split('?')[0];
  Logger.log([
    '',
    '========== 아래 두 줄을 moaboard/config.js 에 붙여 넣으세요 ==========',
    '  formBaseUrl: "' + viewform + '",',
    '  nicknameEntry: "' + nicknameEntry + '",',
    '======================================================================',
    '',
    '폼 편집 화면: ' + form.getEditUrl(),
    '응답 시트:   ' + sheetUrl,
    '폼 ID: ' + form.getId()
  ].join('\n'));
}

// 지역·세부 지역·학교명 문항을 폼 맨 끝에 더하고, 더한 문항들을 돌려줍니다.
function moaAddRegionItems_(form) {
  const T = MOA_TEXTS;
  return [
    form.addListItem().setTitle(T.regionTitle).setHelpText(T.regionHelp)
      .setChoiceValues(MOA_REGIONS).setRequired(true),
    form.addTextItem().setTitle(T.subregionTitle).setHelpText(T.subregionHelp).setRequired(true),
    form.addTextItem().setTitle(T.schoolTitle).setHelpText(T.schoolHelp).setRequired(true)
  ];
}

// 이미 만든 폼에 지역·세부 지역·학교명을 더합니다(개인정보 동의 문항 바로 앞). 한 번만 실행하세요.
function addMoaRegionItems() {
  if (!MOA_EDIT_FORM_ID) throw new Error('MOA_EDIT_FORM_ID 를 먼저 채워 주세요.');
  const T = MOA_TEXTS;
  const form = FormApp.openById(MOA_EDIT_FORM_ID);
  const items = form.getItems();
  const titles = items.map(function (it) { return it.getTitle(); });
  if (titles.indexOf(T.regionTitle) !== -1) throw new Error('지역 문항이 이미 있어요. 다시 실행하지 않아도 됩니다.');
  const consentIndex = titles.indexOf(T.consentTitle);
  if (consentIndex === -1) throw new Error('개인정보 동의 문항을 찾지 못했어요: ' + T.consentTitle);

  const added = moaAddRegionItems_(form);
  added.forEach(function (it, k) { form.moveItem(it.getIndex(), consentIndex + k); });

  // 동의 문구의 수집 항목도 새 문항에 맞게 바꿉니다.
  form.getItems()[consentIndex + added.length].setHelpText(T.consentHelp);

  Logger.log('문항 순서: ' + form.getItems().map(function (it) { return it.getTitle(); }).join(' / '));
}

// 이미 만든 폼의 설명을 MOA_TEXTS.formDescription 으로 바꿉니다. 바꾸기 전 설명은 로그에 남깁니다.
function applyMoaFormDescription() {
  if (!MOA_EDIT_FORM_ID) throw new Error('MOA_EDIT_FORM_ID 를 먼저 채워 주세요.');
  const form = FormApp.openById(MOA_EDIT_FORM_ID);
  Logger.log('바꾸기 전 설명:\n' + form.getDescription());
  form.setDescription(MOA_TEXTS.formDescription);
  Logger.log('바꾼 설명:\n' + form.getDescription());
}

// 폼 설명과 함께 학교명 도움말, 개인정보 동의 문구도 MOA_TEXTS 로 바꿉니다(문항은 제목으로 찾습니다).
function applyMoaFormTexts() {
  applyMoaFormDescription();
  const T = MOA_TEXTS;
  const form = FormApp.openById(MOA_EDIT_FORM_ID);
  const help = {};
  help[T.schoolTitle] = T.schoolHelp;
  help[T.consentTitle] = T.consentHelp;
  form.getItems().forEach(function (it) {
    const next = help[it.getTitle()];
    if (next === undefined) return;
    Logger.log('[' + it.getTitle() + '] 바꾸기 전:\n' + it.getHelpText());
    it.setHelpText(next);
    delete help[it.getTitle()];
  });
  const missing = Object.keys(help);
  if (missing.length) throw new Error('문항을 찾지 못했어요: ' + missing.join(', '));
  Logger.log('학교명 도움말·개인정보 동의 문구를 바꿨어요.');
}

// 이벤트가 끝나면 실행합니다. 새 응모만 막고, 문항과 이미 받은 응답은 건드리지 않습니다.
function closeMoaForm() {
  if (!MOA_EDIT_FORM_ID) throw new Error('MOA_EDIT_FORM_ID 를 먼저 채워 주세요.');
  const form = FormApp.openById(MOA_EDIT_FORM_ID);
  Logger.log('마감 전: 응답 받기 ' + form.isAcceptingResponses() + ', 응답 ' + form.getResponses().length + '개');
  form.setCustomClosedFormMessage(MOA_CLOSED_MESSAGE);
  form.setAcceptingResponses(false);
  Logger.log('마감 후: 응답 받기 ' + form.isAcceptingResponses() + ', 응답 ' + form.getResponses().length + '개');
}
const MOA_CLOSED_MESSAGE = '이벤트가 종료되어 응모가 마감되었어요. 참여해 주셔서 고맙습니다! 선정되신 선생님께는 적어 주신 연락처로 개별 연락드릴게요.';
