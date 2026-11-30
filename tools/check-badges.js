// 기획서 상태 배지 검사.
// 배지는 손으로 여러 곳에 옮겨 적으므로, 하나를 고치고 다른 곳을 놓치기 쉽다. 아래 네 층을 서로 맞춰 본다.
//   1. 장 안의 행 배지          → 2. 장 제목(h2) 배지
//   2. 장 제목 배지             → 3. 문서 머리의 "구현 현황" 표 (장 번호가 같은 행)
//   2. 장 제목 배지로 계산한 문서 상태 → 4. plan/v1/index.html 의 목록 배지와 "구현 현황" 표
// 규칙은 plan/v1/index.html 의 "배지" 표를 따른다. V1 제외는 세지 않고, 목록에서 V1 제외인 문서(99)는 문서 상태를 계산하지 않는다.
// 사용: node tools/check-badges.js   (어긋난 곳이 있으면 종료 코드 1)
"use strict";
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "..", "plan", "v1");
const NAME = { ok: "구현됨", part: "일부 구현", wait: "보류", cut: "V1 제외" };
const BY_TEXT = { "구현됨": "ok", "일부 구현": "part", "보류": "wait", "V1 제외": "cut" };
const ST = /<span class="st (ok|part|wait|cut)">/;

const index = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const section = (html, title) => { const a = html.indexOf("<h2>" + title); if (a < 0) return ""; const b = html.indexOf("<h2>", a + 5); return html.slice(a, b < 0 ? undefined : b); };   // "구현 현황 (2026-11-25 기준)"처럼 뒤에 붙은 말이 있어도 찾는다

// 4. 목록 배지와 index 구현 현황 표
const docs = [];
for (const m of index.matchAll(/<a href="((\d\d)_[^"]+\.html)"><span class="num">\d\d<\/span>.*?<span class="tag[^"]*">([^<]+)<\/span><\/a>/g))
  docs.push({ file: m[1], no: m[2], toc: BY_TEXT[m[3].trim()] || null });
const stat = {};
for (const m of section(index, "구현 현황").matchAll(/<tr><td>[^<]*<\/td><td>(\d\d) [^<]*<\/td><td><span class="st (ok|part|wait|cut)">/g))
  if (!stat[m[1]]) stat[m[1]] = m[2];

const errors = [], notes = [];
for (const d of docs) {
  const html = fs.readFileSync(path.join(DIR, d.file), "utf8"), tag = d.no + " " + d.file.replace(/_v1\.html$/, "");
  // 2. 장 제목과 그 장의 본문
  const heads = [...html.matchAll(/<h2>(\d+)\.\s*([^<]*)(<span class="st (ok|part|wait|cut)">)?/g)];
  const chapters = heads.map((m, i) => ({ no: m[1], name: m[2].trim(), badge: m[4] || null,
    body: html.slice(m.index + m[0].length, i + 1 < heads.length ? heads[i + 1].index : html.indexOf("</body>")) }));
  for (const c of chapters) {
    if (!c.badge) continue;
    // 1 → 2: 표의 행 배지 (행마다 첫 배지만, V1 제외는 세지 않는다)
    const rows = [...c.body.matchAll(/<tr>(?:(?!<\/tr>)[\s\S])*?<\/tr>/g)].map(r => (r[0].match(ST) || [])[1]).filter(b => b && b !== "cut");
    if (c.badge === "ok" && rows.some(b => b !== "ok")) errors.push(`${tag}: ${c.no}장 "${c.name}"은 구현됨인데 안에 ${rows.filter(b => b !== "ok").map(b => NAME[b]).join(", ")} 행이 있다`);
    if (c.badge === "part" && rows.length && rows.every(b => b === "ok")) notes.push(`${tag}: ${c.no}장 "${c.name}"은 일부 구현인데 표의 행은 모두 구현됨 (남은 것이 본문 문장에만 있는지 확인)`);
  }
  // 2 → 3: 문서 머리의 구현 현황 표 (장 번호가 같은 행이 여러 개일 수 있다)
  const top = {};
  for (const m of section(html, "구현 현황").split("</table>")[0].matchAll(/<tr><td>(\d+)<\/td><td>[^<]*<\/td><td><span class="st (ok|part|wait|cut)">/g)) (top[m[1]] = top[m[1]] || []).push(m[2]);
  for (const c of chapters) {
    const t = (top[c.no] || []).filter(b => b !== "cut");
    if (!c.badge || !t.length) continue;
    if (c.badge === "ok" && t.some(b => b !== "ok")) errors.push(`${tag}: ${c.no}장 제목은 구현됨인데 머리 표는 ${t.map(b => NAME[b]).join(", ")}`);
    if (c.badge !== "ok" && t.every(b => b === "ok")) errors.push(`${tag}: ${c.no}장 제목은 ${NAME[c.badge]}인데 머리 표는 모두 구현됨`);
  }
  // 2 → 4: 장 배지로 계산한 문서 상태
  if (d.toc === "cut") continue;
  const counted = chapters.filter(c => c.badge && c.badge !== "cut");
  if (!counted.length) { notes.push(`${tag}: 배지가 붙은 장이 없어 문서 상태를 계산하지 않았다`); continue; }
  const want = counted.every(c => c.badge === "ok") ? "ok" : "part";
  if (d.toc !== want) errors.push(`${tag}: 목록 배지는 ${NAME[d.toc] || "없음"}인데 장 배지로 계산하면 ${NAME[want]}`);
  if (stat[d.no] && stat[d.no] !== want) errors.push(`${tag}: index 구현 현황 표는 ${NAME[stat[d.no]]}인데 장 배지로 계산하면 ${NAME[want]}`);
}

console.log(`기획서 ${docs.length}개 검사`);
for (const e of errors) console.log("  어긋남  " + e);
for (const n of notes) console.log("  확인    " + n);
if (!errors.length) console.log(notes.length ? "어긋난 곳 없음 (확인할 것만 있음)" : "어긋난 곳 없음");
process.exit(errors.length ? 1 : 0);
