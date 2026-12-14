/*
 * 모아보드 이벤트 검사:  node moaboard/test.js
 * index.html 안의 <script id="moa-core"> 블록과 config.js 를 그대로 읽어서 검사합니다.
 */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var m = /<script id="moa-core">([\s\S]*?)<\/script>/.exec(html);
if (!m) { console.error("index.html 에서 <script id=\"moa-core\"> 를 찾지 못했습니다."); process.exit(1); }

var ctx = { window: {}, URL: URL };
ctx.window.URL = URL;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "config.js"), "utf8"), ctx, { filename: "config.js" });
vm.runInContext(m[1].replace("typeof window !== \"undefined\" ? window : this", "window"), ctx, { filename: "index.html#moa-core" });

var Core = ctx.window.MoaCore;
var CFG = ctx.window.MOA_CONFIG;
var passed = 0, failed = 0;
function check(name, actual, expected) {
  var a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; console.log("  ok   " + name); }
  else { failed++; console.log("  FAIL " + name + "\n       기대: " + e + "\n       실제: " + a); }
}

console.log("\n[낱말 목록]");
var W = CFG.words;
function bad(list, len) { return list.filter(function (w) { return w.length !== len || !/^[가-힣]+$/.test(w); }); }
check("꾸밈말(2자)이 모두 한글 2자", bad(W.mod2, 2), []);
check("캐릭터(2자)가 모두 한글 2자", bad(W.role2, 2), []);
function dups(list) { return list.filter(function (w, i) { return list.indexOf(w) !== i; }); }
check("낱말 목록 안에 겹치는 낱말 없음", [].concat(dups(W.mod2), dups(W.role2)), []);
check("꾸밈말과 캐릭터에 같은 낱말 없음", W.mod2.filter(function (w) { return W.role2.indexOf(w) >= 0; }), []);

console.log("\n[닉네임]");
var total = Core.total(W);
var all = {};
var notFive = [];
for (var r = 0; r < total; r++) {
  var n = Core.make(W, "", function () { return r; });
  if (!Core.isNickname(n)) notFive.push(n);
  all[n] = (all[n] || 0) + 1;
}
check("모든 조합이 한글 5자", notFive.slice(0, 5), []);
check("모든 닉네임이 '쌤'으로 끝남", Object.keys(all).filter(function (n) { return n.slice(-1) !== "쌤"; }).slice(0, 5), []);
check("조합마다 서로 다른 닉네임 (" + total + "가지)", Object.keys(all).length, total);
var people = 450;
console.log("       참고: " + people + "명이 뽑으면 같은 닉네임이 평균 " + (people * (people - 1) / 2 / total).toFixed(1) + "쌍 나올 수 있어요.");
var first = Core.make(W, "", function () { return 0; });
check("다시 뽑기는 방금 닉네임을 피함", Core.make(W, first, (function () { var k = 0; return function () { return k++; }; })()) !== first, true);
check("무작위 뽑기도 한글 5자", Core.isNickname(Core.make(W)), true);

console.log("\n[주소]");
check("# 뒤 닉네임 읽기", Core.fromHash("#" + encodeURIComponent("칭찬요정쌤")), "칭찬요정쌤");
check("# 뒤가 5자 한글이 아니면 무시", Core.fromHash("#abc"), "");
check("# 뒤가 깨진 글자면 무시", Core.fromHash("#%E0%A4%A"), "");
var cfg = { formBaseUrl: "https://docs.google.com/forms/d/e/TEST/viewform?usp=sf_link", nicknameEntry: "entry.111" };
var u = new URL(Core.formUrl(cfg, "칭찬요정쌤"));
check("폼 주소에 닉네임이 미리 채워짐", u.searchParams.get("entry.111"), "칭찬요정쌤");
check("폼 주소의 예전 물음표 값은 지움", u.searchParams.get("usp"), "pp_url");
check("폼 정보가 비면 빈 주소", Core.formUrl({ formBaseUrl: "", nicknameEntry: "" }, "칭찬요정쌤"), "");
check("entry 형식이 틀리면 빈 주소", Core.formUrl({ formBaseUrl: cfg.formBaseUrl, nicknameEntry: "111" }, "칭찬요정쌤"), "");
check("모아보드 주소가 https", Core.isHttpUrl(CFG.boardUrl), true);
if (CFG.formBaseUrl || CFG.nicknameEntry) {
  check("설정된 폼 주소로 응모 링크가 만들어짐", Core.formUrl(CFG, "칭찬요정쌤") !== "", true);
}

console.log("\n" + passed + "개 통과, " + failed + "개 실패\n");
process.exit(failed ? 1 : 0);
