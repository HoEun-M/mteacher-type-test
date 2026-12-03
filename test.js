/*
 * 채점·링크 검사:  node test.js
 * index.html 안의 <script id="quiz-core"> 블록과 config.js 를 그대로 읽어서 검사합니다.
 */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var m = /<script id="quiz-core">([\s\S]*?)<\/script>/.exec(html);
if (!m) { console.error("index.html 에서 <script id=\"quiz-core\"> 를 찾지 못했습니다."); process.exit(1); }

var ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "config.js"), "utf8"), ctx, { filename: "config.js" });
vm.runInContext(m[1], ctx, { filename: "index.html#quiz-core" });

var Core = ctx.QuizCore;
var REAL = ctx.window.QUIZ_CONFIG;
var IDS = Core.typeIds(REAL);

var passed = 0, failed = 0;
function check(name, actual, expected) {
  var a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + "\n       기대: " + e + "\n       실제: " + a); }
}
function result(answers) { return Core.score(answers, IDS).result; }

console.log("\n[채점]");
IDS.forEach(function (id) {
  check("한 유형만 6번 → " + id, result([id, id, id, id, id, id]), id);
});
check("3:3 동점 → 6번 답 (player)",
  result(["collector", "player", "collector", "player", "collector", "player"]), "player");
check("3:3 동점 → 6번 답 (collector), 순서 바꿔서",
  result(["player", "player", "player", "collector", "collector", "collector"]), "collector");
check("2:2:2 동점 → 6번 답 (explorer)",
  result(["maker", "coach", "explorer", "maker", "coach", "explorer"]), "explorer");
check("2:2:2 동점 → 6번 답 (maker), 유형 순서상 앞이 아닌 경우",
  result(["coach", "collector", "maker", "coach", "collector", "maker"]), "maker");
// 2:2:1:1 — collector 2, player 2, explorer 1, coach 1. 6번 답은 1점짜리(coach), 5번도 1점짜리(explorer)
// 동점(collector, player) 가운데 더 나중 문항에서 고른 것: Q4 = player
check("2:2:1:1, 6번 답이 1점 유형 → 동점 중 더 나중 문항(Q4) 유형",
  result(["collector", "player", "collector", "player", "explorer", "coach"]), "player");
// player 2(Q1,Q3), collector 2(Q2,Q4), maker 1, coach 1 → 동점 중 더 나중(Q4) = collector
check("2:2:1:1, 5·6번 답이 1점 유형 → 동점 중 더 나중 문항(Q4) 유형",
  result(["player", "collector", "player", "collector", "maker", "coach"]), "collector");
check("4:1:1 → 최고점 유형",
  result(["coach", "coach", "player", "coach", "maker", "coach"]), "coach");
check("점수표",
  Core.score(["collector", "player", "collector", "player", "explorer", "coach"], IDS).scores,
  { collector: 2, player: 2, explorer: 1, maker: 0, coach: 1 });

console.log("\n[보기 섞기]");
var arr = ["a", "b", "c", "d", "e"];
var seq = [0.9, 0.1, 0.5, 0.3], k = 0;
var sh = Core.shuffle(arr, function () { return seq[k++ % seq.length]; });
check("섞은 뒤에도 같은 보기 5개", sh.slice().sort(), arr);
check("원래 배열은 그대로", arr, ["a", "b", "c", "d", "e"]);
var orders = {};
for (var n = 0; n < 2000; n++) orders[Core.shuffle(arr).join("")] = 1;
check("무작위 순서가 여러 가지로 나옴(2000회 중 100가지 이상)", Object.keys(orders).length >= 100, true);

console.log("\n[구글 폼 미리 채워진 링크]");
var formCfg = JSON.parse(JSON.stringify(REAL));
formCfg.formBaseUrl = "https://docs.google.com/forms/d/e/1FAIpQLSdTEST/viewform";
formCfg.entryIds = { resultType: "entry.100", q1: "entry.101", q2: "entry.102", q3: "entry.103", q4: "entry.104", q5: "entry.105", q6: "entry.106" };
var ans = ["collector", "player", "explorer", "maker", "coach", "collector"];
var url = Core.buildFormUrl(formCfg, "collector", ans);
console.log("       " + url);
var u = new URL(url);
check("viewform 주소 유지", u.origin + u.pathname, "https://docs.google.com/forms/d/e/1FAIpQLSdTEST/viewform");
check("usp=pp_url", u.searchParams.get("usp"), "pp_url");
check("결과 유형 한글 값", u.searchParams.get("entry.100"), "생각 수집가형");
check("Q1~Q6 한글 값", [101, 102, 103, 104, 105, 106].map(function (x) { return u.searchParams.get("entry." + x); }),
  ["생각 수집가형", "놀이판 설계자형", "호기심 탐험가형", "금손 제작자형", "기본기 코치형", "생각 수집가형"]);
check("encodeURIComponent 로 인코딩(공백은 %20)", url.indexOf("entry.100=%EC%83%9D%EA%B0%81%20%EC%88%98%EC%A7%91%EA%B0%80%ED%98%95") !== -1, true);
check("유형·답 말고 다른 값은 없음", Array.from(u.searchParams.keys()),
  ["usp", "entry.100", "entry.101", "entry.102", "entry.103", "entry.104", "entry.105", "entry.106"]);

var partial = JSON.parse(JSON.stringify(formCfg));
partial.entryIds.q3 = ""; partial.entryIds.q5 = "  ";
var pu = new URL(Core.buildFormUrl(partial, "maker", ans));
check("비어 있는 entryIds 는 링크에서 빠짐", Array.from(pu.searchParams.keys()),
  ["usp", "entry.100", "entry.101", "entry.102", "entry.104", "entry.106"]);

var numOnly = JSON.parse(JSON.stringify(formCfg));
numOnly.entryIds.resultType = "100";
check("숫자만 적은 entry 도 entry.숫자 로", new URL(Core.buildFormUrl(numOnly, "coach", ans)).searchParams.get("entry.100"), "기본기 코치형");

var withQuery = JSON.parse(JSON.stringify(formCfg));
withQuery.formBaseUrl = "https://docs.google.com/forms/d/e/1FAIpQLSdTEST/viewform?usp=pp_url&entry.100=old";
check("formBaseUrl 에 붙어 있던 ?뒤 값은 버림",
  new URL(Core.buildFormUrl(withQuery, "coach", ans)).searchParams.getAll("entry.100"), ["기본기 코치형"]);

var empty = JSON.parse(JSON.stringify(formCfg));
empty.formBaseUrl = "";
check("formBaseUrl 이 비면 빈 문자열(버튼 숨김)", Core.buildFormUrl(empty, "coach", ans), "");

console.log("\n[익명 집계 내용]");
var p = Core.buildStatsPayload(REAL, "explorer", ans, new Date("2026-12-03T01:02:03Z"));
check("보내는 항목은 시각·결과·Q1~Q6 뿐", Object.keys(p), ["ts", "result", "q1", "q2", "q3", "q4", "q5", "q6"]);
check("값", [p.ts, p.result, p.q1], ["2026-12-03T01:02:03.000Z", "호기심 탐험가형", "생각 수집가형"]);

console.log("\n[config.js 점검]");
var v = Core.validateConfig(REAL);
check("오류 없음", v.errors, []);
if (v.warnings.length) console.log("       참고(경고): \n       - " + v.warnings.join("\n       - "));
check("문항마다 보기 5개", REAL.questions.map(function (q) { return Object.keys(q.options).length; }), [5, 5, 5, 5, 5, 5]);
check("유형마다 추천 서비스 2~3개", IDS.map(function (id) {
  var c = Core.servicesFor(REAL, id).length; return c >= 2 && c <= 3;
}), IDS.map(function () { return true; }));
check("유형 색이 흰 글자와 대비 4.5 이상", IDS.map(function (id) {
  return Core.contrastWithWhite(REAL.types.filter(function (t) { return t.id === id; })[0].color) >= 4.5;
}), IDS.map(function () { return true; }));
check("TODO 로 시작하거나 빈 소개 문구는 숨김 대상", ["TODO: 소개 문구", "", "  "].map(Core.isTodo), [true, true, true]);
check("모든 서비스에 소개 문구가 있음", REAL.services.filter(function (s) { return Core.isTodo(s.desc); }).map(function (s) { return s.name; }), []);

check("서비스 아이콘 파일이 모두 있음", REAL.services.filter(function (s) {
  return s.icon && !fs.existsSync(path.join(__dirname, s.icon));
}).map(function (s) { return s.name + " → " + s.icon; }), []);

var broken = JSON.parse(JSON.stringify(REAL));
broken.questions[0].options.unknown = "x";
check("모르는 유형이 있으면 오류로 잡음", Core.validateConfig(broken).errors.length > 0, true);

check("경품 카드마다 경품 글자(text)가 있음", (REAL.texts.applyPrizes || []).filter(function (p) { return !p || !p.text; }).length, 0);

console.log("\n[google-form-setup.gs 와 config.js 가 같은지]");
// 폼의 결과 유형 보기 글자가 config 의 유형 이름과 다르면 미리 채우기가 안 됩니다.
var gs = fs.readFileSync(path.join(__dirname, "google-form-setup.gs"), "utf8");
var PAGES = vm.runInNewContext(gs + "\n;TYPE_PAGES", {}, { filename: "google-form-setup.gs" });
check("유형 이름·소개·순서가 같음", PAGES.map(function (p) { return [p.name, p.desc]; }),
  REAL.types.map(function (t) { return [t.name, t.desc]; }));
check("유형별 서비스(이름·소개·주소)가 같음", PAGES.map(function (p) { return p.services; }),
  REAL.types.map(function (t) {
    return Core.servicesFor(REAL, t.id).map(function (s) { return [s.name, Core.isTodo(s.desc) ? "" : s.desc, s.url]; });
  }));

console.log("\n[시작 화면 아이콘]");
var svcNames = REAL.services.map(function (s) { return s.name; });
check("startIcons 이름이 모두 services 에 있음",
  (REAL.startIcons || []).filter(function (n) { return svcNames.indexOf(n) < 0; }), []);
check("startIcons 아이콘 파일이 모두 있음",
  (REAL.startIcons || []).map(function (n) { return REAL.services.filter(function (s) { return s.name === n; })[0]; })
    .filter(function (s) { return s && !fs.existsSync(path.join(__dirname, s.icon)); })
    .map(function (s) { return s.icon; }), []);

console.log("\n" + passed + "개 통과, " + failed + "개 실패\n");
process.exit(failed ? 1 : 0);
