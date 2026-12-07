/**
 * 모아보드 한마디 이벤트 응모용 구글 폼 만들기 (Google Apps Script)
 *
 * 폼 모양 (한 쪽)
 *   🏷️ 모아보드 닉네임 (이벤트 페이지에서 미리 채워짐, 한글 5자) / 🙂 이름 / 📱 휴대폰 번호 / 🔒 개인정보 동의
 *
 * 쓰는 법
 *   1. script.google.com 의 프로젝트에 새 스크립트 파일을 만들고 이 파일 내용을 통째로 붙여 넣습니다.
 *      (유형 테스트용 google-form-setup.gs 와 같은 프로젝트에 두어도 이름이 겹치지 않게 MOA_ 를 붙였습니다)
 *   2. 아래 MOA_TEXTS 의 문구(특히 경품·당첨 발표·개인정보 보유 기간)를 확인합니다.
 *   3. 함수 선택에서 createMoaboardForm 을 골라 실행합니다.
 *   4. 실행 로그에 나온 formBaseUrl 과 nicknameEntry 를 moaboard/config.js 에 붙여 넣습니다.
 */

const MOA_TEXTS = {
  formTitle: '[미래엔] 모아보드 한마디 이벤트 응모 🎉',
  formDescription: [
    '모아보드에 한마디를 남겨 주셔서 고마워요, 선생님! 😊',
    '',
    '🎁 이벤트 선물',
    '• (경품을 적어 주세요)',
    '',
    '📝 응모 방법',
    '① 이벤트 페이지에서 닉네임 뽑기 → ② 그 닉네임으로 모아보드에 한마디 남기기 → ③ 이 폼 제출',
    '',
    '📢 당첨 발표: (발표 날짜와 방법을 적어 주세요)',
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

  consentTitle: '🔒 개인정보 수집·이용 동의',
  // 회사 개인정보 담당 부서와 확인한 뒤, 괄호 부분을 채워 주세요.
  consentHelp: [
    '1. 수집 항목: 이름, 휴대폰 번호, 모아보드 닉네임',
    '2. 수집 목적: 이벤트 참여 확인, 당첨자 확인 및 경품 발송',
    '3. 보유 및 이용 기간: 경품 발송 완료 후 (기간) 이내 파기',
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
