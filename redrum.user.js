// ==UserScript==
// @name         redrum · mặc áo cho Google AI Studio
// @namespace    redrum
// @version      3.5
// @description  Giao diện kiểu KakaoTalk và hộp thư điện thoại ngay trong Google AI Studio. Không gửi dữ liệu đi đâu, mọi thứ lưu trên máy bạn.
// @author       redrum
// @match        https://aistudio.google.com/*
// @icon         data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20512%20512%22%3E%3Crect%20width%3D%22512%22%20height%3D%22512%22%20rx%3D%22112%22%20fill%3D%22%2314080A%22/%3E%3Cg%20transform%3D%22translate%28142%20290%29%20scale%28.40%29%22%3E%3Cpath%20d%3D%22M25%20-573H259L293%20-370V0H64V-377ZM554%20-584V-389Q522%20-395%20496%20-398Q469%20-400%20447%20-400Q406%20-400%20371%20-384Q336%20-369%20314%20-332Q293%20-294%20293%20-228L251%20-280Q260%20-342%20276%20-398Q291%20-453%20318%20-496Q345%20-540%20386%20-565Q426%20-590%20485%20-590Q501%20-590%20518%20-588Q535%20-587%20554%20-584Z%22%20fill%3D%22%23E0102A%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M63.0%20-30L63.0%2050.22C63.0%2089.28%2049.8%20119.52000000000001%2049.8%20190.8A79.2%2079.2%200%200%200%20208.2%20190.8C208.2%20119.52000000000001%20195.0%2089.28%20195.0%2050.22L195.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M218.0%20-30L218.0%2020.520000000000003C218.0%2036.48000000000001%20211.8%2049.32000000000001%20211.8%2082.80000000000001A37.199999999999996%2037.199999999999996%200%200%200%20286.2%2082.80000000000001C286.2%2049.32000000000001%20280.0%2036.48000000000001%20280.0%2020.520000000000003L280.0%20-30Z%22/%3E%3C/g%3E%3Cpath%20d%3D%22M193.6%20406C195.275%20414.5%20210.35%20428.0%20210.35%20440.0C210.35%20449.25%20202.98%20456%20193.6%20456C184.22%20456%20176.85%20449.25%20176.85%20440.0C176.85%20428.0%20191.92499999999998%20414.5%20193.6%20406Z%22%20fill%3D%22%23E0102A%22/%3E%3C/svg%3E
// @run-at       document-idle
// @grant        none
// @updateURL    https://github.com/conchobietnoi/kkt-redrum/raw/main/redrum.user.js
// @downloadURL  https://github.com/conchobietnoi/kkt-redrum/raw/main/redrum.user.js
// @noframes
// ==/UserScript==
(() => {
'use strict';
if (window.__redrum) return; window.__redrum = true;

/* ---------- lưu trữ trên máy ---------- */
const KEY = 'redrum.v1';
let D = {}; try { D = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) {}
D = Object.assign({ on: true, pal: 'yellow', fs: 16, say: true, me: '', side: true, chips: true, wc: true, chats: {} }, D);
/* kho chung với ggAI: gần đầy thì bỏ tin đã chép của đoạn lâu chưa mở (đọc lại được từ truyện), ảnh, biệt danh, chặn, cuộc gọi giữ nguyên */
const MAX = 2e6;
const trim = max => {
  let n = JSON.stringify(D).length; const cur = pid();
  const old = Object.entries(D.chats).filter(([id, c]) => id !== cur && Object.keys(c.turns || {}).length).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  for (const [, c] of old) { if (n <= max) break; n -= JSON.stringify(c.turns).length + JSON.stringify(c.tm || {}).length; c.turns = {}; delete c.tm; c.cut = 1 }
};
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true } catch (e) { return false } };
const save = () => {
  if (JSON.stringify(D).length > MAX) trim(MAX * .75);
  if (write()) return true;
  trim(0); if (write()) return true;
  toast('Bộ nhớ trình duyệt đầy, thay đổi mới chưa lưu được'); return false;
};
const pid = () => (location.pathname.match(/\/prompts\/([\w-]+)/) || [])[1] || '';
const blank = () => ({ ava: {}, nick: {}, read: {}, turns: {}, extra: [] }), NONE = blank();
const chat = (id = pid()) => id ? D.chats[id] ||= blank() : NONE;
delete D.chats[''];
/* chat nháp luôn bắt đầu trắng, không giữ ảnh của nháp trước */
delete D.chats.new_chat;

/* ---------- tiện ích dựng giao diện (trang cấm innerHTML nên dựng từng phần tử) ---------- */
const el = (tag, at, ...kids) => {
  const n = document.createElement(tag);
  for (const k in at || {}) { const v = at[k]; if (v == null || v === false) continue; if (k.startsWith('on')) n[k] = v; else if (k === 'style') n.style.cssText = v; else if (k === 'value') n.value = v; else n.setAttribute(k, v === true ? '' : v) }
  n.append(...kids.flat(9).filter(x => x != null && x !== false)); return n;
};
const svg = (d, s = 22) => { const N = 'http://www.w3.org/2000/svg', a = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); a.setAttribute('viewBox', '0 0 24 24'); a.setAttribute('width', s); a.setAttribute('height', s); a.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '2'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); a.append(p); return a };
const I = { phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2M3.500 9v6M20.500 9v6', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6L6 18', brush: 'M4 20c4 0 5-2 5-4l9-10a2 2 0 0 0-3-3L6 13c-2 0-3 1-3 3 0 1.500 0 3 1 4z', plus: 'M12 5v14M5 12h14', more: 'M12 5h.01M12 12h.01M12 19h.01' };

/* ---------- ảnh: cất trong IndexedDB, localStorage chỉ giữ mã để không giành chỗ của ggAI ---------- */
const IMG = {}; let db = null;
const store = m => db.transaction('img', m).objectStore('img');
const pull = ok => { const q = store('readonly').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { IMG[c.key] = c.value; c.continue() } else ok(true) }; q.onerror = () => ok(false) };
const idb = new Promise(ok => { try { const r = indexedDB.open('redrum', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => { db = r.result; pull(ok) }; r.onerror = r.onblocked = () => ok(false) } catch (e) { ok(false) } });
const img = v => !v ? '' : v.startsWith('idb:') ? IMG[v] || '' : v;
const keep = (d, s) => { if (!db) return d; const k = 'idb:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); IMG[k] = d; store('readwrite').put(d, k); if (s) { IMG[k + 's'] = s; store('readwrite').put(s, k + 's') } return k };
/* "Playground", "Untitled prompt" là tên chung của ggAI, không phải tên char */
const GEN = n => /^(?:playground|untitled(?: prompt)?)?$/i.test(String(n || '').replace(/^(Copy of\s+)+/i, '').trim());
const pica = k => img(picRaw(k)), srcOf = v => IMG[v + 's'] || img(v);
/* ảnh của đoạn nào chỉ hiện ở đoạn đó: tên đoạn không đủ để biết có cùng char hay không */
const picRaw = k => chat().ava[k] ?? '';

/* ---------- màu ---------- */
const PAL = {
  yellow: { n: 'Vàng KKT', bg: '#BACDDF', mine: '#FFE500', side: '#FFFFFF', card: '#FFFFFF', soft: '#E6EDF4', tx: '#14181F', tv: '#4C5866', ac: '#8A5A00' },
  mint: { n: 'Xanh', bg: '#CFE8DA', mine: '#7BEE94', side: '#FBFFFC', card: '#FFFFFF', soft: '#E2F2E8', tx: '#12201A', tv: '#476054', ac: '#0B6B3A' },
  red: { n: 'Đỏ', bg: '#F3D3D5', mine: '#FF8A8E', side: '#FFFBFB', card: '#FFFFFF', soft: '#FAE6E7', tx: '#241012', tv: '#72494D', ac: '#B00D22' },
  lilac: { n: 'Tím', bg: '#DDD3F2', mine: '#C9ABFF', side: '#FDFBFF', card: '#FFFFFF', soft: '#ECE5F8', tx: '#1B1429', tv: '#5C5075', ac: '#6331BD' },
  pink: { n: 'Hồng', bg: '#FAD9E7', mine: '#FF9FCB', side: '#FFFBFD', card: '#FFFFFF', soft: '#FCE9F1', tx: '#28121C', tv: '#77495F', ac: '#B3246B' },
  night: { n: 'Đêm', bg: '#16171B', mine: '#FFE500', side: '#1D1E23', card: '#26272E', soft: '#2F3139', tx: '#F1F2F5', tv: '#A9AEB9', ac: '#FF8A97', dark: true },
};
const P = () => PAL[D.pal] || PAL.yellow;
const skin = el('style', { id: 'redrum-skin' });
const url = s => 'url("' + s + '")';
const WD = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%20-790%204676%201310%22%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M77.0%20-30L77.0%2098.82000000000001C77.0%20175.68000000000004%2067.80000000000001%20225.12%2067.80000000000001%20274.8A55.199999999999996%2055.199999999999996%200%200%200%20178.2%20274.8C178.2%20225.12%20169.0%20175.68000000000004%20169.0%2098.82000000000001L169.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M2307.0%20-30L2307.0%2032.940000000000005C2307.0%2058.56%202300.6%2077.04%202300.6%20111.6A38.4%2038.4%200%200%200%202377.4%20111.6C2377.4%2077.04%202371.0%2058.56%202371.0%2032.940000000000005L2371.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M3527.0%20-30L3527.0%2058.5C3527.0%20104.0%203517.0%20136.0%203517.0%20190.0A60.0%2060.0%200%200%200%203637.0%20190.0C3637.0%20136.0%203627.0%20104.0%203627.0%2058.5L3627.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M4500.0%20-30L4500.0%2021.6C4500.0%2038.400000000000006%204494.0%2051.60000000000001%204494.0%2084.0A36.0%2036.0%200%200%200%204566.0%2084.0C4566.0%2051.60000000000001%204560.0%2038.400000000000006%204560.0%2021.6L4560.0%20-30Z%22/%3E%3Cpath%20d%3D%22M25%20-573H259L293%20-370V0H64V-377ZM554%20-584V-389Q522%20-395%20496%20-398Q469%20-400%20447%20-400Q406%20-400%20371%20-384Q336%20-369%20314%20-332Q293%20-294%20293%20-228L251%20-280Q260%20-342%20276%20-398Q291%20-453%20318%20-496Q345%20-540%20386%20-565Q426%20-590%20485%20-590Q501%20-590%20518%20-588Q535%20-587%20554%20-584ZM950%2017Q844%2017%20761%20-21Q678%20-59%20630%20-128Q582%20-197%20582%20-289Q582%20-379%20628%20-447Q675%20-515%20756%20-552Q836%20-590%20936%20-590Q1041%20-590%201115%20-546Q1189%20-501%201228%20-418Q1268%20-336%201268%20-224H769V-355H1136L1069%20-310Q1065%20-349%201049%20-376Q1033%20-404%201006%20-418Q980%20-432%20944%20-432Q903%20-432%20874%20-416Q845%20-400%20830%20-372Q814%20-343%20814%20-307Q814%20-256%20836%20-221Q859%20-186%20905%20-168Q951%20-149%201019%20-149Q1081%20-149%201142%20-164Q1203%20-179%201253%20-208V-66Q1192%20-26%201116%20-4Q1041%2017%20950%2017ZM1851%200%201823%20-214%201860%20-284%201823%20-377%201873%20-770H2111L2050%20-305L2089%200ZM1897%20-286Q1885%20-195%201844%20-126Q1804%20-58%201740%20-20Q1677%2017%201595%2017Q1512%2017%201448%20-21Q1384%20-59%201348%20-128Q1313%20-196%201313%20-286Q1313%20-378%201348%20-446Q1384%20-515%201448%20-552Q1512%20-590%201595%20-590Q1677%20-590%201740%20-553Q1804%20-516%201845%20-448Q1886%20-379%201897%20-286ZM1544%20-286Q1544%20-248%201560%20-219Q1575%20-190%201603%20-173Q1631%20-156%201667%20-156Q1704%20-156%201738%20-173Q1772%20-190%201798%20-219Q1824%20-248%201836%20-286Q1824%20-324%201798%20-354Q1772%20-383%201738%20-400Q1704%20-417%201667%20-417Q1631%20-417%201603%20-400Q1575%20-383%201560%20-354Q1544%20-324%201544%20-286ZM2136%20-573H2370L2404%20-370V0H2175V-377ZM2665%20-584V-389Q2633%20-395%202606%20-398Q2580%20-400%202558%20-400Q2517%20-400%202482%20-384Q2447%20-369%202426%20-332Q2404%20-294%202404%20-228L2362%20-280Q2371%20-342%202386%20-398Q2402%20-453%202429%20-496Q2456%20-540%202496%20-565Q2537%20-590%202596%20-590Q2612%20-590%202629%20-588Q2646%20-587%202665%20-584ZM2966%2016Q2886%2016%202828%20-17Q2771%20-50%202741%20-110Q2711%20-171%202711%20-251V-573H2940V-284Q2940%20-229%202968%20-199Q2996%20-169%203047%20-169Q3086%20-169%203112%20-184Q3138%20-199%203152%20-228Q3165%20-257%203165%20-299L3234%20-263Q3222%20-172%203183%20-110Q3144%20-47%203088%20-16Q3033%2016%202966%2016ZM3203%200%203165%20-237V-573H3394V-202L3433%200ZM3469%20-573H3698L3737%20-336V0H3508V-371ZM3930%20-590Q4010%20-590%204066%20-557Q4122%20-524%204152%20-464Q4181%20-403%204181%20-322V0H3952V-289Q3952%20-345%203926%20-375Q3899%20-405%203850%20-405Q3815%20-405%203790%20-389Q3764%20-373%203750%20-344Q3737%20-315%203737%20-274L3668%20-310Q3681%20-403%203718%20-465Q3756%20-527%203811%20-558Q3866%20-590%203930%20-590ZM4373%20-590Q4453%20-590%204510%20-557Q4566%20-524%204596%20-464Q4625%20-403%204625%20-322V0H4396V-289Q4396%20-345%204370%20-375Q4343%20-405%204294%20-405Q4259%20-405%204234%20-389Q4208%20-373%204194%20-344Q4181%20-315%204181%20-274L4112%20-310Q4125%20-403%204162%20-465Q4200%20-527%204254%20-558Q4309%20-590%204373%20-590Z%22%20fill%3D%22%2314080A%22/%3E%3Cpath%20d%3D%22M123%20372C127.355%20394.1%20166.55%20429.2%20166.55%20460.4C166.55%20484.45%20147.388%20502%20123%20502C98.612%20502%2079.44999999999999%20484.45%2079.44999999999999%20460.4C79.44999999999999%20429.2%20118.645%20394.1%20123%20372Z%22%20fill%3D%22%23E0102A%22/%3E%3C/svg%3E", WL = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%20-790%204676%201310%22%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M77.0%20-30L77.0%2098.82000000000001C77.0%20175.68000000000004%2067.80000000000001%20225.12%2067.80000000000001%20274.8A55.199999999999996%2055.199999999999996%200%200%200%20178.2%20274.8C178.2%20225.12%20169.0%20175.68000000000004%20169.0%2098.82000000000001L169.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M2307.0%20-30L2307.0%2032.940000000000005C2307.0%2058.56%202300.6%2077.04%202300.6%20111.6A38.4%2038.4%200%200%200%202377.4%20111.6C2377.4%2077.04%202371.0%2058.56%202371.0%2032.940000000000005L2371.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M3527.0%20-30L3527.0%2058.5C3527.0%20104.0%203517.0%20136.0%203517.0%20190.0A60.0%2060.0%200%200%200%203637.0%20190.0C3637.0%20136.0%203627.0%20104.0%203627.0%2058.5L3627.0%20-30Z%22/%3E%3Cpath%20fill%3D%22%23E0102A%22%20d%3D%22M4500.0%20-30L4500.0%2021.6C4500.0%2038.400000000000006%204494.0%2051.60000000000001%204494.0%2084.0A36.0%2036.0%200%200%200%204566.0%2084.0C4566.0%2051.60000000000001%204560.0%2038.400000000000006%204560.0%2021.6L4560.0%20-30Z%22/%3E%3Cpath%20d%3D%22M25%20-573H259L293%20-370V0H64V-377ZM554%20-584V-389Q522%20-395%20496%20-398Q469%20-400%20447%20-400Q406%20-400%20371%20-384Q336%20-369%20314%20-332Q293%20-294%20293%20-228L251%20-280Q260%20-342%20276%20-398Q291%20-453%20318%20-496Q345%20-540%20386%20-565Q426%20-590%20485%20-590Q501%20-590%20518%20-588Q535%20-587%20554%20-584ZM950%2017Q844%2017%20761%20-21Q678%20-59%20630%20-128Q582%20-197%20582%20-289Q582%20-379%20628%20-447Q675%20-515%20756%20-552Q836%20-590%20936%20-590Q1041%20-590%201115%20-546Q1189%20-501%201228%20-418Q1268%20-336%201268%20-224H769V-355H1136L1069%20-310Q1065%20-349%201049%20-376Q1033%20-404%201006%20-418Q980%20-432%20944%20-432Q903%20-432%20874%20-416Q845%20-400%20830%20-372Q814%20-343%20814%20-307Q814%20-256%20836%20-221Q859%20-186%20905%20-168Q951%20-149%201019%20-149Q1081%20-149%201142%20-164Q1203%20-179%201253%20-208V-66Q1192%20-26%201116%20-4Q1041%2017%20950%2017ZM1851%200%201823%20-214%201860%20-284%201823%20-377%201873%20-770H2111L2050%20-305L2089%200ZM1897%20-286Q1885%20-195%201844%20-126Q1804%20-58%201740%20-20Q1677%2017%201595%2017Q1512%2017%201448%20-21Q1384%20-59%201348%20-128Q1313%20-196%201313%20-286Q1313%20-378%201348%20-446Q1384%20-515%201448%20-552Q1512%20-590%201595%20-590Q1677%20-590%201740%20-553Q1804%20-516%201845%20-448Q1886%20-379%201897%20-286ZM1544%20-286Q1544%20-248%201560%20-219Q1575%20-190%201603%20-173Q1631%20-156%201667%20-156Q1704%20-156%201738%20-173Q1772%20-190%201798%20-219Q1824%20-248%201836%20-286Q1824%20-324%201798%20-354Q1772%20-383%201738%20-400Q1704%20-417%201667%20-417Q1631%20-417%201603%20-400Q1575%20-383%201560%20-354Q1544%20-324%201544%20-286ZM2136%20-573H2370L2404%20-370V0H2175V-377ZM2665%20-584V-389Q2633%20-395%202606%20-398Q2580%20-400%202558%20-400Q2517%20-400%202482%20-384Q2447%20-369%202426%20-332Q2404%20-294%202404%20-228L2362%20-280Q2371%20-342%202386%20-398Q2402%20-453%202429%20-496Q2456%20-540%202496%20-565Q2537%20-590%202596%20-590Q2612%20-590%202629%20-588Q2646%20-587%202665%20-584ZM2966%2016Q2886%2016%202828%20-17Q2771%20-50%202741%20-110Q2711%20-171%202711%20-251V-573H2940V-284Q2940%20-229%202968%20-199Q2996%20-169%203047%20-169Q3086%20-169%203112%20-184Q3138%20-199%203152%20-228Q3165%20-257%203165%20-299L3234%20-263Q3222%20-172%203183%20-110Q3144%20-47%203088%20-16Q3033%2016%202966%2016ZM3203%200%203165%20-237V-573H3394V-202L3433%200ZM3469%20-573H3698L3737%20-336V0H3508V-371ZM3930%20-590Q4010%20-590%204066%20-557Q4122%20-524%204152%20-464Q4181%20-403%204181%20-322V0H3952V-289Q3952%20-345%203926%20-375Q3899%20-405%203850%20-405Q3815%20-405%203790%20-389Q3764%20-373%203750%20-344Q3737%20-315%203737%20-274L3668%20-310Q3681%20-403%203718%20-465Q3756%20-527%203811%20-558Q3866%20-590%203930%20-590ZM4373%20-590Q4453%20-590%204510%20-557Q4566%20-524%204596%20-464Q4625%20-403%204625%20-322V0H4396V-289Q4396%20-345%204370%20-375Q4343%20-405%204294%20-405Q4259%20-405%204234%20-389Q4208%20-373%204194%20-344Q4181%20-315%204181%20-274L4112%20-310Q4125%20-403%204162%20-465Q4200%20-527%204254%20-558Q4309%20-590%204373%20-590Z%22%20fill%3D%22%23ffffff%22/%3E%3Cpath%20d%3D%22M123%20372C127.355%20394.1%20166.55%20429.2%20166.55%20460.4C166.55%20484.45%20147.388%20502%20123%20502C98.612%20502%2079.44999999999999%20484.45%2079.44999999999999%20460.4C79.44999999999999%20429.2%20118.645%20394.1%20123%20372Z%22%20fill%3D%22%23E0102A%22/%3E%3C/svg%3E";
function paint() {
  const p = P(), c = chat(), a = pica('main'), m = img(D.me), wall = pica('wall');
  const V = { 'v3-surface': p.bg, 'v3-surface-container': p.card, 'v3-surface-container-high': p.card, 'v3-surface-container-highest': p.soft, 'v3-surface-left-nav': p.side, 'v3-surface-left-nav-border': 'transparent', 'v3-text': p.tx, 'v3-text-var': p.tv, 'v3-text-link': p.ac, 'v3-text-on-button': p.tx, 'v3-button-container': p.soft, 'v3-button-container-high': p.soft, 'v3-button-container-highest': p.soft, 'v3-button-container-accent': p.mine, 'v3-button-container-accent-hover': p.mine, 'v3-hover': p.soft, 'v3-dialog-surface': p.card, 'v3-outline': p.dark ? '#3A3C45' : '#00000022', 'v3-outline-var': p.dark ? '#30323A' : '#00000014', 'nav-item-active': p.dark ? '#33353E' : '#0000001A', 'nav-item-hover': p.soft, 'markdown-blockquote-bg': p.soft, 'logo-lockup': p.tx };
  /* giấu dòng dặn AI trên màn hình (AI vẫn đọc đủ), kể cả khi tắt giao diện để xài theme khác */
  const HIDE = '[data-rdm=note]{display:none!important}\n[data-rdm=head]{font-size:12px!important;opacity:.65}';
  skin.textContent = !D.on ? '' : `
body{color-scheme:${p.dark ? 'dark' : 'light'}!important;${Object.entries(V).map(([k, v]) => `--color-${k}:${v}!important`).join(';')};--rdm-mine:${p.mine};--rdm-card:${p.card};--rdm-soft:${p.soft};--rdm-tx:${p.tx};--rdm-ac:${p.ac}}
body,.makersuite-layout,.layout-wrapper,ms-prompt-renderer,ms-chunk-editor,.chunk-editor-main{background:${p.bg}!important;color:${p.tx}!important}
.nav-content,ms-right-side-panel .content-container,ms-run-settings{background:${p.side}!important}
a.logo-wrapper>*{display:none!important}
a.logo-wrapper{width:132px!important;height:40px!important;background:${url(p.dark ? WL : WD)} left center/contain no-repeat!important}
${wall ? `.chunk-editor-main{background:linear-gradient(${p.bg}59,${p.bg}59),${url(wall)} center/cover!important}ms-header{background:${p.bg}d9!important}ms-chat-bottom-overlay{display:none!important}ms-chat-turn .author-label,ms-chat-turn .turn-action-strip,ms-chat-turn.thought-activity-host .turn-content{background:${p.card}cc!important;border-radius:12px;width:fit-content;max-width:100%}` : ''}
.rdm-side{display:flex;flex-direction:column;gap:8px;padding:4px 0 12px;font:14px/1.4 Inter,system-ui;color:${p.tx}}.rdm-side *{box-sizing:border-box}.rdm-side button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-align:left;padding:0}.rdm-side button:focus-visible{outline:2px solid ${p.ac};outline-offset:2px}
.rdm-side .pl,.rdm-side .tw,.rdm-side .h{padding-left:3px!important}.rdm-side .pl{font-weight:700;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.rdm-side .tw{font-size:12.5px;color:${p.tv}}
.rdm-side .cv{position:relative;width:100%;aspect-ratio:6/5;border-radius:14px;background:${p.soft} center/cover;display:grid;place-items:center;color:${p.tv};font-size:13px;text-align:center}.rdm-side .cv.no{aspect-ratio:auto;height:64px;border:1.5px dashed ${p.tv}88}.rdm-side .cv i{position:absolute;right:8px;bottom:8px;width:30px;height:30px;border-radius:50%;background:${p.card};color:${p.tx};display:grid;place-items:center}
.rdm-side .li{display:flex;align-items:center;gap:9px;width:100%;padding:4px 6px 4px 3px;border-radius:10px;min-height:38px}.rdm-side .li:hover{background:${p.soft}}.rdm-side .li b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.rdm-side .li.s b{font-weight:500}
.rdm-side .mi{width:30px;height:36px;display:grid;place-items:center;border-radius:9px;flex:none}.rdm-side .mi:hover{background:${p.soft}}.rdm-side .a{width:36px;height:36px;border-radius:14px;flex:none;background:${p.dark ? '#4A4E5C' : `color-mix(in srgb,${p.bg} 62%,#3C4654)`} center/cover;color:#fff;display:grid;place-items:center;font-weight:700}.rdm-side .s .a{width:26px;height:26px;border-radius:10px;font-size:12px}.rdm-side .c{background:#D93F0B;color:#fff;font:700 11px/18px system-ui;min-width:18px;border-radius:9px;text-align:center;padding:0 5px}.rdm-side .h{font-size:11.5px;letter-spacing:.04em;color:${p.tv};padding:4px 6px 0}
.rdm-chip{border:0;cursor:pointer;height:32px;padding:0 13px;border-radius:16px;background:${p.soft};color:${p.tx};font:500 13px/32px Inter,system-ui;white-space:nowrap;flex:none}.rdm-chip:focus-visible{outline:2px solid ${p.ac}}
@media(max-width:700px){.rdm-chip{display:none!important}}
.turn-action-strip[data-wc]::after{content:attr(data-wc);font:12px/32px Inter,system-ui;color:${p.tv};margin:0 14px 0 12px;white-space:nowrap;flex:none}
/* bong bóng */
.chat-turn-container{font-size:${D.fs}px}
.chat-turn-container .turn-content,.chat-turn-container .turn-content p,.chat-turn-container .turn-content li{font-size:${D.fs}px!important;line-height:1.65!important}
ms-chat-turn.user-turn ms-prompt-chunk.text-chunk{display:block;background:${p.mine}!important;color:#14181F!important;border-radius:18px 4px 18px 18px!important;padding:12px 16px!important}
ms-chat-turn.user-turn ms-prompt-chunk.text-chunk *{color:#14181F!important;background:transparent!important}
ms-chat-turn.agent-turn:not(.thought-activity-host) ms-prompt-chunk.text-chunk{display:block;background:${p.card}!important;color:${p.tx}!important;border-radius:4px 18px 18px 18px!important;padding:14px 18px!important}
ms-chat-turn blockquote{background:${p.soft}!important;border:0!important;border-radius:14px!important;padding:10px 14px!important;margin:12px 0!important}
.prompt-box-container{background:${p.card}!important;border-radius:20px!important}
ms-chat-turn blockquote,ms-chat-turn blockquote *{color:${p.tx}!important}
ms-chat-turn blockquote p{margin:5px 0!important}
ms-frozen-lake-overlay{display:none!important}
/* ô xổ xuống và bảng bên phải: Google để chữ trắng cứng khi máy đang ở nền tối */
.mat-mdc-select-panel,.mat-mdc-autocomplete-panel{background:${p.card}!important}
.mat-mdc-option,.mat-mdc-option *{color:${p.tx}!important}
.mat-mdc-option:hover,.mat-mdc-option.mdc-list-item--selected,.mat-mdc-option.mat-mdc-option-active{background:${p.soft}!important}
ms-right-side-panel .mat-mdc-text-field-wrapper{background:${p.soft}!important;border-radius:10px!important}
ms-right-side-panel button.system-instructions-card,ms-right-side-panel .model-selector-card{background:${p.soft}!important;box-shadow:none!important}
${HIDE}
ms-run-button button:not([disabled]):not([aria-disabled=true]){background:${p.mine}!important;color:#14181F!important}
ms-run-button button:not([disabled]):not([aria-disabled=true]) *{color:#14181F!important}
::highlight(redrum-say){color:${p.ac}}
${a ? `ms-chat-turn.agent-turn:not(.thought-activity-host) .virtual-scroll-container{position:relative;padding-left:56px!important}
ms-chat-turn.agent-turn:not(.thought-activity-host) .virtual-scroll-container::before{content:"";position:absolute;left:0;top:0;width:44px;height:44px;border-radius:16px;background:${url(a)} center/cover}` : ''}
${m ? `ms-chat-turn.user-turn .virtual-scroll-container{position:relative;padding-right:56px!important}
ms-chat-turn.user-turn .virtual-scroll-container::after{content:"";position:absolute;right:0;top:0;width:44px;height:44px;border-radius:16px;background:${url(m)} center/cover}` : ''}
${a ? `@media(max-width:700px){ms-chat-turn.agent-turn:not(.thought-activity-host) .virtual-scroll-container{padding-left:0!important;padding-top:52px!important}}` : ''}
${m ? `@media(max-width:700px){ms-chat-turn.user-turn .virtual-scroll-container{padding-right:0!important;padding-top:52px!important}}` : ''}
.rdm-btn{display:inline-grid;place-items:center;position:relative;width:38px;height:38px;border:0;border-radius:50%;cursor:pointer;background:${p.dark ? '#33353E' : '#14181F'};color:${p.mine};flex:none;margin-left:6px}
.rdm-btn:focus-visible{outline:3px solid ${p.ac};outline-offset:2px}
.rdm-btn[data-n]::after{content:attr(data-n);position:absolute;right:-4px;top:-4px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#E0102A;color:#fff;font:700 11px/18px system-ui}`;
  if (!D.on) skin.textContent = `${HIDE}\n.rdm-btn{display:inline-grid;place-items:center;position:relative;width:38px;height:38px;border:0;border-radius:50%;cursor:pointer;background:#14181F;color:#FFE500;flex:none;margin-left:6px}.rdm-btn[data-n]::after{content:attr(data-n);position:absolute;right:-4px;top:-4px;min-width:18px;height:18px;border-radius:9px;background:#E0102A;color:#fff;font:700 11px/18px system-ui}`;
}

/* ---------- đọc tin nhắn trong truyện ---------- */
const norm = s => String(s || '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
/* "Mẹ Rum", "Rum's mom" là người khác, không phải Rum */
const KIN = '(?:mẹ|má|bố|ba|cha|dì|cô|chú|bác|ông|bà|con|vợ|chồng|em gái|em trai|chị gái|anh trai|bạn gái|bạn trai|bạn thân|người yêu cũ|quản lý|thư ký|mom|dad|mother|father|sister|brother)';
const PRE = new RegExp('^' + KIN + '(?: của)? '), SUF = new RegExp(' (?:s )?' + KIN + '$');
const kin = (l, s) => [PRE, SUF].some(r => r.test(l) && !r.test(s) && (' ' + l.replace(r, '') + ' ').includes(' ' + s + ' '));
const same = (a, b) => { a = norm(a); b = norm(b); return !!a && !!b && !kin(a, b) && !kin(b, a) && (a === b || a.length > 2 && b.length > 2 && ((' ' + a + ' ').includes(' ' + b + ' ') || (' ' + b + ' ').includes(' ' + a + ' '))) };
const MARK = /^[^\p{L}\d]*(đã bắt máy|đã nghe máy|không bắt máy|không nghe máy|từ chối cuộc gọi|đã cúp máy|đang gọi(?: tới| đến| video)*|cuộc gọi đến|cuộc gọi nhỡ)[^\p{L}\d]*$/iu;
/* char chủ động chặn {{user}}: chỉ nhận khi cả dòng đúng là câu báo */
const CB = /^[^\p{L}\d]*đã chặn(?: bạn)?[^\p{L}\d]*$/iu, CU = /^[^\p{L}\d]*đã (?:bỏ|gỡ) chặn(?: bạn)?[^\p{L}\d]*$/iu;
const HEAD = /^[^\p{L}\d]*(?:KakaoTalk|KKT|SMS|Tin nhắn)[^\p{L}\d@\[]+(.+)$/iu;
const SENT = /^📱\s*\[KakaoTalk → (.+)\]\s*\n?([\s\S]*?)(?:\n\(rep bằng khung[\s\S]*)?$/;
/* dải mốc thời gian đầu lượt: creator ghi sao giữ y vậy */
function header(h) {
  const out = [];
  for (const raw of h.split('\n')) {
    const x = raw.trim(); if (!x || /^(content_copy|download|code|expand_less|expand_more|more_vert|edit|copy code)$/i.test(x)) continue;
    if (/^[-—–_=─━═*~]{3,}$/.test(x) || x.length > 100 || /KakaoTalk|KKT|^\W*SMS/i.test(x)) break;
    const mark = /^[^\p{L}\d\s"“'‘*(\[]/u.test(x), when = /(?:^|\D)(?:[01]?\d|2[0-3])[:h][0-5]\d(?!\d)|\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/.test(x), label = /^[\p{L} ]{2,18}:\s*\S/u.test(x);
    if (!(mark || when || label)) break;
    out.push(x); if (out.length === 6) break;
  }
  return out.some(x => /\d[:h]\d\d|\d{1,2}[\/.-]\d{1,2}/.test(x)) ? out.join('\n') : '';
}
function frames(turn) {
  const out = [];
  for (const q of turn.querySelectorAll('blockquote')) {
    const ps = [...q.querySelectorAll('p')]; if (!ps.length) continue;
    let f = null;
    for (const p of ps) {
      const names = [...p.querySelectorAll('strong')].filter(x => /:\s*$/.test(x.textContent) || /^\s*:/.test(x.nextSibling?.textContent || x.parentElement.nextSibling?.textContent || '')).map(x => x.textContent.trim()).filter(Boolean);
      for (const [i, raw] of (p.innerText || p.textContent).split('\n').entries()) {
        const s = raw.trim(); if (!s) continue;
        const h = !f && s.match(HEAD);
        if (h) { let n = h[1].split(/\s+[·•|]\s+/)[0].trim(); const g = /\(\s*\d+[^)]*\)\s*$/.test(n); n = n.replace(/\s*\([^)]*\)\s*$/, '').trim().slice(0, 40); f = { n, g, l: [] }; const z = h[1].match(/[·•|(]\s*(\d{1,2}):(\d\d)\)?\s*$/); if (z) f.h = z[1].padStart(2, 0) + ':' + z[2]; continue }
        if (!f || /^\d{1,2}$/.test(s)) continue;
        /* mỗi dòng có tên in đậm là một tin, dòng không tên ngay dưới (như lịch nhiều dòng) thuộc về tin đó */
        const by = names.find(n => s.startsWith(n));
        if (by) f.l.push([by.replace(/\s*:\s*$/, ''), s.slice(by.length).replace(/^[\s:]+/, '')]); else if (i && names.length && f.l.length) f.l.at(-1)[1] += '\n' + s; else f.l.push(['', s]);
      }
    }
    if (f && f.n && f.l.length) out.push(f);
  }
  return out;
}
const rendered = t => !!t.querySelector('ms-cmark-node');
/* trang chỉ dựng lượt đang thấy, nên nhớ lại theo vị trí của lượt */
let lastN = 0, stable = 0, PREV = { pid: '', ids: [] }, moved = 0;
/* lượt bị xóa hay chạy lại thì số thứ tự xê dịch: dời mọi thứ đã nhớ theo mã của lượt */
function remap(c, a, b) {
  const at = new Map(b.map((x, i) => [x, i])), to = a.map(x => x && at.has(x) ? at.get(x) : -1);
  if (!to.some(x => x >= 0) || to.every((x, i) => x === i)) return false;
  const mv = o => { const n = {}; for (const k in o || {}) { const j = +k < to.length ? to[k] : +k; if (j >= 0) n[j] = o[k] } return n }, key = s => { const i = s.indexOf('|'), j = to[+s.slice(0, i)]; return j >= 0 ? j + s.slice(i) : '' }, edge = x => x == null ? x : x - to.slice(0, x).filter(y => y < 0).length;
  c.turns = mv(c.turns); c.tm = mv(c.tm); if (c.hid) c.hid = c.hid.map(key).filter(Boolean); if (c.ph) c.ph = Object.fromEntries(Object.entries(c.ph).map(([k, v]) => [key(k), v]).filter(x => x[0]));
  for (const e of c.evs || []) e.at = edge(e.at); for (const k in c.blk || {}) for (const r of c.blk[k]) { r.from = edge(r.from); r.to = edge(r.to) }
  return true;
}
/* khung riêng của người này nay thành khung char: mang theo ảnh, chặn, và dọn đồ lưu dưới tên chung */
function adopt(c, k) {
  if (c.ava[k] != null && c.ava.main == null) c.ava.main = c.ava[k];
  if (c.blk?.[k] && !c.blk.main) { c.blk.main = c.blk[k]; delete c.blk[k] }
  const old = norm(c.name); for (const o of [c.nick, c.read, c.rel, c.nkt]) if (o && old && o[old] != null) { o[k] ??= o[old]; delete o[old] }
}
function scan() {
  const id = pid(); if (!id || id === 'new_chat') return false;
  const c = chat(id), T = [...document.querySelectorAll('ms-chat-turn')]; let ch = false;
  if (!T.length) return false;
  const ids = T.map(t => t.id);
  if (PREV.pid && PREV.pid !== id && Date.now() - moved < 4000 && ids.some(x => x && PREV.ids.includes(x))) return false;
  if (PREV.pid === id && remap(c, PREV.ids, ids)) ch = true;
  PREV = { pid: id, ids };
  T.forEach((t, i) => {
    if (!rendered(t) || t.classList.contains('thought-activity-host')) return;
    /* lúc cuộn, trang giấu chữ trong tích tắc: đọc lúc đó là tưởng trống rồi xóa nhầm */
    if (![...t.querySelectorAll('ms-text-chunk')].some(x => x.offsetHeight && x.innerText.trim())) return;
    let v = null;
    if (t.classList.contains('user-turn')) { const m = (t.querySelector('ms-text-chunk')?.innerText || '').trim().match(SENT); if (m) v = { me: m[1].trim(), t: m[2].trim() };
      /* form {{user}} ở lượt đầu: nhớ tên để tin của mình trong nhóm nằm bên mình */
      if (!i) { const u = [...(t.innerText || '').matchAll(/(?:^|\n)[^\n:]{0,4}?(?:Họ (?:và |& )?tên|Tên|Nghệ danh|Biệt danh|KakaoTalk|Name)[^:\n]{0,24}:[ \t]*([^\n(,;/]{2,30})/giu)].map(m => m[1].trim()).filter(x => norm(x).length > 1).slice(0, 4); if (u.length && JSON.stringify(u) !== JSON.stringify(c.un || [])) { c.un = u; ch = true } } }
    else {
      const f = frames(t); if (f.length) v = { f };
      const h = [...t.querySelectorAll('ms-text-chunk')].map(x => x.innerText).join('\n').trim().slice(0, 400), s = h.match(/(?:^|[^\d:])([01]?\d|2[0-3]):([0-5]\d)(?!\d)/), d = h.match(/(?:^|\D)(0?[1-9]|[12]\d|3[01])[\/.-](0?[1-9]|1[0-2])[\/.-](\d{4})(?!\d)/) || (() => { const x = h.match(/(?:^|[^\d\/])(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])(?![\d\/])/), y = Object.values(c.tm || {}).map(z => z[0]).filter(Boolean).at(-1); if (!x) return null; if (y) return [0, x[1], x[2], y.slice(0, 4)];
        const wd = h.match(/chủ nhật|thứ\s*(hai|ba|tư|năm|sáu|bảy|[2-7])/i), z = !wd ? -1 : !wd[1] ? 0 : ({ hai: 1, ba: 2, 'tư': 3, 'năm': 4, 'sáu': 5, 'bảy': 6 })[wd[1].toLowerCase()] ?? wd[1] - 1, n0 = new Date().getFullYear();
        for (const n of [n0, n0 - 1, n0 - 2, n0 + 1, n0 - 3, n0 - 4]) if (z < 0 || new Date(n, x[2] - 1, x[1]).getDay() === z) return [0, x[1], x[2], String(n)]; return null })();
      const w = [d ? d[3] + '-' + d[2].padStart(2, 0) + '-' + d[1].padStart(2, 0) : '', s ? s[1].padStart(2, 0) + ':' + s[2] : '']; c.tm ||= {};
      if (s) { const ln = h.split('\n').find(x => x.includes(s[0].trim())) || '', pt = ln.split(/\s+[—–·|]\s+/), ix = pt.findIndex(x => /\d:\d\d/.test(x)), we = pt.slice(ix + 1).filter(x => !/📍|\d{1,2}\/\d/.test(x)).join(' · ').trim().slice(0, 40), pl = (h.match(/(?:Hiện trường|Địa điểm|Bối cảnh|Location)\s*:\s*([^\n]+)/i)?.[1] || pt.find(x => x.includes('📍'))?.replace('📍', '') || '').trim().slice(0, 70); w.push(we, pl) }
      /* thời tiết, nơi chốn ghi ở dòng riêng cũng đọc được */
      const wl = h.match(/^\s*(?:[☀☁⛅⛈🌤-🌩🌧🌨❄🌙🌫🌈🌬]\uFE0F?|Thời tiết\s*:)\s*([^\n]{2,})/mu), p2 = h.match(/^\s*📍\s*([^\n]{2,})/mu);
      if (wl && !w[2]) w[2] = wl[1].trim().slice(0, 60); if (p2 && !w[3]) w[3] = p2[1].trim().slice(0, 70);
      const hd = header(h); if (hd) w[4] = hd;
      if (w.some(Boolean) ? JSON.stringify(c.tm[i]) !== JSON.stringify(w) : c.tm[i]) { if (w.some(Boolean)) c.tm[i] = w; else delete c.tm[i]; ch = true }
    }
    const a = JSON.stringify(v), b = JSON.stringify(c.turns[i] ?? null);
    if (a !== b) { if (v) c.turns[i] = v; else delete c.turns[i]; ch = true }
  });
  stable = T.length === lastN ? stable + 1 : 0; lastN = T.length;
  if (stable > 6) for (const k of Object.keys(c.turns)) if (+k >= T.length) { delete c.turns[k]; ch = true }
  if (stable > 6) for (const k of Object.keys(c.tm || {})) if (+k >= T.length) delete c.tm[k];
  const name = document.querySelector('h1.mode-title')?.textContent.trim(); if (name && c.name !== name && !(GEN(name) && c.name && !GEN(c.name))) { c.name = name; ch = true }
  if (GEN(c.name) && !c.first && !c.names?.length && (c.first = firstFrom(c))) { adopt(c, norm(c.first)); ch = true }
  if (ch) save(); return ch;
}
/* tên đoạn kiểu "RUM - Kang Si-woo": cả hai phần đều là char */
const titleNames = () => (GEN(chat().name) ? '' : chat().name).replace(/^(Copy of\s+)+/i, '').split(/\s+[-–—|·]\s+|\s*[(),/]\s*/).map(x => x.trim().replace(/[.!]+$/, '')).filter(x => x.length > 1 && x.length < 31);
/* tên chung thì char là người nhắn riêng đầu tiên trong truyện */
const firstFrom = c => Object.keys(c.turns || {}).map(Number).sort((a, b) => a - b).flatMap(k => c.turns[k].f || []).find(f => !f.g && !/→|⇒|➡|➜|->|=>/.test(f.n))?.n || '';
const mainName = () => { const c = chat(), p = (GEN(c.name) ? c.first || '' : c.name).replace(/^(Copy of\s+)+/i, '').split(/\s+[-–—|]\s+/)[0].trim().replace(/[.!]+$/, '').slice(0, 30), N = c.names || []; return N.length && ![p, ...titleNames()].some(x => N.some(n => same(x, n))) ? N[0] : p || 'Char' };
/* một người nhiều tên (nghệ danh, tên thật): đọc dòng {{char}} trong System instructions, hoặc người dùng tự gộp */
function learnNames() {
  const c = chat(), s = document.querySelector('.system-instructions-card')?.textContent || ''; if (!s) return;
  const L = [...s.matchAll(/\{\{char\}\}\s*(?:\([^)]*\))?\s*[:=]\s*([^\n.]{2,140})/g)].map(m => m[1]), N = [];
  for (const l of L.slice(0, 2)) for (const x of l.split(/[,;()“”"]|\b(?:known as|also known as|a\.k\.a\.?|aka|stage name|nickname|called|hay gọi là|nghệ danh|còn gọi là|tên thật)\b/i)) { const m = x.trim().match(/^(?:is |là |the )?\s*(\p{Lu}[\p{L}\d'-]*(?:\s+\p{Lu}[\p{L}\d'-]*){0,3})\s*$/u); if (m) N.push(m[1]) }
  const k = [...new Set(N)].slice(0, 5); if (k.length && JSON.stringify(k) !== JSON.stringify(c.names)) { c.names = k; save() }
}
const isMain = n => { const c = chat(), k = norm(n); if (c.split?.includes(k)) return false; return same(n, mainName()) || [...titleNames(), ...(c.names || [])].some(x => same(x, n)) || (c.also || []).includes(k) };
/* gom thành hộp thư */
/* khung ghi biệt danh (cũ hay mới) thì vẫn là người đó; hai người trùng biệt danh thì thôi không đoán */
const akaOf = c => { if (!c.aka) { c.aka = {}; for (const [k, v] of Object.entries(c.nick || {})) if (norm(v) !== k) c.aka[norm(v)] = k } return c.aka };
const canon = (c, n) => { const z = norm(n), r = c.same?.[z] || akaOf(c)[z]; return r ? c.same?.[norm(r)] || r : n };
/* điện thoại là của {{user}}: khung nào là tin giữa người khác với nhau thì trả null */
function owner() {
  const c = chat(), isUser = n => /^(?:\{\{user\}\}|user|bạn|cậu|em|tôi|tao|mình|me)$/i.test(n.trim()) || (c.un || []).some(u => same(u, n));
  const senders = f => [...new Set(f.l.map(x => x[0]).filter(Boolean))], all = Object.values(c.turns).flatMap(v => v.f || []).filter(f => !f.g);
  /* người thật (không phải tên nhóm): từng có khung riêng chỉ mình họ với user nói */
  const person = n => c.extra.some(x => same(x, n)) || all.some(f => same(f.n, n) && senders(f).every(w => same(w, n) || isUser(w)));
  /* tên đã gộp thì tính là một người */
  const R = n => canon(c, n), third = n => !isUser(n) && !isMain(R(n)) && person(R(n));
  return f => {
    const to = f.n.split(/\s*(?:→|⇒|➡️?|➜|->|=>)\s*/);
    if (to.length > 1) { if (isUser(to[1])) f = { ...f, n: to[0] }; else if (isUser(to[0])) f = { ...f, n: to[1] }; else return null }
    if (f.g) return f;
    const host = w => same(R(w), R(f.n)) || isMain(R(f.n)) && isMain(R(w)), by = senders(f), odd = by.filter(w => !host(w) && !isUser(w));
    if (!odd.length) return f;
    if (isMain(R(f.n))) return (c.un || []).length || odd.some(third) ? null : f;
    return person(R(f.n)) && odd.some(w => isMain(R(w)) || third(w)) ? null : f;
  };
}
function inbox() {
  const c = chat(), mine = owner();
  const box = [], real = n => canon(c, n), find = (n, g) => (!g && isMain(n) && box.find(b => b.main)) || box.find(b => norm(b.n) === norm(n)) || (!g && box.find(b => !b.g && same(b.n, n)));
  const get = (n, g) => { if (!g) n = real(n); let b = find(n, g); if (!b) { b = { n, g: !!g, m: [], at: -1 }; box.push(b) } return b };
  box.push({ n: mainName(), g: false, m: [], at: -1, main: true }); for (const n of c.extra) get(n);
  const K = Object.keys(c.turns).map(Number).sort((a, b) => a - b);
  const TK = Object.keys(c.tm || {}).map(Number).sort((a, b) => a - b);
  /* giờ riêng của từng tin: (21:30) ở cuối tin, hoặc giờ ở đầu khung; trễ hơn giờ truyện tức là tin của hôm trước */
  const own = (t, T, h) => {
    const z = t.match(/\s*[(\[](\d{1,2}):(\d\d)[)\]]\s*$/), s = z ? z[1].padStart(2, 0) + ':' + z[2] : h; if (!s) return { t, ...T }; let d = T.d;
    const mi = x => x.slice(0, 2) * 60 + +x.slice(3), df = d && T.s ? mi(s) - mi(T.s) : 0, sh = df > 240 ? -1 : df < -1200 ? 1 : 0;
    if (sh) { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + sh); d = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, 0) + '-' + String(x.getDate()).padStart(2, 0) }
    return { t: z ? t.slice(0, z.index) : t, d, s, q: T.q };
  };
  const at = k => { let d = '', s = ''; for (const z of TK) { if (z > k) break; d = c.tm[z][0] || d; s = c.tm[z][1] || s } return { d, s, q: k } };
  const evs = [...(c.evs || [])], flush = k => { while (evs.length && evs[0].at <= k) { const e = evs.shift(), b = e.main ? box.find(x => x.main) : get(e.n); b.m.push({ me: true, sys: true, t: e.t, ...at(k) }) } };
  for (const k of K) {
    flush(k); const v = c.turns[k], T = at(k);
    if (v.me) { const b = get(v.me); b.m.push({ me: true, t: v.t, ...T }); b.at = k; Object.assign(b, T) }
    else for (const f of v.f.map(mine).filter(Boolean)) {
      const isMe = by => by && (c.un || []).some(u => same(u, by)), host = by => same(real(by), real(f.n)) || isMain(real(f.n)) && isMain(real(by)), by = [...new Set(f.l.map(x => x[0]).filter(Boolean))];
      const dm = !f.g && (!by.length || isMain(real(f.n)) || by.some(host) || by.every(isMe)), grp = !dm, b = get(f.n, grp); if (dm && c.blk?.[b.main ? 'main' : norm(b.n)]?.some(x => k >= x.from && (x.to == null || k < x.to))) continue; if (grp) b.g = true; else if (!akaOf(c)[norm(f.n)]) b.as = f.n;
      for (const [w, t0] of f.l) { const o = own(t0, T, f.h), t = o.t; if (dm && !isMe(w) && (CB.test(t) || CU.test(t))) { if (w && !host(w)) continue; b.cb = CB.test(t); b.m.push({ me: true, sys: true, ...o, t: b.cb ? '🚫 Bạn đã bị chặn' : '✅ Bạn được bỏ chặn' }); b.d = o.d; b.s = o.s; continue } if (MARK.test(t)) { if (dm && /đang gọi|cuộc gọi đến/i.test(t)) b.cb = false; b.m.push({ me: true, sys: true, ...o, t: '📞 ' + t.replace(/^[^\p{L}\d]+/u, '') }); b.d = o.d; b.s = o.s; continue } if (f.l.length === 1 && /^[\s(\[*]*(?:đã đọc|seen|읽음)[\s)\].*✓]*$/iu.test(t)) { for (const x of b.m) if (x.me) x.rd = true } else { const mine2 = isMe(w) || dm && w && !host(w); if (dm && !mine2) b.cb = false; b.m.push(mine2 ? { me: true, ...o } : { by: dm ? '' : w, ...o }) } b.d = o.d; b.s = o.s }
      b.at = k }
  }
  flush(1e9);
  if (c.hid) for (const b of box) b.m = b.m.filter(m => !c.hid.includes(m.q + '|' + m.t));
  for (const b of box) { b.k = norm(b.n); b.un = Math.max(0, b.m.filter(x => !x.me).length - (c.read[b.k] || 0)); b.also = [...new Set([b.n, b.as].filter(Boolean))]; b.show = c.nick[b.k] || b.n }
  return box.sort((a, b) => b.at - a.at);
}

/* ---------- gửi vào ô chat của ggAI ---------- */
const box = () => document.querySelector('ms-prompt-box textarea');
const runBtn = () => document.querySelector('ms-run-button button');
const busy = () => /stop|dừng/i.test(runBtn()?.textContent || '');
const put = v => { const t = box(); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, v); t.dispatchEvent(new Event('input', { bubbles: true })) };
async function send(name, text, run = true, call = false) {
  if (!box()) return toast('Mở một đoạn chat trước nha'), false;
  if (busy()) return toast('Char đang rep, đợi xíu'), false;
  const c0 = chat(), bx = inbox().find(b => (b.as || b.n) === name); if (bx?.cb) return toast(bx.show + ' đang chặn bạn'), false; const nk = bx && c0.nick[bx.k], told = c0.nkt ||= {}; let extra = '';
  if (bx && !call) { if ((nk || '') !== (told[bx.k] || '')) { extra += nk ? ' {{user}} vừa đổi tên lưu của ' + name + ' trong máy thành "' + nk + '", ' + name + ' biết chuyện này, phản ứng đúng tính cách, đừng nhắc hoài. Đầu khung KakaoTalk vẫn ghi tên ' + name + ', không ghi biệt danh.' : ' {{user}} vừa bỏ biệt danh đã đặt cho ' + name + '.'; told[bx.k] = nk || '' } if (!bx.m.some(m => !m.sys) && c0.rel?.[bx.k]) extra += ' ' + name + ' là ai: ' + c0.rel[bx.k] + '.'; save() }
  const keep = box().value; if (!run && keep.trim()) return toast('Ô chat ggAI đang có chữ, gửi hoặc xóa trước nha'), false;
  put('📱 [KakaoTalk → ' + name + ']\n' + text + '\n(rep bằng khung KakaoTalk của ' + name + (call === 'block' ? ': ' + name + ' vừa bị {{user}} chặn. Từ giờ ' + name + ' không nhắn hay gọi qua KakaoTalk cho {{user}} được nữa, đừng ra khung KakaoTalk riêng của ' + name + ' cho tới khi được bỏ chặn. ' + name + ' không được báo, chỉ thấy tin mình gửi cứ còn số 1, rồi tự nhận ra và phản ứng theo tính cách, muốn liên lạc thì tìm cách khác.)' : call === 'unblock' ? ': {{user}} vừa bỏ chặn ' + name + '. ' + name + ' nhắn lại được rồi, có nhắn hay không là tùy tính cách và tình huống.)' : call ? ': {{user}} đang ' + (text.includes('video') ? 'gọi video' : 'gọi thoại') + ' cho ' + name + '. Bắt máy hay không là tùy tính cách và tình huống. Trong khung chỉ ghi đúng một dòng: Đã bắt máy, hoặc Không bắt máy. Bắt máy thì kể tiếp cuộc gọi trong truyện, để lời ' + name + ' trong ngoặc kép, rồi dừng chờ {{user}} nói. ' + name + ' cúp trước thì khung ghi thêm: Đã cúp máy.)' : ', ngắn thôi. Có lý do trong truyện thì được ngó lơ: đọc mà không rep thì trong khung chỉ ghi đúng hai chữ Đã đọc, chưa đọc thì không ra khung. Người đang đứng cạnh chỉ thấy bấm điện thoại, không biết nội dung. Khung KakaoTalk chỉ dành cho tin trên máy {{user}}, người khác nhắn cho nhau thì kể bằng lời, không ra khung.' + extra + ')'));
  if (!run) { toast('Đã điền vào ô chat, bấm Run khi muốn gửi'); return true }
  for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 80)); const b = runBtn(); if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') { b.click(); setTimeout(() => keep && box() && !box().value && put(keep), 600); return true } }
  toast('Tin đã nằm trong ô chat, bấm Run giúp nha'); return false;
}

/* ---------- điện thoại: cửa sổ Chats và cửa sổ trò chuyện, kéo được, bố cục kiểu app nhắn tin trên máy tính ---------- */
const host = el('div', { id: 'redrum-phone', style: 'position:fixed;inset:0;z-index:9999;pointer-events:none' });
const root = host.attachShadow({ mode: 'open' }), css = el('style'), app = el('div'); root.append(css, app);
let ui = { open: false, who: '', tab: 'chats', draft: {}, top: 'list', roll: {}, big: {} };
const wide = () => innerWidth >= 900;
const watching = k => ui.open && ui.who === k && !ui.roll.chat && !ui.opt;
function toast(m) { root.querySelector('.toast')?.remove(); const t = el('div', { class: 'toast', role: 'status' }, m); root.append(t); setTimeout(() => t.remove(), 3200) }
function dress() {
  const p = P(), mix = n => `color-mix(in srgb,${p.tx} ${n}%,${p.side})`;
  css.textContent = `*{box-sizing:border-box;margin:0}button,input,textarea{font:inherit;color:inherit}button{border:0;background:none;cursor:pointer;padding:0;text-align:inherit}button:focus-visible,input:focus-visible{outline:2px solid ${p.ac};outline-offset:2px}textarea:focus{outline:none}
.w{position:fixed;pointer-events:auto;display:flex;width:430px;max-width:calc(100vw - 16px);height:min(690px,calc(100vh - 92px));border-radius:10px;overflow:hidden;color:${p.tx};background:${p.side};font:14.5px/1.45 Inter,Pretendard,"Apple SD Gothic Neo","Segoe UI",system-ui,sans-serif;box-shadow:0 0 0 1px ${p.dark ? '#ffffff24' : '#0002'},0 16px 44px #0006}
.w.big{height:calc(100vh - 16px)}.gr{flex:none;height:18px;cursor:ns-resize;touch-action:none;display:grid;place-items:center}.gr::after{content:"";width:44px;height:4px;border-radius:2px;background:${p.tv}66}.w.roll .gr{display:none}@media(min-width:900px){.gr{cursor:nwse-resize}}.w.roll{height:auto}.w.roll .body,.w.roll .rail{display:none}.col{flex:1;min-width:0;display:flex;flex-direction:column}.body{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}
.bar{display:flex;justify-content:flex-end;height:32px;flex:none;cursor:move;touch-action:none;align-items:stretch}.bar b{flex:1;padding:8px 14px 0;font-size:12.5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.bar button{width:40px;display:grid;place-items:center;color:${p.tv}}.bar button:hover{background:#8883;color:${p.tx}}
.rail{overflow-y:auto;scrollbar-width:none;width:72px;flex:none;background:${mix(5)};display:flex;flex-direction:column;align-items:center;gap:14px;padding:30px 0 16px}.rail button{flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;color:${p.tv};position:relative;opacity:.8}.rail button:hover{background:#8882}.rail button[aria-pressed=true]{color:${p.tx};opacity:1}.rail i{position:absolute;right:-1px;top:0}.rail .f path{fill:currentColor}.rail .d path{stroke-width:3.6}.rail hr{flex:1;border:0}
.n{font:700 11.5px/18px Inter,system-ui;min-width:18px;height:18px;border-radius:9px;background:#D93F0B;color:#fff;text-align:center;padding:0 5px;flex:none;font-style:normal}
.hd{display:flex;align-items:center;gap:2px;padding:4px 14px 8px 22px}.hd h2{font-size:19px;font-weight:700;flex:1;min-width:0}.hd h2 button{display:inline-flex;align-items:center;gap:6px;font-weight:700}.ib{width:38px;height:38px;display:grid;place-items:center;border-radius:10px;flex:none}.ib:hover,.ib[aria-pressed=true]{background:#8883}
.ps{display:flex;gap:8px;padding:2px 22px 10px}.p{height:36px;min-width:42px;padding:0 14px;border-radius:18px;background:${mix(6)};display:inline-flex;align-items:center;justify-content:center;gap:7px;font-size:13.5px}.p:hover{background:${mix(11)}}.p[aria-pressed=true]{background:${p.tx};color:${p.side}}
.sc{flex:1;overflow:auto;min-height:0;scrollbar-width:thin;scrollbar-color:${p.tv} transparent}.rows{padding:0 14px 12px}.row{width:100%;display:flex;gap:13px;align-items:center;padding:12px 8px;border-radius:9px}.row:hover{background:${mix(4)}}.row.on{background:${mix(9)}}.row>div:not(.av){flex:1;min-width:0}.row b,.row span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.row b{font-weight:650}.row span{color:${p.tv};font-size:13.5px}.row .r{flex:none!important;align-self:stretch;display:flex;flex-direction:column;align-items:flex-end;gap:5px;font-size:12.5px;color:${p.tv}}
.lb{padding:12px 8px 4px;font-size:12.5px;color:${p.tv}}.av{width:48px;height:48px;border-radius:19px;background:${p.dark ? '#4A4E5C' : `color-mix(in srgb,${p.bg} 62%,#3C4654)`} center/cover;color:#fff;display:grid;place-items:center;font-weight:700;font-size:18px;flex:none}.av.s{width:40px;height:40px;border-radius:16px;font-size:15px}
.fi{margin:0 22px 10px;display:flex;gap:8px}.fi input,.in{flex:1;width:100%;min-width:0;height:38px;border:0;border-radius:10px;background:${mix(6)};padding:0 13px}
.ct{background:${pica('pwall') ? `linear-gradient(${p.bg}40,${p.bg}40),${url(pica('pwall'))} center/cover` : p.bg}}.ct .hd{padding:4px 12px 10px 16px;gap:4px}.ct .hd h2{font-size:16.5px;font-weight:600;padding-left:8px;line-height:1.3}.ct .hd h2 span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.ct .hd h2 small{font-size:12.5px;font-weight:400;color:${p.tv};display:flex;align-items:center;gap:4px}
.ms{padding:8px 16px 18px;display:flex;flex-direction:column;gap:5px}.g{display:flex;gap:9px;align-items:flex-start;margin-top:5px}.g .c{display:flex;flex-direction:column;gap:5px;align-items:flex-start;min-width:0;flex:1}.g small.nm{font-size:12.5px;color:${p.tv}}.l{display:flex;align-items:flex-end;gap:6px;max-width:88%}.l.me{align-self:flex-end;flex-direction:row-reverse;max-width:82%}.l time{font-size:11.5px;color:${p.tv};white-space:nowrap;display:flex;flex-direction:column;align-items:flex-end;line-height:1.35}.l time b{color:#FFE500;font-size:13px;font-weight:800;line-height:1.2;text-shadow:0 0 1px #0009,0 1px 1px #0005}
.b{padding:8px 12px;border-radius:11px;background:${p.card};overflow-wrap:anywhere;white-space:pre-wrap;min-width:0}.l.me .b{background:${p.mine};color:#14181F}.l.t .b{border-top-left-radius:3px}.l.me.t .b{border-top-left-radius:11px;border-top-right-radius:3px}.b mark{background:#FF9B3D;color:#14181F}.b.im{width:210px;min-height:120px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;font-size:13px;background:linear-gradient(160deg,${p.soft},${p.card})}.l.me .b.im{background:${p.mine}}
.dt{align-self:center;display:flex;align-items:center;gap:7px;background:#0000001A;border-radius:16px;padding:5px 15px;font-size:12.5px;margin:12px 0 7px}${p.dark ? '.dt{background:#ffffff1f}' : ''}
.cp{background:${p.card};flex:none}.b,.cp textarea{font-size:${D.pfs || 14.5}px}.sys{align-self:center;background:#0000001A;border-radius:16px;padding:5px 15px;font-size:12.5px;margin:8px 0;text-align:center;max-width:90%}.b.im[style]{background-size:cover!important;background-position:center!important;min-height:210px;cursor:pointer}.b.im[style] span{background:#000A;color:#fff;border-radius:8px;padding:3px 8px}.b{cursor:pointer}.act{display:flex;gap:4px;margin:-1px 0 3px 49px;flex-wrap:wrap}.act.me{align-self:flex-end;margin-left:0}.act button{font-size:12px;padding:5px 10px;border-radius:12px;background:${p.card}cc}.act button:hover{background:${p.card}}.imgs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.imgs button{display:flex;flex-direction:column;gap:5px;font-size:12px;text-align:center;align-items:center;min-width:0}.imgs i{width:100%;aspect-ratio:1;border-radius:12px;background:${mix(6)} center/cover;display:grid;place-items:center;font-size:22px;font-style:normal;color:${p.tv}}.imgs span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}.cp textarea{display:block;width:100%;height:74px;resize:none;border:0;background:none;padding:13px 17px 4px;line-height:1.45}.tl{display:flex;align-items:center;gap:1px;padding:4px 10px 10px 12px}.tl u{flex:1}.tl input{width:66px;height:16px;margin-right:10px;appearance:none;background:linear-gradient(${p.tv}66,${p.tv}66) center/100% 2px no-repeat;cursor:pointer}.tl input::-webkit-slider-thumb{appearance:none;width:15px;height:15px;border-radius:50%;background:${p.card};border:1.5px solid ${p.tv}}.tl input::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:${p.card};border:1.5px solid ${p.tv}}.go{display:flex;border-radius:9px;background:${p.mine};color:#14181F;overflow:hidden;height:38px}.go button{padding:0 14px;font-weight:600}.go button+button{padding:0 9px;border-left:1px solid #0002;display:grid;place-items:center}.go.off{background:${mix(6)};color:${p.tv}}.w .go.one{padding:0 16px;font-weight:600;align-items:center}
.mn{position:absolute;z-index:4;background:${p.card};border-radius:12px;box-shadow:0 0 0 1px #0002,0 10px 28px #0005;padding:6px;min-width:180px}.mn button{display:block;width:100%;padding:9px 12px;border-radius:8px}.mn button:hover,.mn button[aria-pressed=true]{background:#8882}.mn.em{display:grid;grid-template-columns:repeat(8,36px);min-width:0}.mn.em button{padding:0;height:36px;font-size:20px;text-align:center}
.ask{display:flex;align-items:center;gap:8px;padding:9px 16px;background:${p.card};font-size:13.5px}.ask span{flex:1}
.bad{color:${p.dark ? '#FF8A97' : '#B00D22'}}.blk{padding:18px 20px;display:flex;gap:12px;align-items:center;background:${p.card}}.blk span{flex:1;font-size:13.5px}.row.no .av{filter:grayscale(1);opacity:.55}.row.no b{color:${p.tv}}.pin{display:flex;gap:10px;align-items:flex-start;width:calc(100% - 24px);margin:0 12px 8px;padding:9px 13px;border-radius:10px;background:${p.card};font-size:13.5px;box-shadow:0 1px 5px #0002}.pin span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pin[aria-expanded=true] span{white-space:pre-wrap;max-height:210px;overflow:auto}.cw{position:fixed;left:min(240px,calc((100vw - 290px)/2));bottom:130px;z-index:6;pointer-events:auto;width:290px;border-radius:22px;padding:12px 18px 20px;display:flex;flex-direction:column;align-items:center;gap:9px;background:#23262E center/cover;color:#fff;font:14.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 0 0 1px #ffffff1f,0 16px 44px #0008}.cd{align-self:stretch;text-align:center;font-size:12.5px;color:#C9CED8;cursor:move;touch-action:none;padding:2px 0 6px}.ca{width:92px;height:92px;border-radius:36px;background:#5C6675 center/cover;display:grid;place-items:center;font-size:34px;font-weight:700}.cw.vd .ca{visibility:hidden;height:70px}.cw>b{font-size:18px}@media(max-height:560px){.cw{bottom:8px;gap:5px;padding:8px 14px 10px;max-height:calc(100vh - 16px);overflow:auto}.cw .ca{display:none}}.ct2{color:#D5DAE3;font-variant-numeric:tabular-nums}.rg{animation:rg 1.4s infinite}@keyframes rg{0%{box-shadow:0 0 0 0 #ffffff55}100%{box-shadow:0 0 0 18px #ffffff00}}@media(prefers-reduced-motion:reduce){.rg{animation:none}}
@supports (-webkit-touch-callout:none){input,.cp textarea{font-size:16px!important}}.cs{display:flex;gap:7px;width:100%;margin-top:4px}.cs input{flex:1;min-width:0;height:38px;border:0;border-radius:12px;padding:0 12px;background:#ffffff24;color:#fff}.cs input::placeholder{color:#C9CED8}.cs .go.one{align-items:center;padding:0 14px;font-weight:600}.cs .go[disabled]{opacity:.5}.cr2{display:flex;gap:38px;margin-top:8px}.rd{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:12.5px}.rd button{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:#fff}.rd .no{background:#E0243A}.rd .no svg path{fill:currentColor}.rd .ok{background:#1E9E4F}.rd button[disabled]{opacity:.45}.cr{position:fixed;inset:0;z-index:8;pointer-events:auto;background:#000A;display:grid;place-items:center;overflow:auto;font:14.5px/1.45 Inter,system-ui,sans-serif;color:${p.tx}}.cb{background:${p.side};border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:13px;align-items:center;width:min(364px,calc(100vw - 24px))}.cb>b{align-self:flex-start;font-size:16px}.fr{position:relative;overflow:hidden;border-radius:14px;background:${p.soft};cursor:grab;touch-action:none;box-shadow:0 0 0 2px ${p.tx}}.fr:active{cursor:grabbing}.fr:focus-visible{outline:3px solid ${p.ac};outline-offset:3px}.fr img{position:absolute;max-width:none;user-select:none;pointer-events:none}.fr .bg{inset:-8%;width:116%;height:116%;object-fit:cover;filter:blur(14px)}.zr{display:flex;gap:10px;align-items:center;width:100%}.zr input{flex:1}.cb .sw{justify-content:center}.cb .go.one{align-items:center;justify-content:center;font-weight:600;padding:0 16px}.hint{padding:26px 20px;text-align:center;color:${p.tv};font-size:13.5px}.set{padding:6px 22px 22px;display:flex;flex-direction:column;gap:18px}.set h3{font-size:13.5px;margin-bottom:8px}.sw{display:flex;gap:9px;flex-wrap:wrap}.dot{width:38px;height:38px;border-radius:50%;border:3px solid ${p.side};box-shadow:0 0 0 1px ${p.tv}}.mn button.dot{border-radius:50%;flex:none}.dot.on{box-shadow:0 0 0 3px ${p.tx}}.ln{display:flex;align-items:center;gap:12px}.ln>span{flex:1}input[type=range]{accent-color:${p.ac}}.set input[type=range]{width:100%}input[type=checkbox]{width:21px;height:21px;accent-color:${p.ac}}
.toast{position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#14181F;color:#fff;padding:10px 18px;border-radius:22px;font:14px/1.4 Inter,system-ui;max-width:86vw;z-index:9;box-shadow:0 4px 18px #0006}`;
}
const J = { hang: 'M3.500 15.500c-1-3 3-6.500 8.500-6.500s9.500 3.500 8.500 6.500l-3.700 1-1.300-3c-2-.8-5-.8-7 0l-1.300 3z', user: 'M12 11.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c0-4 3.500-6 7.500-6s7.500 2 7.500 6z', chat: 'M12 4c-5 0-9 3.200-9 7.200 0 2.500 1.600 4.700 4 6L6 21l4.500-2.700 1.500.1c5 0 9-3.200 9-7.200S17 4 12 4z', dots: 'M5 12h.01M12 12h.01M19 12h.01', bell: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4', mute: 'M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4M4 4l16 16', gear: 'M12 15.200a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM12 2.800l2.300 2.500 3.400-.5.700 3.300 2.900 1.800-1.400 3.100 1.400 3.100-2.900 1.800-.7 3.300-3.400-.5L12 21.200l-2.300-2.500-3.400.5-.7-3.300-2.900-1.800L4.100 11 2.700 7.900l2.900-1.800.7-3.300 3.400.5z', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4.500 4.500', two: 'M9 4C5.100 4 2 6.500 2 9.600c0 1.900 1.100 3.600 2.900 4.600L4.200 17l3.300-1.900c.5.1 1 .1 1.500.1 3.900 0 7-2.500 7-5.600S12.900 4 9 4zM18.500 9.500c2.100.9 3.500 2.600 3.500 4.600 0 1.600-.9 3-2.300 4l.6 2.500-2.900-1.600c-2.600.4-5-.4-6.400-1.900', add: 'M20.500 12.500c-.6 3.500-4.200 6-8.500 6l-1.500-.1L6 21l.8-3.600c-2.400-1.300-3.800-3.500-3.800-6C3 7.400 7 4.200 12 4.200M18.500 3v7M15 6.500h7', sort: 'M4 7h16M4 12h10M4 17h6M18 12v7M14.500 15.500h7', call: 'M6.500 3.500l3 .5 1.200 4-2 1.700a12 12 0 0 0 5.600 5.600l1.700-2 4 1.200.5 3c0 1.500-1.300 3-3 3C10 20.500 3.500 14 3.500 6.500c0-1.700 1.500-3 3-3z', video: 'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM16 10.500l6-3.500v10l-6-3.500', bars: 'M4 6.500h16M4 12h16M4 17.500h16', face: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.500 10h.01M15.500 10h.01M8 14.500c2 2.700 6 2.700 8 0', file: 'M7 3.500h7l5 5V18a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 18V5.500a2 2 0 0 1 2-2zM14 3.500V9h5', down: 'M6 9l6 6 6-6', min: 'M5 12h14', max: 'M6 6h12v12H6z', cal: 'M5 6h14v14H5zM5 10.500h14M8.500 3.500V7M15.500 3.500V7' };
const chatKey = b => b.main ? 'main' : b.k;
const ava = (b, s) => { const a = b.mine ? img(D.me) : pica(chatKey(b)); return el('div', { class: 'av' + (s ? ' s' : ''), style: a ? 'background-image:' + url(a) : '' }, a ? '' : (b.g ? '👥' : (b.show[0] || '?').toUpperCase())) };
const ib = (l, d, f, on, s = 21) => el('button', { class: 'ib', 'aria-label': l, title: l, 'aria-pressed': on == null ? null : String(!!on), onclick: f }, svg(d, s));
const pick = (acc, fn) => { document.querySelectorAll('.rdm-file').forEach(x => x.remove()); const f = el('input', { type: 'file', accept: acc, class: 'rdm-file', tabindex: -1, style: 'position:fixed;left:-9999px;top:0;opacity:0' }); f.onchange = () => { const x = f.files[0]; f.remove(); if (x) fn(x) }; document.body.append(f); f.click() };
/* chọn ảnh rồi mở khung chỉnh; cur: ảnh đang xài, có thì mở ra chỉnh lại luôn */
const pic = (fn, w = 256, h = w, cur = '', drop = null) => cur ? crop(cur, fn, w, h, drop) : pick('image/*', f => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { const s = Math.min(1, 1500 / Math.max(im.width, im.height)), c = el('canvas', { width: Math.round(im.width * s), height: Math.round(im.height * s) }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); crop(c.toDataURL('image/jpeg', .9), fn, w, h, drop) }; im.onerror = () => toast('Ảnh này mở không được'); im.src = u });
function crop(src, fn, w, h, drop) {
  root.querySelector('.cr')?.remove(); const im = new Image();
  im.onload = () => {
    const k = Math.min(320 / w, Math.max(150, innerHeight - 330) / h, (innerWidth - 72) / w), fw = w * k, fh = h * k, full = Math.max(fw / im.width, fh / im.height), all = Math.min(fw / im.width, fh / im.height);
    let z = full, x = 0, y = 0; const pts = new Map(), pv = el('img', { src, alt: '', draggable: 'false' }), bg = el('img', { src, alt: '', class: 'bg' });
    const fr = el('div', { class: 'fr', tabindex: 0, role: 'img', 'aria-label': 'Khung ảnh, kéo để dời, phím mũi tên cũng được', style: 'width:' + fw + 'px;height:' + fh + 'px' }, bg, pv);
    const sl = el('input', { type: 'range', min: 0, max: 100, step: .5, 'aria-label': 'Phóng to, thu nhỏ' }), lo = all, hi = full * 4, toS = v => Math.log(v / lo) / Math.log(hi / lo) * 100;
    const show = () => { const mx = Math.abs(im.width * z - fw) / 2, my = Math.abs(im.height * z - fh) / 2; x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); pv.style.cssText = 'width:' + im.width * z + 'px;height:' + im.height * z + 'px;left:' + (fw / 2 + x - im.width * z / 2) + 'px;top:' + (fh / 2 + y - im.height * z / 2) + 'px'; sl.value = toS(z) };
    const zoom = v => { v = Math.max(lo, Math.min(hi, v)); x *= v / z; y *= v / z; z = v; show() };
    sl.oninput = () => zoom(lo * Math.pow(hi / lo, sl.value / 100)); fr.addEventListener('wheel', e => { e.preventDefault(); zoom(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)) }, { passive: false });
    fr.addEventListener('pointerdown', e => { e.preventDefault(); fr.focus(); fr.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]) });
    fr.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const P2 = [...pts.entries()].find(q => q[0] !== e.pointerId)?.[1], b = [e.clientX, e.clientY]; if (P2) { const d = q => Math.hypot(q[0] - P2[0], q[1] - P2[1]) || 1; zoom(z * d(b) / d(a)) } else { x += b[0] - a[0]; y += b[1] - a[1]; show() } pts.set(e.pointerId, b) });
    for (const ev of ['pointerup', 'pointercancel']) fr.addEventListener(ev, e => pts.delete(e.pointerId));
    fr.addEventListener('keydown', e => { const m = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (m) { e.preventDefault(); x += m[0]; y += m[1]; show() } else if (e.key === '+' || e.key === '=') zoom(z * 1.08); else if (e.key === '-') zoom(z / 1.08) });
    const shut = () => bx.remove(), done = () => {
      const c = el('canvas', { width: w, height: h }), g = c.getContext('2d'), q = w / fw, cs = Math.max(w / im.width, h / im.height) * 1.15; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      if ('filter' in g) { g.filter = 'blur(' + Math.round(w / 22) + 'px)'; g.drawImage(im, (w - im.width * cs) / 2, (h - im.height * cs) / 2, im.width * cs, im.height * cs); g.filter = 'none' }
      g.drawImage(im, (fw / 2 + x - im.width * z / 2) * q, (fh / 2 + y - im.height * z / 2) * q, im.width * z * q, im.height * z * q); shut(); fn(keep(c.toDataURL('image/jpeg', .88), src));
    };
    const bx = el('div', { class: 'cr', role: 'dialog', 'aria-label': 'Chỉnh ảnh' }, el('div', { class: 'cb' }, el('b', {}, 'Kéo ảnh cho vừa khung'), fr, el('div', { class: 'zr' }, svg(J.min, 16), sl, svg(I.plus, 16)),
      el('div', { class: 'sw' }, el('button', { class: 'p', onclick: () => { x = y = 0; zoom(full); show() } }, 'Đầy khung'), el('button', { class: 'p', onclick: () => { x = y = 0; zoom(all); show() } }, 'Thấy hết ảnh'), el('button', { class: 'p', onclick: () => pic(fn, w, h, '', drop) }, 'Ảnh khác'), drop && el('button', { class: 'p bad', onclick: () => { shut(); drop() } }, 'Bỏ ảnh')),
      el('div', { class: 'zr' }, el('button', { class: 'p', style: 'flex:1', onclick: shut }, 'Thôi'), el('button', { class: 'go one', style: 'flex:2;justify-content:center', onclick: done }, 'Xong'))));
    bx.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut() } }); root.append(bx); y = Math.max(0, im.height * z - fh) * .3; show(); fr.focus();
  };
  im.onerror = () => toast('Ảnh này mở không được'); im.src = src;
}
const SLOT = k => { if (k === 'cover') return [768, 640]; if (k === 'wall') { const r = document.querySelector('.chunk-editor-main')?.getBoundingClientRect(); return [1600, Math.round(1600 * Math.max(.4, Math.min(2.2, r?.width ? r.height / r.width : .66)))] } return k === 'pwall' ? [1000, 1300] : [320, 320] };
const setPic = k => { const raw = picRaw(k), put1 = d => { chat().ava[k] = d; save(); paint(); dress(); draw(); side() }; pic(put1, ...SLOT(k), raw && srcOf(raw), raw ? () => put1('') : null) };
const setMe = () => { const p1 = d => { D.me = d; save(); paint(); draw(); side() }; pic(p1, 320, 320, D.me && srcOf(D.me), D.me ? () => p1('') : null) };
const setAva = b => setPic(chatKey(b));

/* giờ và ngày lấy theo dòng thời gian trong truyện */
const clock = s => { if (!s) return ''; const [h, m] = s.split(':'); return (h % 12 || 12) + ':' + m + (h < 12 ? ' AM' : ' PM') };
const day = d => new Date(d + 'T12:00:00'), long = d => day(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const when = (b, last) => { if (!b.d) return clock(b.s); const n = last ? Math.round((day(last) - day(b.d)) / 864e5) : 0; return n <= 0 ? clock(b.s) : n === 1 ? 'Yesterday' : day(b.d).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' }) };

/* chặn: tin riêng của người đó gửi trong lúc bị chặn không vào hộp thư, bỏ chặn rồi cũng không hiện lại */
const nTurn = () => document.querySelectorAll('ms-chat-turn').length;
const blocked = b => { const x = chat().blk?.[chatKey(b)]?.at(-1); return !!x && x.to == null };
async function block(b, tell) {
  const c = chat(), k = chatKey(b); ((c.blk ||= {})[k] ||= []).push({ from: nTurn(), to: null, told: !!tell }); save(); ui.cf = false; ui.opt = false; ui.ask = ''; ui.menu = ''; draw(); toast('Đã chặn ' + b.show);
  if (tell) { await send(b.as || b.n, '🚫 Đã chặn', true, 'block'); draw() }
}
async function unblock(b) {
  const x = chat().blk[chatKey(b)].at(-1); x.to = nTurn(); save(); draw(); toast('Đã bỏ chặn ' + b.show);
  if (x.told) { await send(b.as || b.n, '✅ Đã bỏ chặn', true, 'unblock'); draw() }
}

/* khung cửa sổ */
function win(id, label, kids, onclose, cls = '') {
  const w = el('div', { class: 'w ' + cls + (ui.big[id] ? ' big' : '') + (ui.roll[id] ? ' roll' : ''), role: 'dialog', 'aria-label': label, 'data-w': id });
  const tb = (l, d, f) => el('button', { 'aria-label': l, title: l, onclick: f }, svg(d, 14));
  const bar = el('div', { class: 'bar' }, el('b', {}, ui.roll[id] ? label : ''), tb(ui.roll[id] ? 'Mở ra' : 'Thu nhỏ', J.min, () => { ui.roll[id] = !ui.roll[id]; draw() }), tb('Phóng to', J.max, () => { ui.big[id] = !ui.big[id]; ui.roll[id] = false; if (D.pos) delete D.pos[id]; draw() }), tb('Đóng', I.x, onclose));
  const col = el('div', { class: 'col' }, bar, el('div', { class: 'body' }, kids.main)); if (kids.rail) w.append(kids.rail); w.append(col); col.append(grip(w, id));
  w.style.zIndex = ui.top === id ? 2 : 1; if (id === 'chat') w.style.opacity = D.op || 1;
  w.addEventListener('pointerdown', () => { if (ui.top !== id) { ui.top = id; for (const x of app.children) if (x.dataset.w) x.style.zIndex = x.dataset.w === id ? 2 : 1 } });
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || !wide()) return; const r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; bar.setPointerCapture(e.pointerId);
    const mv = v => { place(w, v.clientX - dx, v.clientY - dy); (D.pos ||= {})[id] = [parseInt(w.style.left), parseInt(w.style.top)] };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', () => { bar.removeEventListener('pointermove', mv); save() }, { once: true });
  });
  return w;
}
const place = (w, x, y) => { w.style.right = w.style.bottom = 'auto'; w.style.left = Math.max(8 - w.offsetWidth + 120, Math.min(innerWidth - 120, x)) + 'px'; w.style.top = Math.max(0, Math.min(innerHeight - 40, y)) + 'px' };
/* phần màn hình thật sự nhìn thấy, đã trừ thanh trình duyệt và bàn phím */
const seen = () => { const v = window.visualViewport; return v ? Math.min(innerHeight, v.height * v.scale) : innerHeight };
function fit(w) {
  const id = w.dataset.w; if (ui.roll[id]) { w.style.height = w.style.width = ''; return }
  const moved = wide() && !ui.big[id] && D.pos?.[id], max = seen() - (moved ? 16 : (parseFloat(w.style.top) || 0) + 8);
  w.style.height = Math.max(240, Math.min(ui.big[id] ? max : D.h || 690, max)) + 'px';
  w.style.width = wide() && D.wd && !ui.big[id] ? Math.max(340, Math.min(D.wd, innerWidth - 16)) + 'px' : '';
}
function seat() {
  for (const w of app.children) { const id = w.dataset.w, p = wide() && !ui.big[id] && D.pos?.[id]; if (p) place(w, ...p); else { w.style.right = (wide() ? id === 'chat' ? 470 : 24 : 8) + 'px'; w.style.top = ui.big[id] ? '8px' : (wide() ? 76 : 60) + 'px' } fit(w) }
}
window.visualViewport?.addEventListener('resize', () => { for (const w of app.children) if (w.dataset.w) fit(w) });
/* thanh kéo ở đáy: điện thoại chỉnh cao thấp, máy tính chỉnh cả ngang */
function grip(w, id) {
  const g = el('div', { class: 'gr', role: 'separator', title: 'Kéo để chỉnh kích thước', 'aria-label': 'Kéo để chỉnh kích thước' });
  g.addEventListener('pointerdown', e => {
    e.preventDefault(); g.setPointerCapture(e.pointerId); const r = w.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY;
    if (wide()) place(w, r.left, r.top); ui.big[id] = false; w.classList.remove('big');
    const mv = v => { D.h = Math.round(Math.max(420, Math.min(seen() - r.top - 4, r.height + v.clientY - y0))); w.style.height = D.h + 'px'; if (wide()) { D.wd = Math.round(Math.max(340, Math.min(innerWidth - r.left - 4, r.width + v.clientX - x0))); w.style.width = D.wd + 'px' } };
    const up = () => { g.removeEventListener('pointermove', mv); if (wide()) (D.pos ||= {})[id] = [parseInt(w.style.left), parseInt(w.style.top)]; save(); seat() };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up, { once: true }); g.addEventListener('pointercancel', up, { once: true });
  });
  return g;
}
addEventListener('resize', () => { if (ui.open) draw() });
const menu = (items, style) => el('div', { class: 'mn', style }, items.map(([l, f, on]) => el('button', { 'aria-pressed': on == null ? null : String(!!on), onclick: () => { ui.menu = ''; f(); draw() } }, l)));
const flip = m => () => { ui.menu = ui.menu === m || ui.was === m ? '' : m; ui.was = ''; draw() };
/* bấm ra ngoài thì menu tự đóng, bấm lại đúng nút thì cũng đóng */
root.addEventListener('pointerdown', e => { ui.was = ''; if (!ui.menu || ui.menu === 'new' || e.target.closest?.('.mn')) return; ui.was = ui.menu; ui.menu = ''; root.querySelectorAll('.mn').forEach(x => x.remove()) }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.open && (ui.menu || ui.ask) && e.target !== host) { ui.menu = ui.ask = ''; draw() } });
const openChat = k => { ui.who = k; ui.opt = false; ui.find = null; ui.ask = ''; ui.pin = false; ui.top = 'chat'; ui.roll.chat = false; draw() };
const meet = n => { n = n.trim().slice(0, 40); if (!n) return; if (!inbox().some(x => !x.g && (same(x.n, n) || x.main && isMain(n)))) { chat().extra.push(n); save() } const b = inbox().find(x => !x.g && (same(x.n, n) || x.main && isMain(n))); ui.tab = 'chats'; if (b) openChat(b.k) };

function draw() {
  badge(); if (!ui.open) { app.replaceChildren(); return }
  const a = root.activeElement, f = a?.dataset?.f, sel = f && a.type !== 'range' ? [a.selectionStart, a.selectionEnd] : null, ls = app.querySelector('[data-w=list] .sc')?.scrollTop || 0;
  const L = inbox(), b = L.find(x => x.k === ui.who); if (!b) ui.who = '';
  const o = app.querySelector('[data-w=chat] .sc'), low = !o || o.dataset.k !== ui.who || o.scrollHeight - o.scrollTop - o.clientHeight < 80, top = o?.scrollTop;
  if (b && watching(b.k)) { const n = b.m.filter(x => !x.me).length; if (chat().read[b.k] !== n) { chat().read[b.k] = n; b.un = 0; save(); queueMicrotask(badge) } }
  const W = []; if (!b || wide()) W.push(listWin(L)); if (b) W.push(chatWin(b, L));
  app.replaceChildren(...W); seat();
  const l2 = app.querySelector('[data-w=list] .sc'), c2 = app.querySelector('[data-w=chat] .sc'); if (l2) l2.scrollTop = ls; if (c2) c2.scrollTop = low ? c2.scrollHeight : top;
  if (f) { const x = root.querySelector('[data-f="' + f + '"]'); if (x) { x.focus(); if (sel) x.setSelectionRange(...sel) } }
}
const badge = () => { const n = inbox().reduce((a, b) => a + b.un, 0), x = document.querySelector('.rdm-btn'); if (x) n ? x.dataset.n = n > 99 ? '99+' : n : delete x.dataset.n };

/* ---------- cửa sổ Chats ---------- */
const dots = () => Object.entries(PAL).map(([k, p]) => el('button', { class: 'dot' + (D.pal === k ? ' on' : ''), 'aria-label': p.n, title: p.n, style: 'min-width:0;padding:0;width:38px;background:linear-gradient(135deg,' + p.mine + ' 50%,' + p.bg + ' 50%)', onclick: () => { D.pal = k; save(); paint(); dress(); say(); draw() } }));
function listWin(L) {
  const c = chat(), un = L.reduce((a, b) => a + b.un, 0), tab = ui.tab, go = t => () => { ui.tab = t; ui.menu = ''; draw() };
  const rb = (l, d, f, on, n) => el('button', { 'aria-label': l, title: l, 'aria-pressed': String(!!on), onclick: f }, (() => { const s = svg(d, 25); if (d === J.user || d === J.chat) s.setAttribute('class', 'f'); if (d === J.dots) s.setAttribute('class', 'd'); return s })(), n > 0 && el('i', { class: 'n' }, n));
  const rail = el('div', { class: 'rail' }, rb('Bạn bè', J.user, go('friends'), tab === 'friends'), rb('Tin nhắn', J.chat, go('chats'), tab === 'chats', un), rb('Thêm', J.dots, go('more'), tab === 'more'), el('hr'), rb('Đổi màu nhanh', J.face, () => { flip('pal')() }, ui.menu === 'pal'), rb(D.mute ? 'Bật thông báo' : 'Tắt thông báo', D.mute ? J.mute : J.bell, () => { D.mute = !D.mute; save(); draw(); toast(D.mute ? 'Đã tắt thông báo tin mới' : 'Đã bật thông báo tin mới') }, false), rb('Giao diện', J.gear, go('set'), tab === 'set'));
  const close = () => { ui.open = false; draw() }, main = [];
  if (tab === 'set') main.push(el('div', { class: 'hd' }, el('h2', {}, 'Giao diện')), el('div', { class: 'sc' }, settings()));
  else if (tab === 'more') main.push(el('div', { class: 'hd' }, el('h2', {}, 'Thêm')), el('div', { class: 'sc' }, el('div', { class: 'set' }, el('button', { class: 'p', onclick: sweep }, 'Đọc lại tin cũ'), el('button', { class: 'p', onclick: () => { for (const b of L) c.read[b.k] = b.m.filter(x => !x.me).length; save(); draw() } }, 'Đánh dấu đã đọc hết'), el('div', {}, el('button', { class: 'p', onclick: () => ring() }, '📩 Để NPC nhắn trước'), el('p', { style: 'font-size:12.5px;margin-top:6px' }, 'Gửi 1 lượt cho AI chọn ai nhắn mày lúc này.'.replace('mày', 'bạn'))), el('label', { class: 'ln' }, el('span', {}, 'NPC tự nhắn khi bạn im 5 phút (tốn lượt, tối đa 3 lần)'), (() => { const i = el('input', { type: 'checkbox' }); i.checked = !!D.auto; i.onchange = () => { D.auto = i.checked; save() }; return i })()), el('button', { class: 'p', onclick: backup }, '⬇️ Sao lưu theme ra file'), el('button', { class: 'p', onclick: restore }, '⬆️ Nhập file sao lưu'), el('button', { class: 'p', onclick: () => { delete D.pos; delete D.h; delete D.wd; D.op = 1; save(); draw() } }, 'Đưa cửa sổ về chỗ cũ'))));
  else if (tab === 'friends') {
    const seen = new Set(), F = []; for (const b of L) if (!b.g) { F.push(b); seen.add(b.k) }
    for (const b of L) if (b.g) for (const m of b.m) if (m.by && !isMain(m.by) && !seen.has(norm(m.by)) && !F.some(x => same(x.n, m.by))) { seen.add(norm(m.by)); F.push({ k: norm(m.by), n: m.by, show: m.by }) }
    main.push(el('div', { class: 'hd' }, el('h2', {}, 'Friends'), ib('Nhắn người mới', J.add, () => { ui.tab = 'chats'; ui.menu = 'new'; draw() })), el('div', { class: 'sc' }, el('div', { class: 'rows' }, el('button', { class: 'row', title: 'Bấm để đổi ảnh của mình', onclick: setMe }, ava({ mine: true, show: c.un?.[0] || 'Bạn' }), el('div', {}, el('b', {}, c.un?.[0] || 'Bạn'))), el('div', { class: 'lb' }, 'Friends ' + F.filter(x => !blocked(x)).length), F.filter(x => !blocked(x)).map(x => el('button', { class: 'row', onclick: () => meet(x.n) }, ava(x), el('div', {}, el('b', {}, x.show), c.rel?.[x.k] && el('span', {}, c.rel[x.k])))), F.some(blocked) && el('div', { class: 'lb' }, 'Đã chặn ' + F.filter(blocked).length), F.filter(blocked).map(x => el('div', { class: 'row no' }, ava(x), el('div', {}, el('b', {}, x.show)), el('button', { class: 'p', onclick: () => unblock(x) }, 'Bỏ chặn'))))));
  } else {
    const last = L.map(b => b.d).filter(Boolean).sort().at(-1), q = norm(ui.q || ''); let R = L.filter(b => (!ui.un || b.un) && (!ui.kind || (ui.kind === 'g') === !!b.g) && (!q || norm(b.show).includes(q) || b.m.some(m => norm(m.t).includes(q))));
    if (D.sort === 'un') R = [...R].sort((x, y) => (y.un > 0) - (x.un > 0)); if (D.sort === 'az') R = [...R].sort((x, y) => x.show.localeCompare(y.show, 'vi'));
    main.push(el('div', { class: 'hd' }, el('h2', {}, el('button', { onclick: flip('kind') }, ui.kind === 'g' ? 'Nhóm' : ui.kind ? 'Chat riêng' : 'Chats', svg(J.down, 13))), ib('Tìm', J.find, () => { ui.q = ui.q == null ? '' : null; draw(); root.querySelector('[data-f=q]')?.focus() }, ui.q != null), ib('Chỉ xem nhóm', J.two, () => { ui.kind = ui.kind === 'g' ? '' : 'g'; draw() }, ui.kind === 'g'), ib('Nhắn người mới', J.add, () => { flip('new')(); root.querySelector('[data-f=new]')?.focus() }, ui.menu === 'new')));
    if (ui.menu === 'kind') main.push(menu([['Tất cả', () => ui.kind = '', !ui.kind], ['Chat riêng', () => ui.kind = 'd', ui.kind === 'd'], ['Nhóm', () => ui.kind = 'g', ui.kind === 'g']], 'left:20px;top:42px'));
    if (ui.q != null) { const i = el('input', { 'data-f': 'q', value: ui.q, placeholder: 'Tìm tên hoặc tin nhắn', 'aria-label': 'Tìm tên hoặc tin nhắn' }); i.oninput = () => { ui.q = i.value; draw() }; main.push(el('div', { class: 'fi' }, i)) }
    if (ui.menu === 'new') { const ok = () => { const v = i.value; if (!v.trim()) return; ui.menu = ''; ui.nw = ''; meet(v) }, i = el('input', { 'data-f': 'new', value: ui.nw || '', maxlength: 40, placeholder: 'Tên người trong truyện', 'aria-label': 'Tên người trong truyện', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) ok() } }); i.oninput = () => ui.nw = i.value; main.push(el('div', { class: 'fi' }, i, el('button', { class: 'go one', onclick: ok }, 'Nhắn'))) }
    main.push(el('div', { class: 'ps' }, el('button', { class: 'p', 'aria-pressed': String(!ui.un), onclick: () => { ui.un = false; draw() } }, 'All'), el('button', { class: 'p', 'aria-pressed': String(!!ui.un), onclick: () => { ui.un = true; draw() } }, 'Unread', un > 0 && el('i', { class: 'n' }, un)), el('button', { class: 'p', 'aria-label': 'Sắp xếp', title: 'Sắp xếp', onclick: flip('sort') }, svg(J.sort, 19))));
    if (ui.menu === 'sort') main.push(menu([['Mới nhất trước', () => { D.sort = ''; save() }, !D.sort], ['Chưa đọc trước', () => { D.sort = 'un'; save() }, D.sort === 'un'], ['Theo tên', () => { D.sort = 'az'; save() }, D.sort === 'az']], 'right:20px;top:' + (ui.q != null ? 146 : 98) + 'px'));
    main.push(el('div', { class: 'sc' }, el('div', { class: 'rows' }, R.map(x => { const m = x.m.findLast(z => !z.sys); return el('button', { class: 'row' + (x.k === ui.who ? ' on' : '') + (blocked(x) ? ' no' : ''), onclick: () => openChat(x.k) }, ava(x), el('div', {}, el('b', {}, (blocked(x) ? '🚫 ' : x.cb ? '🔒 ' : '') + x.show), el('span', {}, x.cb ? 'Bạn đã bị chặn' : m ? (m.by ? m.by + ': ' : '') + m.t : 'Chưa có tin nhắn')), el('div', { class: 'r' }, el('time', {}, m ? when(x, last) : ''), x.un > 0 && el('i', { class: 'n' }, x.un))) }), !R.length && el('div', { class: 'hint' }, ui.un ? 'Đọc hết rồi, không còn tin nào.' : 'Không tìm thấy ai.'), pid() === 'new_chat' ? el('div', { class: 'hint' }, 'Đoạn này chưa lưu nên chưa nhận tin được. Bấm Run lượt đầu, ggAI lưu xong là điện thoại chạy.') : L.length < 2 && el('div', { class: 'hint' }, 'Ai trong truyện nhắn KakaoTalk tới là tự hiện ở đây. Đoạn chat cũ thì vào nút ba chấm, bấm Đọc lại tin cũ.'))));
  }
  if (ui.menu === 'pal') main.push(el('div', { class: 'mn', style: 'left:10px;bottom:70px;display:flex;gap:9px;padding:12px' }, dots()));
  return win('list', 'Chats', { rail, main }, close);
}

/* ---------- cửa sổ trò chuyện ---------- */
const EMO = '😀 😂 🤣 😊 😍 🥰 😘 😜 🤔 🙄 😒 😏 😳 🥺 😢 😭 😤 😡 🤬 😱 💀 🤡 👀 🙏 👍 👎 👌 ✌️ 🫶 ❤️ 💔 🩸'.split(' ');
const ATT = [['📷 Ảnh', 'Ảnh'], ['🎤 Tin thoại', 'Tin thoại'], ['📍 Vị trí', 'Vị trí'], ['💸 Chuyển tiền', 'Chuyển tiền']];
function chatWin(b, L) {
  const c = chat(), close = () => { ui.who = ''; ui.more = null; ui.opt = ui.cf = false; draw() }, busyNow = busy(), no = blocked(b), cut = !no && !!b.cb;
  if (ui.opt) return win('chat', b.show, { main: [el('div', { class: 'hd' }, ib('Quay lại', I.back, () => { ui.opt = false; draw() }), el('h2', {}, el('span', {}, b.show))), el('div', { class: 'sc', style: 'background:' + P().side }, options(b, L))] }, close);
  const ta = el('textarea', { 'data-f': 'msg', 'aria-label': 'Nhập tin nhắn', placeholder: 'Enter a message', value: ui.draft[b.k] || '', oninput: () => { ui.draft[b.k] = ta.value; gb.className = 'go' + (ta.value.trim() && !busy() ? '' : ' off') }, onkeydown: e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && (D.ent !== 'ctrl' || e.ctrlKey || e.metaKey)) { e.preventDefault(); go() } } });
  const go = async (run = true) => { const v = ta.value.trim(); if (!v) return; ui.draft[b.k] = ''; ta.value = ''; if (!await send(b.as || b.n, v, run)) { if (!box()?.value.includes(v)) ui.draft[b.k] = v } draw() };
  const ins = (s, back = 0) => { const at = ta.selectionStart ?? ta.value.length, v = ta.value.slice(0, at) + s + ta.value.slice(ta.selectionEnd ?? at); ui.draft[b.k] = v; draw(); const t = root.querySelector('[data-f=msg]'), k = at + s.length - back; t.focus(); t.setSelectionRange(k, k) };
  const gb = el('div', { class: 'go' + ((ui.draft[b.k] || '').trim() && !busyNow ? '' : ' off') }, el('button', { onclick: () => go() }, 'Send'), el('button', { 'aria-label': 'Cách gửi', title: 'Cách gửi', onclick: flip('send') }, svg(J.down, 14)));
  const op = el('input', { type: 'range', min: .3, max: 1, step: .05, value: D.op || 1, 'data-f': 'op', 'aria-label': 'Độ trong suốt cửa sổ', title: 'Độ trong suốt cửa sổ' }); op.oninput = () => { D.op = +op.value; op.closest('.w').style.opacity = D.op }; op.onchange = save;
  const q = ui.find ? norm(ui.find) : '', ms = el('div', { class: 'ms' }), M = b.m, lastIn = M.findLastIndex(m => !m.me), ppl = b.g ? new Set(M.map(m => m.by).filter(Boolean)).size + 1 : 2;
  const text = t => { const k = (ui.find || '').trim(), i = k ? t.toLowerCase().indexOf(k.toLowerCase()) : -1; return i < 0 ? t : [t.slice(0, i), el('mark', {}, t.slice(i, i + k.length)), t.slice(i + k.length)] };
  const bub = (t, m) => { const p = t.match(/^\[\s*(ảnh|hình|photo|image|selca|selfie)[^:\]]*:\s*([\s\S]+)\]$/i); const tap = () => { const s = getSelection?.(); if (s && !s.isCollapsed) return; ui.act = ui.act === m.q + '|' + t ? '' : m.q + '|' + t; draw() }, at = p && img(c.ph?.[m.q + '|' + t]); return p ? el('div', { class: 'b im', style: at ? 'background-image:' + url(at) : null, onclick: tap }, !at && el('span', { style: 'font-size:30px' }, '🖼️'), el('span', {}, p[2])) : el('div', { class: 'b', onclick: tap }, text(t)) };
  /* số chưa đọc cạnh tin của mình: chat riêng là 1, nhóm thì trừ dần theo người đã lên tiếng */
  const left = (m, i) => m.rd ? 0 : b.g ? Math.max(0, ppl - 1 - new Set(M.slice(i + 1).filter(x => !x.me).map(x => x.by)).size) : i > lastIn ? 1 : 0;
  let g = null, by = null, d = '';
  /* chat dài mà vẽ hết một lượt là máy đơ: hiện 100 tin cuối, bấm mới xem thêm; đang tìm thì chỉ lấy tin khớp */
  const max = ui.more?.k === b.k ? ui.more.n : 100, from = q ? 0 : Math.max(0, M.length - max), hit = q ? M.filter(m => norm(m.t).includes(q)).slice(-max) : null;
  if (from) ms.append(el('button', { class: 'p', style: 'align-self:center;margin:6px auto;display:block', onclick: () => { ui.more = { k: b.k, n: max + 100 }; draw() } }, 'Xem tin cũ hơn (' + from + ')'));
  M.forEach((m, i) => {
    if (i < from || hit && !hit.includes(m)) return;
    if (m.d && m.d !== d) { d = m.d; g = null; by = null; ms.append(el('div', { class: 'dt' }, svg(J.cal, 16), long(d))) }
    if (m.sys) { g = null; by = null; ms.append(el('div', { class: 'sys' }, m.t)); return }
    if (m.me && /^(🚫 Đã chặn|✅ Đã bỏ chặn)$/u.test(m.t)) { g = null; by = null; ms.append(el('div', { class: 'dt' }, m.t + ' ' + b.show)); return }
    const nx = M[i + 1], end = !nx || !!nx.me !== !!m.me || nx.by !== m.by || nx.s !== m.s || nx.d !== m.d, first = !i || !!M[i - 1].me !== !!m.me || M[i - 1].by !== m.by;
    const tm = el('time', {}, m.me && left(m, i) > 0 && el('b', { title: 'Chưa đọc', 'aria-label': left(m, i) + ' người chưa đọc' }, left(m, i)), end && clock(m.s));
    const line = el('div', { class: 'l' + (m.me ? ' me' : '') + (first ? ' t' : '') }, bub(m.t, m), tm);
    const acts = ui.act === m.q + '|' + m.t && el('div', { class: 'act' + (m.me ? ' me' : ''), style: m.me ? null : 'margin-left:0' }, [['Chép', () => navigator.clipboard?.writeText(m.t).then(() => toast('Chép rồi nè'), () => toast('Máy không cho chép'))], !no && !cut && ['Trả lời', () => { const q = m.t.replace(/\s+/g, ' ').slice(0, 40); ui.draft[b.k] = '[Trả lời "' + q + (m.t.length > 40 ? '…' : '') + '"] ' + (ui.draft[b.k] || ''); ui.act = ''; draw(); const x = root.querySelector('[data-f=msg]'); x?.focus(); x?.setSelectionRange(x.value.length, x.value.length) }], ['Xem trong truyện', () => jump(m.q)], /^\[\s*(ảnh|hình|photo|image|selca|selfie)/i.test(m.t) && ['Gắn ảnh thiệt', () => pic(d => { (c.ph ||= {})[m.q + '|' + m.t] = d; ui.act = ''; save(); draw() }, 640, 640, c.ph?.[m.q + '|' + m.t] && srcOf(c.ph[m.q + '|' + m.t]))], ['Ẩn tin', () => { (c.hid ||= []).push(m.q + '|' + m.t); if (!m.me) c.read[b.k] = Math.max(0, (c.read[b.k] || 0) - 1); ui.act = ''; save(); draw() }]].filter(Boolean).map(([l, f]) => el('button', { onclick: f }, l)));
    if (m.me) { g = null; ms.append(line); if (acts) ms.append(acts); return }
    if (!g || by !== m.by) { g = el('div', { class: 'c' }, el('small', { class: 'nm' }, m.by || b.show)); by = m.by; ms.append(el('div', { class: 'g' }, ava(m.by ? isMain(m.by) ? { main: true, show: m.by } : { k: norm(m.by), show: m.by } : b, true), g)) }
    g.append(line); if (acts) g.append(acts);
  });
  if (busyNow) ms.append(el('div', { class: 'hint', style: 'padding:6px;text-align:left' }, '••• đang nhập'));
  if (!M.length) ms.append(el('div', { class: 'hint' }, 'Nhắn thử một câu đi.'));
  const sc = el('div', { class: 'sc' }, ms); sc.dataset.k = b.k;
  const call = k => () => { ui.ask = ui.ask === k ? '' : k; draw() };
  const main = [el('div', { class: 'hd' }, !wide() && ib('Hộp thư', I.back, close), el('button', { 'aria-label': 'Đổi ảnh', title: 'Bấm để đổi ảnh', onclick: () => setAva(b) }, ava(b)), el('h2', {}, el('span', {}, b.show), el('small', {}, svg(J.user, 13), ppl)),
      ib('Tìm trong đoạn này', J.find, () => { ui.find = ui.find == null ? '' : null; draw(); root.querySelector('[data-f=find]')?.focus() }, ui.find != null), !no && !cut && ib('Gọi thoại', J.call, call('Gọi thoại')), !no && !cut && ib('Gọi video', J.video, call('Gọi video')), ib('Tùy chọn', J.bars, () => { ui.opt = true; ui.cf = false; ui.menu = ''; draw() }))];
  if (ui.find != null) { const i = el('input', { 'data-f': 'find', value: ui.find, placeholder: 'Tìm tin nhắn', 'aria-label': 'Tìm tin nhắn', style: 'background:' + P().card }); i.oninput = () => { ui.find = i.value; draw(); root.querySelector('mark')?.scrollIntoView({ block: 'center' }) }; const n = q ? M.filter(m => norm(m.t).includes(q)).length : 0; main.push(el('div', { class: 'fi', style: 'margin:0 16px 8px;align-items:center' }, i, q && el('span', { style: 'font-size:12.5px' }, n + ' tin'))) }
  /* lịch hoặc thông báo mới nhất của nhóm được ghim trên đầu */
  const pin = b.g && M.findLast(m => /^\s*\[\s*(?:lịch|đổi lịch|thông báo)/i.test(m.t));
  if (pin) main.push(el('button', { class: 'pin', 'aria-expanded': String(!!ui.pin), title: ui.pin ? 'Thu gọn' : 'Xem đủ', onclick: () => { ui.pin = !ui.pin; draw() } }, '📢', el('span', {}, ui.pin ? pin.t : pin.t.replace(/\n/g, ' · ')), svg(J.down, 14)));
  if (cut) ui.ask = ui.menu = '';
  if (ui.ask) main.push(el('div', { class: 'ask' }, el('span', {}, ui.ask + ' cho ' + b.show + '?'), el('button', { class: 'go one', onclick: async () => { const k = ui.ask; ui.ask = ''; draw(); await dial(b, k === 'Gọi video'); draw() } }, 'Gọi'), el('button', { class: 'p', onclick: () => { ui.ask = ''; draw() } }, 'Thôi')));
  if (no) main.push(sc, el('div', { class: 'blk' }, el('span', {}, 'Đã chặn ' + b.show + '. Tin nhắn riêng của người này sẽ không tới.'), el('button', { class: 'go one', disabled: busyNow, onclick: () => unblock(b) }, 'Bỏ chặn')));
  else if (cut) main.push(sc, el('div', { class: 'blk', role: 'status' }, el('span', {}, '🔒 Bạn đã bị ' + b.show + ' chặn. Không nhắn hay gọi được.')));
  else main.push(sc, el('div', { class: 'cp' }, ta, el('div', { class: 'tl' }, ib('Gửi ảnh, vị trí, tiền', I.plus, flip('att')), ib('Biểu cảm', J.face, flip('emo')), ib('Gửi tệp', J.file, () => ins('[Tệp: ]', 1)), el('u'), op, gb)));
  if (ui.menu === 'att') main.push(el('div', { class: 'mn', style: 'left:12px;bottom:54px' }, ATT.map(([l, k]) => el('button', { onclick: () => { ui.menu = ''; ins('[' + k + ': ]', 1) } }, l))));
  if (ui.menu === 'emo') main.push(el('div', { class: 'mn em', style: 'left:12px;bottom:54px' }, EMO.map(x => el('button', { 'aria-label': x, onclick: () => { ui.menu = ''; ins(x) } }, x))));
  if (ui.menu === 'send') main.push(menu([['Gửi luôn', () => go()], ['Chỉ điền vào ô chat ggAI', () => go(false)], ['Enter để gửi', () => { D.ent = ''; save() }, D.ent !== 'ctrl'], ['Ctrl + Enter để gửi', () => { D.ent = 'ctrl'; save() }, D.ent === 'ctrl']], 'right:12px;bottom:54px'));
  return win('chat', b.show, { main }, close, 'ct');
}
function options(b, L) {
  const c = chat(), nk = el('input', { 'data-f': 'nk', value: ui.nk ?? c.nick[b.k] ?? '', maxlength: 30, placeholder: b.n, 'aria-label': 'Biệt danh', class: 'in' }); nk.oninput = () => ui.nk = nk.value;
  const rl = el('input', { 'data-f': 'rel', class: 'in', maxlength: 120, value: c.rel?.[b.k] || '', placeholder: 'Ví dụ: bạn thân hồi cấp 3, hay ghen', 'aria-label': 'Quan hệ, ghi chú' }); rl.oninput = () => { (c.rel ||= {})[b.k] = rl.value; save() };
  const others = L.filter(x => x !== b && !x.g);
  /* gộp x vào b: tin của hai tên nằm chung một khung */
  const merge = x => {
    const from = x.main ? b : x, to = x.main ? x : b, k = norm(from.n), ks = [k, norm(from.as)].filter(Boolean);
    c.split = (c.split || []).filter(z => !ks.includes(z));
    if (to.main) c.also = [...new Set([...(c.also || []), ...ks])]; else { c.same ||= {}; for (const z of ks) c.same[z] = to.n }
    if (c.ava[from.k] && !c.ava[chatKey(to)]) c.ava[chatKey(to)] = c.ava[from.k];
    save(); const y = inbox().find(z => to.main ? z.main : z.k === to.k); c.read[y.k] = y.m.filter(m => !m.me).length; save(); paint(); openChat(y.k); toast('Đã gộp ' + from.n + ' với ' + to.n);
  };
  const alt = b.as && norm(b.as) !== norm(b.n);
  return el('div', { class: 'set', style: 'padding-top:16px' },
    el('div', { class: 'ln' }, ava(b), el('span', {}, b.show), el('button', { class: 'p', onclick: () => setAva(b) }, 'Đổi ảnh'), pica(chatKey(b)) && el('button', { class: 'p', onclick: () => { c.ava[chatKey(b)] = ''; save(); paint(); draw(); side() } }, 'Bỏ')),
    el('div', {}, el('h3', {}, 'Biệt danh'), el('div', { style: 'display:flex;gap:8px' }, nk, el('button', { class: 'go one', onclick: () => { const v = nk.value.trim(), was = c.nick[b.k] || ''; if (v !== was) { const lastE = (c.evs || []).at(-1); if (lastE?.nk && lastE.at === nTurn() && lastE.n === b.n) { c.evs.pop(); if ((c.nkt?.[b.k] || '') === v) c.evs.skip = 1 } const A = akaOf(c), z = norm(v); if (z && z !== b.k && !L.some(x => x !== b && norm(x.n) === z)) A[z] = A[z] != null && norm(A[z]) !== b.k ? '' : b.n; v ? c.nick[b.k] = v : delete c.nick[b.k]; if (!c.evs?.skip) (c.evs ||= []).push({ n: b.n, nk: 1, main: b.main, at: nTurn(), t: v ? 'Bạn đã đổi biệt danh thành "' + v + '"' : 'Bạn đã xóa biệt danh, về lại "' + b.n + '"' }); if (c.evs) delete c.evs.skip } ui.nk = null; ui.opt = false; save(); draw() } }, 'Lưu')), el('p', { style: 'font-size:12.5px;margin-top:6px' }, b.show + ' sẽ biết bạn lưu tên gì ở tin nhắn tới. Để trống là về tên cũ.')),
    !b.g && !b.main && el('div', {}, el('h3', {}, 'Quan hệ, ghi chú'), rl),
    !b.g && others.length > 0 && el('div', {}, el('h3', {}, b.show + ' với ai là một người?'), el('div', { class: 'sw' }, others.map(x => el('button', { class: 'p', onclick: () => merge(x) }, 'Gộp với ' + x.show)))),
    alt && el('div', {}, el('h3', {}, 'Đang gộp: ' + b.n + ', ' + b.as), el('button', { class: 'p', onclick: () => { const z = norm(b.as); c.also = (c.also || []).filter(q => q !== z); if (c.same) delete c.same[z]; if (b.main) c.split = [...new Set([...(c.split || []), z])]; save(); ui.who = ''; ui.opt = false; draw() } }, 'Tách ' + b.as + ' ra riêng')),
    !b.g && el('div', {}, el('h3', {}, 'Chặn'), blocked(b) ? el('button', { class: 'p', onclick: () => { ui.opt = false; unblock(b) } }, 'Bỏ chặn ' + b.show) : !ui.cf ? el('button', { class: 'p bad', onclick: () => { ui.cf = true; draw() } }, '🚫 Chặn ' + b.show)
      : el('div', { style: 'display:flex;flex-direction:column;gap:9px;align-items:flex-start' }, el('p', { style: 'font-size:13.5px' }, 'Báo vào truyện thì char biết để diễn (tốn 1 lượt). Chỉ chặn trong máy thì truyện vẫn chạy như cũ.'), el('button', { class: 'p bad', disabled: busy(), onclick: () => block(b, true) }, 'Chặn và báo vào truyện'), el('button', { class: 'p bad', onclick: () => block(b, false) }, 'Chỉ chặn trong máy'), el('button', { class: 'p', onclick: () => { ui.cf = false; draw() } }, 'Thôi'))));
}
/* mọi chỗ gắn được ảnh */
function slots() {
  const L = inbox(), o = [['cover', 'Ảnh lớn bên trái'], ['main', 'Avatar ' + mainName()], ['me', 'Avatar của bạn'], ['wall', 'Hình nền truyện'], ['pwall', 'Hình nền tin nhắn']], has = new Set(['main']);
  const add = (k, l) => { if (!has.has(k)) { has.add(k); o.push([k, l]) } };
  for (const b of L) add(chatKey(b), b.show); for (const b of L) if (b.g) for (const m of b.m) if (m.by && !isMain(m.by) && !L.some(x => !x.g && same(x.n, m.by))) add(norm(m.by), m.by);
  return o;
}
/* ---------- sao lưu ---------- */
function backup() { const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'redrum-ggai', D, IMG })], { type: 'application/json' })), download: 'redrum-sao-luu.json' }); document.body.append(a); a.click(); a.remove(); toast('Đã lưu ra file redrum-sao-luu.json') }
function restore() { pick('.json,application/json', async f => { try { const j = JSON.parse(await f.text()); if (j.app !== 'redrum-ggai' || typeof j.D?.chats !== 'object') throw 0; for (const k in j.IMG || {}) if (/^idb:[\w]+$/.test(k) && /^data:image\/(jpeg|png|webp);/.test(j.IMG[k])) { IMG[k] = j.IMG[k]; if (db) store('readwrite').put(j.IMG[k], k) } D = Object.assign(D, j.D, { chats: { ...D.chats, ...j.D.chats } }); save(); paint(); dress(); draw(); side(); toast('Nhập xong rồi nè') } catch (e) { toast('File này không phải file sao lưu redrum') } }) }
async function post(s) {
  if (!box()) return toast('Mở một đoạn chat trước nha'), false; if (busy()) return toast('Char đang nói, đợi xíu'), false; const old = box().value; put(s);
  for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 80)); const b = runBtn(); if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') { b.click(); setTimeout(() => old && box() && !box().value && put(old), 600); return true } }
  toast('Tin đã nằm trong ô chat, bấm Run giúp nha'); return false;
}
/* ---------- cuộc gọi: đổ chuông, đã nghe, gọi tới, cúp máy ---------- */
const mmss = c => { const s = Math.max(0, Math.floor((Date.now() - c.t0) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, 0) };
const logCall = (k, t) => (chat().evs ||= []).push({ n: k.n, main: k.main, at: nTurn(), t });
async function dial(b, v) {
  const c = chat(); if (c.call) return toast('Đang có cuộc gọi rồi'); const k = { n: b.as || b.n, show: b.show, key: chatKey(b), main: b.main, v, at: nTurn(), st: 'ring', t0: Date.now() };
  c.call = k; if (await send(k.n, v ? '🎥 Gọi video' : '📞 Gọi thoại', true, true)) { hot = Date.now(); save() } else delete c.call; callUI();
}
async function hang() {
  const c = chat(), k = c.call; if (!k) return;
  if (k.st === 'in') { delete c.call; save(); callUI(); return void await post('📱 [Từ chối cuộc gọi → ' + k.n + ']\n(chuyện điện thoại: {{user}} bấm từ chối cuộc gọi của ' + k.n + '. ' + k.n + ' phản ứng đúng tính cách: gọi lại, nhắn tin hay thôi. Kể tiếp cảnh đang diễn.)') }
  if (busy()) { k.end = !k.end; save(); return callUI() }
  const d = k.st === 'on' ? mmss(k) : ''; delete c.call; if (d) logCall(k, (k.v ? '🎥 Gọi video ' : '📞 Gọi thoại ') + d); else logCall(k, '📞 Đã hủy cuộc gọi'); save(); callUI(); draw();
  await post('📱 [Cúp máy → ' + k.n + ']\n(chuyện điện thoại: {{user}} vừa bấm cúp máy' + (d ? ' sau ' + d + ' (phút:giây)' : ' khi chưa ai nghe') + '. Cuộc gọi hết ngay, ' + k.n + ' chỉ còn nghe tiếng tút và không nói thêm với {{user}} qua máy được. ' + k.n + ' phản ứng đúng tính cách: gọi lại, nhắn tin hay im. Kể tiếp cảnh đang diễn.)');
}
async function pickUp() { const c = chat(), k = c.call; if (!k) return; if (await post('📱 [Nghe máy → ' + k.n + ']\n(chuyện điện thoại: {{user}} bấm nghe cuộc gọi của ' + k.n + '. Kể cuộc gọi trong truyện, để lời ' + k.n + ' trong ngoặc kép, rồi dừng chờ {{user}} nói. ' + k.n + ' cúp trước thì ra khung KakaoTalk của ' + k.n + ' chỉ ghi: Đã cúp máy.)')) { k.st = 'on'; k.t0 = Date.now(); k.at = nTurn(); hot = Date.now(); save(); callUI() } }
let sayCall = '';
async function speak() { const k = chat().call, v = sayCall.trim(); if (!k || !v) return; if (await post('📱 [Nói qua điện thoại → ' + k.n + ']\n"' + v.replace(/^["“]|["”]$/g, '') + '"\n(chuyện điện thoại: cuộc gọi vẫn đang mở, đây là lời {{user}} nói với ' + k.n + ' qua máy. ' + k.n + ' chỉ nghe được tiếng' + (k.v ? ' và thấy hình qua camera' : ', không thấy mặt') + '. ' + k.n + ' cúp trước thì ra khung KakaoTalk của ' + k.n + ' chỉ ghi: Đã cúp máy.)')) { sayCall = ''; hot = Date.now(); callUI() } }
/* đọc lượt mới nhất xem đã nghe, không nghe, cúp hay có người gọi tới */
function callWatch(now) {
  const c = chat(), T = [...document.querySelectorAll('ms-chat-turn')]; let i = T.length - 1; if (now || i < 0) return; const t = T[i]; if (!t.classList.contains('agent-turn') || t.classList.contains('thought-activity-host') || ![...t.querySelectorAll('ms-text-chunk')].some(x => x.offsetHeight && x.innerText.trim())) return;
  if (c.cw === t.id && c.cwn === t.textContent.length) return; const fresh = Date.now() - hot < 15000; c.cw = t.id; c.cwn = t.textContent.length;
  const F = frames(t).map(owner()).filter(Boolean), mk = F.flatMap(f => f.l.map(l => [canon(c, f.n), l[1].replace(/\s*[(\[]\d{1,2}:\d\d[)\]]\s*$/, '').match(MARK)?.[1]?.toLowerCase()])).filter(x => x[1]), k = c.call;
  if (k && i > k.at) {
    const who = x => same(x, k.n) || k.main && isMain(x), M = mk.filter(x => who(x[0])).map(x => x[1]), gone = M.includes('đã cúp máy');
    if (k.st === 'ring') {
      const no = M.some(x => /không|từ chối/.test(x)) || !M.length && /không (?:thèm )?(?:bắt|nghe) máy|thuê bao|từ chối cuộc gọi|để máy đổ chuông/i.test(t.textContent);
      if (no) { delete c.call; toast('📞 ' + k.show + ' không bắt máy') } else { k.st = 'on'; k.t0 = Date.now(); k.at = i }
    }
    if (gone && c.call) { delete c.call; logCall(k, (k.v ? '🎥 Gọi video ' : '📞 Gọi thoại ') + mmss(k)); toast('📞 ' + k.show + ' cúp máy rồi') }
    save(); callUI(); draw(); if (c.call?.end) { delete c.call.end; hang() }
  } else if (!k && fresh) {
    const x = mk.filter(x => /đang gọi|cuộc gọi đến/.test(x[1])).at(-1); if (!x) return; const b = inbox().find(b => !b.g && (same(b.n, x[0]) || b.main && isMain(x[0]))); if (b && blocked(b)) return;
    c.call = { n: x[0], show: b?.show || x[0], key: b ? chatKey(b) : norm(x[0]), main: b?.main, v: /video/.test(x[1]), at: i, st: 'in', t0: Date.now() }; save(); callUI();
  }
}
const cbox = el('div'); root.append(cbox); let callSig = '';
/* bỏ quên cả tiếng thì cuộc gọi cũ tự hết */
for (const x of Object.values(D.chats)) if (x.call && Date.now() - x.call.t0 > 36e5) delete x.call;
function callUI() {
  const k = chat().call, now = busy(), sig = k ? JSON.stringify([pid(), k.st, k.n, k.end, now, k.v, D.pal]) : ''; if (sig === callSig) return; callSig = sig; if (!k) return cbox.replaceChildren();
  const a = pica(k.key), foc = root.activeElement?.dataset?.f === 'call', st = k.end ? 'Sẽ cúp khi ' + k.show + ' nói xong' : k.st === 'ring' ? 'Đang gọi...' : k.st === 'in' ? 'đang gọi ' + (k.v ? 'video ' : '') + 'cho bạn' : null;
  const rnd = (l, d, f, cls, dis) => el('div', { class: 'rd' }, el('button', { class: cls, 'aria-label': l, title: l, disabled: dis, onclick: f }, svg(d, 26)), el('span', {}, l));
  const inp = el('input', { 'data-f': 'call', value: sayCall, maxlength: 600, placeholder: now ? k.show + ' đang nói...' : 'Nói gì đó...', 'aria-label': 'Nói trong cuộc gọi', onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); speak() } } }); inp.oninput = () => sayCall = inp.value;
  const bar = el('div', { class: 'cd' }, k.v ? '🎥 Gọi video' : '📞 Gọi thoại'), n = el('div', { class: 'cw' + (k.v && a ? ' vd' : ''), role: 'dialog', 'aria-label': 'Cuộc gọi với ' + k.show, style: k.v && a ? 'background-image:linear-gradient(#0006,#000B),' + url(a) : null }, bar,
    el('div', { class: 'ca' + (k.st === 'on' ? '' : ' rg'), style: a ? 'background-image:' + url(a) : '' }, a ? '' : (k.show[0] || '?').toUpperCase()), el('b', {}, k.show), el('div', { class: 'ct2' }, st || mmss(k)),
    k.st === 'on' && el('div', { class: 'cs' }, inp, el('button', { class: 'go one', disabled: now, onclick: speak }, 'Nói')),
    el('div', { class: 'cr2' }, k.st === 'in' && rnd('Nghe', J.call, pickUp, 'ok', now), rnd(k.st === 'in' ? 'Từ chối' : k.end ? 'Khỏi cúp' : k.st === 'ring' ? 'Hủy' : 'Cúp máy', J.hang, hang, 'no', k.st === 'in' && now)));
  bar.addEventListener('pointerdown', e => { const r = n.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; bar.setPointerCapture(e.pointerId); const mv = v => { place(n, v.clientX - dx, v.clientY - dy); D.cpos = [parseInt(n.style.left), parseInt(n.style.top)] }; bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', () => { bar.removeEventListener('pointermove', mv); save() }, { once: true }) });
  cbox.replaceChildren(n); if (D.cpos && wide()) place(n, ...D.cpos); if (foc) inp.focus();
}
setInterval(() => { const k = chat().call, x = cbox.querySelector('.ct2'); if (k?.st === 'on' && !k.end && x) x.textContent = mmss(k) }, 1000);
/* ---------- NPC nhắn trước ---------- */
async function ring() {
  if (!box()) return toast('Mở một đoạn chat trước nha'), false; if (busy()) return toast('Char đang rep, đợi xíu'), false; if (box().value.trim()) return toast('Ô chat ggAI đang có chữ, gửi hoặc xóa trước nha'), false;
  const no = inbox().filter(b => blocked(b) || b.cb).map(b => b.as || b.n);
  put('📱 [Điện thoại rung]\n(rep bằng khung KakaoTalk: chọn một người hợp nhất lúc này trong truyện chủ động nhắn cho {{user}} (gọi điện cũng được, lúc đó khung chỉ ghi: Đang gọi tới), đúng tính cách, đúng giờ và những gì người đó biết, 1 đến 3 tin. Lượt này chỉ cần khung tin nhắn, thêm nhiều nhất hai câu kể, không đẩy cảnh đi. Khung chỉ dành cho tin gửi tới máy {{user}}, không ra khung tin người khác nhắn cho nhau.' + (no.length ? ' Không chọn ' + no.join(', ') + ' vì đang bị chặn.' : '') + ')');
  for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 80)); const b = runBtn(); if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') { b.click(); return true } } return false;
}
let idle = Date.now(), autos = 0;
for (const ev of ['keydown', 'pointerdown']) document.addEventListener(ev, e => { if (e.isTrusted) { idle = Date.now(); autos = 0 } }, true);
setInterval(() => { if (!D.auto || document.hidden || autos >= 3 || Date.now() - idle < 3e5 || !box() || box().value.trim() || busy() || !Object.keys(chat().turns).length) return; idle = Date.now(); autos++; ring() }, 15000);
/* tới đúng lượt trong truyện */
const scroller = () => { let s = document.querySelector('ms-chat-turn'); while (s && !(s.scrollHeight > s.clientHeight + 80 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; return s };
function jump(q) { const s = scroller(), x = document.querySelectorAll('ms-chat-turn')[q]; if (!s || !x) return toast('Đoạn này không cuộn được'); s.scrollTop += x.getBoundingClientRect().top - s.getBoundingClientRect().top - 12; if (!wide()) { ui.open = false; draw() } }
/* ---------- cột trái: nơi, giờ, ảnh char, danh bạ ---------- */
let sideSig = '';
function side() {
  const nav = document.querySelector('.nav-content'), hd = nav?.querySelector('.navbar-header'), old = nav?.querySelector('.rdm-side:not(.rdm-list)'), old2 = nav?.querySelector('.rdm-list'), c = chat();
  if (!nav || !hd || !D.on || !D.side || nav.offsetWidth < 150 || !pid() || pid() === 'new_chat' || !c.name) { old?.remove(); old2?.remove(); sideSig = ''; return }
  const L = inbox(), k = Object.keys(c.tm || {}).map(Number).sort((a, b) => a - b), last = f => { for (let i = k.length; i--;) if (c.tm[k[i]][f]) return c.tm[k[i]][f]; return '' }, pl = last(3), tw = [last(1), last(2)].filter(Boolean).join(' · '), dy = last(0) ? '🗓 ' + ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][new Date(last(0) + 'T12:00:00').getDay()] + ', ' + last(0).split('-').reverse().join('/') : '', cv = pica('cover'), T = L.filter(b => !b.main).slice(0, 4), m = L.find(b => b.main);
  const sig = JSON.stringify([D.mini, pid(), last(4), pl, tw, dy, picRaw('cover'), picRaw('main'), !!cv, D.pal, m.show, m.un, T.map(b => [b.show, b.un, picRaw(chatKey(b)), blocked(b)])]); if (old && (old2 || !T.length) && sig === sideSig) return; sideSig = sig;
  const a = b => { const v = pica(chatKey(b)); return el('span', { class: 'a', style: v ? 'background-image:' + url(v) : '' }, v ? '' : b.g ? '👥' : (b.show[0] || '?').toUpperCase()) }, go = b => () => { ui.open = true; ui.tab = 'chats'; openChat(b.k) };
  const n = el('div', { class: 'rdm-side' }, last(4) ? el('div', { class: 'tw', style: 'white-space:pre-line' }, last(4)) : [pl && el('div', { class: 'pl' }, '📍 ' + pl), dy && el('div', { class: 'tw' }, dy), tw && el('div', { class: 'tw' }, tw)],
    !D.mini && el('button', { class: 'cv' + (cv ? '' : ' no'), style: cv ? 'background-image:' + url(cv) : '', title: 'Bấm để đổi ảnh lớn', 'aria-label': 'Đổi ảnh lớn', onclick: () => setPic('cover') }, cv ? el('i', {}, svg(I.brush, 15)) : '＋ Ảnh ' + m.show),
    el('div', { style: 'display:flex;align-items:center' }, el('button', { class: 'li', onclick: go(m) }, a(m), el('b', {}, m.show), m.un > 0 && el('span', { class: 'c' }, m.un)), el('button', { class: 'mi', 'aria-label': D.mini ? 'Mở ảnh lớn' : 'Thu gọn ảnh lớn', title: D.mini ? 'Mở ảnh lớn' : 'Thu gọn ảnh lớn', onclick: () => { D.mini = !D.mini; save(); side() } }, svg(D.mini ? J.down : 'M6 15l6-6 6 6', 16))));
  const n2 = T.length ? el('div', { class: 'rdm-side rdm-list' }, el('div', { class: 'h' }, 'TIN NHẮN'), T.map(b => el('button', { class: 'li s', onclick: go(b) }, a(b), el('b', {}, (blocked(b) ? '🚫 ' : '') + b.show), b.un > 0 && el('span', { class: 'c' }, b.un)))) : null;
  old2?.remove(); if (n2) { const it = nav.querySelector('ms-nav-items-v2') || nav.querySelector('nav')?.firstElementChild; it ? it.after(n2) : n.append(n2) }
  old ? old.replaceWith(n) : hd.after(n);
}
/* chip chèn dấu và đếm chữ */
function extras() {
  const row = document.querySelector('ms-prompt-box .button-row-left'), have = row?.querySelectorAll('.rdm-chip') || [];
  if (row && D.on && D.chips && !have.length) for (const [l, a, z] of [['*hành động*', '*', '*'], ['"lời thoại"', '"', '"']]) row.append(el('button', { class: 'rdm-chip', type: 'button', title: 'Chèn ' + l, onclick: e => { e.preventDefault(); const x = box(), s = x.selectionStart, f = x.selectionEnd, v = x.value; put(v.slice(0, s) + a + v.slice(s, f) + z + v.slice(f)); x.focus(); x.setSelectionRange(s + 1, f + 1) } }, l));
  else if (!D.on || !D.chips) have.forEach(x => x.remove());
  for (const s of document.querySelectorAll('ms-chat-turn.agent-turn:not(.thought-activity-host) .turn-action-strip')) { const x = D.on && D.wc && [...s.closest('ms-chat-turn').querySelectorAll('ms-text-chunk')].map(z => z.textContent).join(' ').match(/[^\s]*[\p{L}\p{N}][^\s]*/gu)?.length, w = x ? x.toLocaleString('vi-VN') + ' chữ' : ''; if ((s.dataset.wc || '') !== w) w ? s.dataset.wc = w : delete s.dataset.wc }
}
function settings() {
  const c = chat(), re = () => { save(); paint(); dress(); say(); draw(); side() };
  const sw = (l, k) => el('label', { class: 'ln' }, el('span', {}, l), (() => { const i = el('input', { type: 'checkbox' }); i.checked = !!D[k]; i.onchange = () => { D[k] = i.checked; re() }; return i })());
  const r2 = el('input', { type: 'range', min: 12, max: 22, step: .5, value: D.pfs || 14.5, 'aria-label': 'Cỡ chữ tin nhắn' }); r2.oninput = () => { D.pfs = +r2.value; dress() }; r2.onchange = save;
  const r = el('input', { type: 'range', min: 13, max: 24, value: D.fs, 'aria-label': 'Cỡ chữ' }); r.oninput = () => { D.fs = +r.value; paint() }; r.onchange = save;
  return el('div', { class: 'set' }, sw('Mặc áo redrum cho ggAI', 'on'),
    el('div', {}, el('h3', {}, 'Màu'), el('div', { class: 'sw' }, dots())),
    el('div', {}, el('h3', {}, 'Cỡ chữ truyện'), r), sw('Tô màu lời thoại trong ngoặc kép', 'say'),
    el('div', {}, el('h3', {}, 'Cỡ chữ tin nhắn'), r2), sw('Đếm chữ mỗi lượt', 'wc'), sw('Cột trái có ảnh và danh bạ', 'side'), sw('Nút *hành động*, "lời thoại"', 'chips'),
    el('div', {}, el('h3', {}, 'Tất cả ảnh, bấm vô là đổi hoặc chỉnh lại'), el('div', { class: 'imgs' }, slots().map(([k, l]) => { const v = k === 'me' ? img(D.me) : pica(k); return el('div', { style: 'position:relative' }, el('button', { style: 'width:100%', title: 'Đổi ' + l, onclick: () => k === 'me' ? setMe() : setPic(k) }, el('i', { style: v ? 'background-image:' + url(v) : '' }, v ? '' : '＋'), el('span', {}, l)), v && el('button', { 'aria-label': 'Bỏ ' + l, title: 'Bỏ ảnh', style: 'position:absolute;right:4px;top:4px;width:26px;height:26px;border-radius:50%;background:#000A;color:#fff;display:grid;place-items:center', onclick: () => { if (k === 'me') D.me = ''; else c.ava[k] = ''; re() } }, svg(I.x, 13))) }))));
}

/* ---------- tô lời thoại, không đụng vào chữ của trang ---------- */
function say() {
  if (!window.CSS?.highlights) return; if (!D.on || !D.say) return CSS.highlights.delete('redrum-say');
  const H = new Highlight();
  for (const t of document.querySelectorAll('ms-chat-turn.agent-turn:not(.thought-activity-host) ms-text-chunk')) {
    const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let n; n = w.nextNode();) { if (n.parentElement.closest('blockquote,code,pre,textarea')) continue; for (const m of n.data.matchAll(/["“][^"”\n]{1,1200}["”]/g)) { const r = new Range(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); H.add(r) } }
  }
  CSS.highlights.set('redrum-say', H);
}

/* giấu từ chỗ dòng dặn tới hết tin, trang hay theme khác bày chữ kiểu gì cũng vậy; ghi thẳng style để theme khác không đè được */
function hideNote(x) {
  const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT), N = [];
  for (let n; n = w.nextNode();) if (!n.parentElement.closest('textarea,button,style')) N.push(n);
  let at = N.map(n => n.data).join('').search(/\((?:rep bằng khung|chuyện điện thoại)/);
  if (at < 0) return;
  for (let n of N) {
    const len = n.data.length;
    if (at >= len) { at -= len; continue }
    if (at > 0) n = n.splitText(at);
    at = 0;
    if (!n.data.trim()) continue;
    let s = n.parentElement;
    if (s.tagName !== 'SPAN' || s.childNodes.length !== 1) { s = document.createElement('span'); n.replaceWith(s); s.append(n) }
    if (s.dataset.rdm !== 'note') s.dataset.rdm = 'note';
    if (s.style.display !== 'none') s.style.setProperty('display', 'none', 'important');
  }
}
/* gắn nhãn cho tin gửi từ điện thoại để thu gọn, không sửa chữ */
function tidy() {
  for (const t of document.querySelectorAll('ms-chat-turn.user-turn')) {
    if (!/^\s*📱\s*\[(?:KakaoTalk →|Điện thoại rung|Cúp máy →|Nói qua điện thoại →|Nghe máy →|Từ chối cuộc gọi →)/u.test(t.querySelector('ms-text-chunk')?.textContent || '')) continue;
    for (const x of t.querySelectorAll('ms-text-chunk')) hideNote(x);
    for (const s of t.querySelectorAll('ms-text-chunk span:not([data-rdm])')) { if (!s.firstElementChild && /^📱\s*\[(?:(?:KakaoTalk|Cúp máy|Nói qua điện thoại|Nghe máy|Từ chối cuộc gọi) →.+|Điện thoại rung)\]$/u.test(s.textContent.trim())) s.dataset.rdm = 'head' }
  }
}
/* trang chỉ dựng lượt đang thấy, nên lướt qua một lần để nhặt đủ tin cũ rồi quay về chỗ cũ */
let sweeping = false;
async function sweep() {
  if (sweeping || busy()) return; const sc = scroller();
  if (!sc) return toast('Đoạn này ngắn, đọc đủ rồi'); sweeping = true; toast('Đang đọc lại tin cũ...'); const y = sc.scrollTop, id = pid();
  for (let i = 0; i < sc.scrollHeight && id === pid(); i += Math.max(300, sc.clientHeight * .8)) { sc.scrollTop = i; await new Promise(r => setTimeout(r, 260)); tick() }
  if (id === pid()) sc.scrollTop = y; sweeping = false; draw(); toast('Xong, tin cũ đủ rồi');
}

/* ---------- chạy ---------- */
function button() {
  const bar = document.querySelector('ms-playground-toolbar .toolbar-right'); if (!bar || bar.querySelector('.rdm-btn')) return;
  bar.append(el('button', { class: 'rdm-btn', 'aria-label': 'Điện thoại', title: 'Điện thoại', onclick: () => { ui.open = !ui.open; ui.menu = ''; ui.roll = {}; draw() } }, svg(I.phone, 20))); badge();
}
document.head.append(skin); document.body.append(host); paint(); dress();
/* mở ggAI nhiều tab: tab này đổi gì thì tab kia nhận liền, khỏi ghi đè mất của nhau */
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { D = Object.assign(D, JSON.parse(e.newValue)) } catch (x) { return } const go = () => { paint(); dress(); draw(); side() }; db ? pull(go) : go() });
idb.then(() => { paint(); dress(); draw(); side() });
let at = pid(), was = false, tm, hot = 0; const DRAFT = { [at]: ui.draft };
const tick = () => {
  tm = 0; button(); learnNames();
  /* ghi lần mở gần nhất để biết đoạn nào lâu rồi chưa đụng */
  const cc = D.chats[pid()];
  if (cc && !(Date.now() - cc.at < 36e5)) { cc.at = Date.now(); const cut = cc.cut; delete cc.cut; save(); if (cut) toast('Tin cũ đoạn này đã dọn cho nhẹ máy, vào nút ba chấm bấm Đọc lại tin cũ nha') }
  if (at !== pid()) {
    const was0 = at; at = pid(); moved = Date.now(); if (at === 'new_chat') delete D.chats.new_chat; const tmp = D.chats.new_chat;
    /* đoạn mới vừa được lưu: mang theo ảnh, danh bạ đã đặt lúc còn là đoạn nháp */
    if (was0 === 'new_chat' && tmp) { delete D.chats.new_chat; if (at && moved - hot < 6e4 && !Object.keys(D.chats[at]?.turns || {}).length) D.chats[at] = tmp; save() }
    ui.draft = DRAFT[at] ||= {}; callSig = '-'; sayCall = ''; lastN = stable = 0; ui.who = ''; ui.opt = false; ui.tab = 'chats'; paint(); dress(); draw(); side() }
  const got = L => Object.fromEntries(L.map(b => [b.k, b.m.filter(x => !x.me).length])), c = chat(), L0 = inbox(), old = got(L0), was1 = new Set(L0.filter(b => b.cb).map(b => b.k)), ch = scan(), now = busy();
  if (now) hot = Date.now();
  if (ch) {
    const L = inbox(), cur = got(L), live = Date.now() - hot < 15000 && !sweeping;
    /* tin cũ vừa đọc lại thì coi như đã xem, chỉ báo khi char vừa rep xong */
    if (c.v === 2) { c.v = 3; c.also = [] }
    if (!c.v) { c.v = 3; if (!live) { for (const k in cur) c.read[k] = cur[k] } save() }
    else if (!live) { for (const k in cur) if (cur[k] > (old[k] || 0)) c.read[k] = (c.read[k] || 0) + cur[k] - (old[k] || 0); save() }
    else { const N = L.filter(b => cur[b.k] > (old[b.k] || 0) && !watching(b.k)); if (N.length && !D.mute) toast('📩 ' + N.slice(0, 2).map(x => x.show).join(', ') + ' vừa nhắn') }
  }
  if (ch) for (const b of inbox()) { const n = b.m.filter(x => !x.me).length; if ((c.read[b.k] || 0) > n) { c.read[b.k] = n; save() } }
  if (ch && Date.now() - hot < 15000 && !sweeping) { const x = inbox().find(b => b.cb && !was1.has(b.k)); if (x) toast('🚫 Bạn đã bị ' + x.show + ' chặn') }
  callWatch(now);
  /* đang gọi mà bị chặn thì cuộc gọi tắt luôn */
  if (c.call && inbox().some(b => b.cb && chatKey(b) === c.call.key)) { delete c.call; save(); draw() }
  callUI();
  if ((ch || now !== was) && !sweeping) { was = now; draw() }
  tidy(); extras(); side();
  say();
};
new MutationObserver(() => { tm ||= setTimeout(tick, 500) }).observe(document.body, { childList: true, subtree: true, characterData: true });
setInterval(() => { tm ||= setTimeout(tick, 0) }, 2500); tick();
host.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.open) { if (ui.menu || ui.ask) { ui.menu = ui.ask = '' } else if (ui.who) ui.who = ''; else ui.open = false; draw() } e.stopPropagation() });
})();
