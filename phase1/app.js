/* MyGers Matchday Countdown, phase 1 preview.
   Match data is real (data.js). Fans, their answers, results after the match
   and every club number are made up for the demo. */
(function () {
  const M = window.MATCH, R = M.rangers, H = M.opp, P = M.players, OID = M.fixture.oppId, X = M.x, RS = X.rStats, HS = X.hStats;
  const PS = (id) => X.pstats[String(id)] || {};
  const SQ = Object.fromEntries(X.squad.map((x) => [x.id, x]));
  const $ = (s) => document.querySelector(s);

  /* ---------- small helpers ---------- */
  const crest = (id) => (id === 62 ? 'img/rangers.svg' : `img/crests/${id}.png`);
  const photo = (id) => `img/players/${id}.png`;
  const fmtDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const form = (arr) => `<div class="form">${arr.map((r) => `<i class="${r}">${r}</i>`).join('')}</div>`;
  const cmp = (label, a, b, pa) => {
    const share = pa != null ? pa : (a / (a + b)) * 100;
    return `<div class="cmp"><span class="lab">${label}</span><b>${a}</b><div class="bar2"><i style="width:${share}%"></i></div><b>${b}</b></div>`;
  };
  const send = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9z"/></svg>';
  const backIc = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0f1b2d" stroke-width="2.4" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>';
  const play = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#0032A0"><path d="M8 5v14l11-7z"/></svg>';
  const bub = (t, tag = 'feedback') => `<div class="bub"><div class="who"><i class="gav sm"></i>Gers${tag ? ` <span>· ${tag}</span>` : ''}</div>${t}</div>`;
  const me = (t) => `<div class="me">${t}</div>`;
  const dots = (n, of = 6) => `<div class="dots">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
  const chips = (items, on, attr = 'data-single') => `<div class="chips" ${attr}>${items.map((c) => `<button class="chip ${[].concat(on).includes(c) ? 'on' : ''}">${c}</button>`).join('')}</div>`;
  const h2hLast5 = M.h2h.slice(0, 5);
  const t = (id) => M.table.find((r) => r.id === id);
  const RT = t(62), HT = t(OID);
  const last5Wins = h2hLast5.filter((x) => x.r === 'W').length;
  const lastDraw = M.h2h.find((x) => x.r === 'D');
  const boyle = M.oppTop[0];
  const A = X.h2hAll;
  const score = (x) => (x.home ? `Rangers ${x.gf}–${x.ga} Hibs` : `Hibs ${x.ga}–${x.gf} Rangers`);
  const rec = (q) => ({ n: q.length, w: q.filter((x) => x.gf > x.ga).length, d: q.filter((x) => x.gf === x.ga).length, l: q.filter((x) => x.gf < x.ga).length });
  const homeRec = rec(A.filter((x) => x.home)), awayRec = rec(A.filter((x) => !x.home));
  const goalsFor = A.reduce((a, x) => a + x.gf, 0), goalsAg = A.reduce((a, x) => a + x.ga, 0);
  const bigWin = A.reduce((b, x) => (x.gf - x.ga > b.gf - b.ga ? x : b));
  const mostGoals = A.reduce((b, x) => (x.gf + x.ga > b.gf + b.ga ? x : b));
  const cupFinal = A.find((x) => x.date === '2016-05-21');
  const ones = A.filter((x) => x.gf === 1 && x.ga === 1);
  const era1 = rec(A.filter((x) => x.date < '2013')), era2 = rec(A.filter((x) => x.date >= '2021'));
  const rScorers = X.squad.map((x) => ({ ...x, g: PS(x.id).goals || 0 })).filter((x) => x.g > 0).sort((a, b) => b.g - a.g);
  const naderi = PS(37538366);
  const football = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.6l3.3 2.4-1.3 3.9h-4l-1.3-3.9z"/><path d="M12 3v4.6M15.3 10l4.3-1.4M14 13.9l2.7 3.7M10 13.9l-2.7 3.7M8.7 10 4.4 8.6"/></svg>';
  const CAV = 'https://cdn.rangers.co.uk/sites/default/files/styles/cc_960x540/public/archivehttps%3A/images.ctfassets.net/39646iezddpk/6Z6yBeA20E2SevI4HXRTPX/ae10369de7b1b0d5cb335c2cf67ca89a/230625_Andrew_Cavenagh_15.JPG?itok=DWV3Iwf_';
  const seeAll = (sub) => `<button class="chip sm" data-sub="${sub}">See it all</button>`;

  /* ---------- the three made-up fans ---------- */
  const PERSONAS = {
    calum: {
      id: 'calum', name: 'Calum', init: 'C', age: 34, where: 'Glasgow', tz: 'UK', type: 'Ibrox regular · into the analytics',
      email: 'c.m*****@example.com', number: 'RFC-0417-2093', follow: 'At Ibrox', interests: ['Form and stats', 'Tactics'],
      depth: 2, legend: 'McCoist', legendFull: 'Ally McCoist', fav: 37538366, opens: '07:30', pick: 'numbers',
      call: [2, 1], first: 'Naderi', plans: { where: 'Hampden', with: 'Dad, Jamie and Ross', before: 'A pint on the south side, about 13:00' },
      kickoff: '15:00', kickLabel: 'Hampden', before: 'Have a pre-match pint', confidence: 4, looking: 'The tactical battle',
    },
    aileen: {
      id: 'aileen', name: 'Aileen', init: 'A', age: 41, where: 'Toronto', tz: 'Toronto', type: 'Watches from abroad · all about the players',
      email: 'a.b*****@example.com', number: 'RFC-2210-5841', follow: 'From abroad', interests: ['The players', 'Inside the club'],
      depth: 1, legend: 'Laudrup', legendFull: 'Brian Laudrup', fav: 37337029, opens: '07:00', pick: 'players',
      call: [2, 0], first: 'Gassama', plans: { where: 'A bar on Queen St W, Toronto', with: 'The Toronto supporters club', before: 'Build-up show first' },
      kickoff: '10:00', kickLabel: 'Toronto time', before: 'Watch the build-up show', confidence: 5, looking: 'The players',
    },
    jim: {
      id: 'jim', name: 'Jim', init: 'J', age: 67, where: 'Paisley', tz: 'UK', type: 'Watches at home · loves the history',
      email: 'j.r*****@example.com', number: 'RFC-0088-1176', follow: 'On TV at home', interests: ['Fixture history', 'Inside the club'],
      depth: 0, legend: 'McGregor', legendFull: 'Allan McGregor', fav: 2158212, opens: '09:00', pick: 'history',
      call: [1, 1], first: "Can't call it", plans: { where: 'At home, on Premier Sports', with: 'My wife, and the grandson on the phone', before: 'Prefer not to share' },
      kickoff: '15:00', kickLabel: 'on Premier Sports', before: 'Watch the build-up show', confidence: 3, looking: 'The atmosphere',
    },
  };
  const ORDER = ['calum', 'aileen', 'jim'];
  const depthNames = ['Keep it simple', 'Some detail', 'All of it'];

  /* ---------- reusable phone parts ---------- */
  const gersHead = (sub, n) => `<div class="ph-h"><div class="gers-id"><i class="gav"></i><div class="t"><b>Gers</b><small>${sub}</small></div></div>${n != null ? dots(n) : ''}</div>`;
  const pageHead = (small, title, bar) => `<div class="ph-h ${bar ? 'bar' : ''}"><div class="t"><small>${small}</small><b>${title}</b></div></div>`;
  const gersFoot = (back = true) => `<div class="foot">${back ? `<div class="back">${backIc}</div>` : ''}<div class="inp">Or just tell Gers...<span class="send">${send}</span></div></div>`;
  const backFoot = () => `<div class="foot"><div class="back" data-prev>${backIc}</div></div>`;
  const ansFoot = (txt = 'Type your answer...') => `<div class="foot"><div class="inp">${txt}<span class="send">${send}</span></div></div>`;
  const togo = (n, p) => `<div class="togo"><div class="d"><span class="n">${n}</span><small>DAY${n > 1 ? 'S' : ''}<br>TO GO</small></div><div class="m"><b>Cup final · Rangers v Hibs</b>Sun 13 Dec · ${p.kickoff} ${p.tz === 'UK' ? '· Hampden' : p.where}</div></div>`;
  const nextMatch = (label = 'Next match · Premier Sports Cup final') => `<div class="card"><div class="k">${label}</div><div class="match" style="margin-top:6px"><img src="${crest(62)}" alt="Rangers crest"><div style="flex:1"><div class="h" style="margin:0">Rangers v Hibs</div><div class="sub">Sun 13 Dec · 15:00 · Hampden Park</div></div><img src="${crest(OID)}" alt="Hibs crest"></div></div>`;
  const kickFor = (p) => (p.tz === 'UK' ? '15:00' : '10:00 Toronto');
  const firstLabel = (p) => (p.first === "Can't call it" ? 'no first-scorer call' : `${p.first} first`);
  const favP = (p) => P[p.fav];

  /* ---------- cards built from the real data ---------- */
  const numbersCard = () => `<div class="card"><div class="k">Rangers v Hibs in numbers</div>
    <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:6px"><span class="kb">Rangers</span><span class="k">Hibs</span></div>
    ${cmp('Goals per game, this league season', R.goalsPG, H.goalsPG)}
    ${cmp('Goals conceded per game', R.concededPG, H.concededPG)}
    ${cmp('Shots on target per game', R.onTargetPG, H.onTargetPG)}
    ${cmp('Possession', R.possession + '%', H.possession + '%', R.possession / (R.possession + H.possession) * 100)}
    <div class="sub" style="margin-top:10px">Last 5 meetings (Rangers' view, newest first)</div>${form(h2hLast5.map((x) => x.r))}</div>`;
  const playerCard = (id, label = 'Your player') => {
    const x = P[id];
    return `<div class="card"><div class="k">${label}</div><div class="pl" style="margin-top:8px"><img src="${photo(id)}" alt=""><div><div class="h" style="margin:0">${x.name}</div><div class="sub">#${x.num} · ${x.pos} · ${x.apps} league games</div></div></div>
    <div class="stats"><div><b>${x.goals}</b>Goals</div><div><b>${x.assists}</b>Assists</div><div><b>${x.rating.toFixed(1)}</b>Avg rating</div><div><b>${x.keyPasses}</b>Key passes</div><div><b>${x.tackles}</b>Tackles</div><div><b>${x.passPct}%</b>Pass accuracy</div></div></div>`;
  };
  const historyCard = () => {
    const T = M.h2hTotals;
    return `<div class="card"><div class="k">Rangers v Hibs since ${T.since.slice(0, 4)}</div>
    <div class="stats"><div><b>${T.w}</b>Rangers wins</div><div><b>${T.d}</b>Draws</div><div><b>${T.l}</b>Hibs wins</div></div>
    <div class="sub" style="margin-top:10px">${T.n} meetings in the data, league and cup. Closer lately: Rangers won ${last5Wins} of the last 5.</div>
    <div class="sep"></div><div class="k">Six days ago</div><div class="h">Hibs ${M.h2h[0].ga}–${M.h2h[0].gf} Rangers</div><div class="sub">${fmtDate(M.h2h[0].date)} · Easter Road · Naderi, two penalties</div></div>`;
  };
  const last5List = () => `<div class="card"><div class="k">The last five meetings</div>${h2hLast5.map((x) => `<div class="row2"><span>${fmtDate(x.date)}</span><b>${x.home ? `Rangers ${x.gf}–${x.ga} Hibs` : `Hibs ${x.ga}–${x.gf} Rangers`}</b></div>`).join('')}</div>`;
  const tableCard = () => `<div class="card table3"><div class="k" style="margin-bottom:4px">The league this morning</div>${[M.table[0], M.table[1], HT].map((r) => `<div class="tr ${r.id === 62 || r.id === OID ? 'us' : ''}"><span>${r.pos}</span><img src="${crest(r.id)}" alt=""><span>${r.team}</span><span>${r.p}</span><b style="text-align:right">${r.pts}</b></div>`).join('')}<div class="sub" style="margin-top:6px">Played and points · Scottish Premiership</div></div>`;
  const minutesCard = () => {
    const keys = Object.keys(R.scoringMinutes), max = Math.max(...keys.map((k) => Math.max(R.scoringMinutes[k], H.scoringMinutes[k])));
    const bars = (o, c) => keys.map((k) => `<div><i style="height:${(o[k] / max) * 56}px;background:${c}"></i>${k.replace('-', '–')}</div>`).join('');
    return `<div class="card"><div class="k">When the goals come</div><div class="h">Both teams score most after 75 minutes</div>
      <div class="sub">Goals by 15-minute spell, this league season</div>
      <div class="kb" style="margin-top:10px">Rangers · ${R.goals} goals</div><div class="mini-chart">${bars(R.scoringMinutes, '#0032A0')}</div>
      <div class="k" style="margin-top:10px">Hibs · ${H.goals} goals</div><div class="mini-chart">${bars(H.scoringMinutes, '#8e97a6')}</div>
</div>`;
  };
  const teamNews = () => `<div class="card"><div class="k">Team news · out injured</div><div class="row2"><span>Rangers</span><b>${R.out.join(', ')}</b></div><div class="row2"><span>Hibs</span><b>${H.out.slice(0, 5).join(', ')}</b></div><div class="sub" style="margin-top:6px">Line-ups come about an hour before kick-off.</div></div>`;

  /* ---------- the made-up result used after the match ---------- */
  const RESULT = { rangers: 2, opp: 1, goals: [{ m: 23, who: 'Naderi', us: true }, { m: 58, who: 'Boyle', us: false }, { m: 81, who: 'Gassama', us: true }] };
  const callVerdict = (p) => {
    const [a, b] = p.call;
    if (a === RESULT.rangers && b === RESULT.opp) return 'You called 2–1. Spot on.';
    if (a > b) return `You called ${a}–${b}. Right winner, one goal out.`;
    return `You called ${a}–${b}. Not this time.`;
  };

  /* ---------- the steps ---------- */
  const CH = { in: 'Getting in', md2: 'Matchday-2 · Prep', md1: 'Matchday-1 · Preview', md: 'Matchday · Access', after: 'After the match' };
  const CHDATE = { in: 'Wed 9 Dec', md2: 'Fri 11 Dec', md1: 'Sat 12 Dec', md: 'Sun 13 Dec', after: 'Mon 14 Dec' };

  const STEPS = [
    { ch: 'in', title: 'Sign in: email, Rangers number, a code', tags: ['fake'],
      note: 'The fan follows the link in the club\'s invite email. They type their email and Rangers number; we check both against the club\'s member list, then send a 6-digit code. No password. The Rangers number matters because many members share an email.',
      club: 'Which fields identify a fan, the member list, who is invited in each phase', logged: 'Sign-in attempts and success',
      render: (p) => `${pageHead('MyGers · Matchday Countdown', 'Sign in', true)}<div class="body" style="padding-top:16px">
        <img src="${crest(62)}" alt="Rangers crest" class="signin-crest">
        <div class="field">Email<div class="box">${p.email}</div></div>
        <div class="field">Rangers number<div class="box">${p.number}</div></div>
        <div class="sub">It's on your MyGers card and in your invite email.</div>
        <div class="card soft"><div class="k">Step 2</div><div class="h" style="font-size:15px">Enter the 6-digit code we sent to ${p.email}</div><div class="code" style="margin-top:10px"><span>4</span><span>8</span><span>1</span><span>0</span><span>2</span><span>7</span></div></div>
        <button class="btn" data-next>Sign in</button>
        <div class="lock" style="margin-top:auto">Only invited MyGers members can sign in.</div></div>` },

    { ch: 'in', title: 'Meeting Gers for the first time', tags: ['fake'],
      note: 'A proper hello. Gers says who it is and what it will do, and that it is an AI in beta that can get things wrong. Fans can skip anything.',
      club: 'The agent\'s name and voice, the AI line', logged: 'Welcome seen',
      render: (p) => `<div class="body" style="padding-top:16px"><div class="welcome"><span class="mgl" aria-hidden="true"><img src="img/gers.png" alt=""></span><small>YOU'RE IN, ${p.name.toUpperCase()}</small><b>Welcome to MyGers</b></div>
        <div class="h" style="font-size:20px">I'm Gers. Good to meet you.</div>
        <div class="say" style="font-size:15px">I'll be with you before every match: getting you ready two days out, picking what you'll want to see, and asking how it went after the final whistle.</div>
        <div class="say" style="font-size:15px">First, I'd like to get to know you a bit, so every countdown feels like yours. Tap, type, or skip anything you'd rather not say.</div>
        <div class="ai-note">Just so you know: I'm an AI, still in beta. I'm doing my best, but I might get the odd thing wrong.</div>
        <button class="btn" data-next style="margin-top:auto">Nice to meet you, Gers</button></div>` },

    { ch: 'in', title: 'Onboarding: how they follow a match', tags: ['fake'],
      note: 'One question at a time. Picture cards, or the fan types. Each fan gets their own path through about six questions.',
      club: 'The question set', logged: 'Each answer, saved to the fan\'s profile',
      render: (p) => {
        const opts = [['At Ibrox', 'Home games', football], ['In the pub', 'With mates', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8l-1 9a3 3 0 0 1-6 0z"/><path d="M12 15v6M9 21h6"/></svg>'], ['On TV at home', 'Or Rangers TV', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'], ['From abroad', 'However I can', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>']];
        return `${gersHead('Getting to know you', 1)}<div class="body"><div class="say">Let's start with an easy one.</div><div class="ask">How do you usually follow a Rangers match?</div>
        <div class="pick" data-single>${opts.map(([a, b, i]) => `<button class="pcard ${p.follow === a ? 'on' : ''}" data-next-soft><span class="ic">${i}</span><b>${a}</b>${b}</button>`).join('')}</div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Onboarding: what they look at, and how deep', tags: ['fake'],
      note: 'The next question depends on the last answer. The slider sets how much detail the match analysis shows this fan. Fans only ever see plain words, never a "level".',
      club: 'Interest tags, which content is tagged to which interest', logged: 'Interests, detail level',
      render: (p) => {
        const pos = [0, 50, 100][p.depth];
        return `${gersHead('Getting to know you', 3)}<div class="body"><div class="say">${p.follow === 'At Ibrox' ? 'Ibrox regular, brilliant.' : p.follow === 'From abroad' ? 'Following from far away. Respect.' : 'The best seat in the house, sometimes.'}</div>
        <div class="ask">Before a match, what do you look at first?</div><div class="hint">Pick as many as you like</div>
        ${chips(['Form and stats', 'Team news', 'Fixture history', 'Inside the club', 'The players', 'Tactics'], p.interests, 'data-multi')}
        <div class="say" style="margin-top:6px">${p.depth === 2 ? 'Into the analytics. Noted.' : 'Got it.'}</div>
        <div class="ask">How deep do you go with the numbers?</div><div class="hint">Slide it, you can change it later</div>
        <div class="slider"><div class="rail"></div><div class="fill" style="width:${pos}%"></div><div class="knob" style="left:${pos}%"></div></div>
        <div class="slider-l">${depthNames.map((d, i) => `<span class="${i === p.depth ? 'on' : ''}">${d}</span>`).join('')}</div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Onboarding: their legend and their player', tags: ['real', 'fake'],
      note: 'The legend picks whose message the fan gets on matchday. The favourite player comes from the current squad (real photos and numbers) and is followed all season.',
      club: 'The legends who have agreed to record, the current squad', logged: 'Legend, favourite player',
      render: (p) => {
        const legends = ['McCoist', 'Laudrup', 'McGregor'];
        const squad = [37538366, 37337029, 2158212];
        return `${gersHead('Getting to know you', 6)}<div class="body"><div class="say">Last two, the fun ones.</div><div class="ask">Who's your all-time Rangers legend?</div><div class="hint">Go on, everyone has one</div>
        <div class="legends" data-single>${legends.map((l) => `<button class="legend ${p.legend === l ? 'on' : ''}" style="background-image:url(img/photos/${l.toLowerCase()}-face.jpg)"><span>${l}</span></button>`).join('')}</div>
        <div class="say">Good shout.</div><div class="ask">And right now, your favourite in the squad?</div><div class="hint">I'll follow them for you all season</div>
        <div class="chips" data-single>${squad.map((id) => `<button class="chip ${p.fav === id ? 'on' : ''}" style="padding-left:4px"><img src="${photo(id)}" alt="" style="width:32px;height:32px;border-radius:16px;background:#e9edf4">${P[id].name.split(' ').slice(-1)[0]}</button>`).join('')}<button class="chip" data-sub="squad">See the whole squad</button></div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Home before the countdown', tags: ['real', 'fake'],
      note: 'The next match from the club\'s calendar, three day tiles, and when the next day opens in the fan\'s own time. A Gers button sits on every home screen.',
      club: 'Match calendar; each fan picks the time their day opens', logged: 'Opens',
      render: (p) => `${pageHead('MyGers', 'Hi ' + p.name)}<div class="body">${nextMatch()}
        <div class="days"><div class="day"><b>Matchday-2</b><span class="s">Prep<br>Opens Fri ${p.opens}</span></div><div class="day"><b>Matchday-1</b><span class="s">Preview<br>Sat ${p.opens}</span></div><div class="day"><b>Matchday</b><span class="s">Access<br>Sun ${p.opens}</span></div></div>
        <div class="card blue"><div class="k">Starts in 1 day 21 hrs</div><div class="h" style="font-size:20px">Your countdown to the final opens Friday at ${p.opens}</div><div class="sub">The time you picked (${p.tz === 'UK' ? 'UK' : 'Toronto'}). Change it any time.</div></div>
        <div class="home-foot"><button class="inv" data-next>Invite · 2 left</button><button class="fab" data-goto="7" aria-label="Ask Gers"></button></div></div>` },

    { ch: 'in', title: 'Invite a friend', tags: ['fake'],
      note: 'Fans invite friends from home, any time. The friend must be a MyGers member: the invite is checked against the club\'s member list on the server.',
      club: 'Invite limits: 2 per employee in Phase 1, 5 per member in Phase 2', logged: 'Invites sent and used',
      render: (p) => `${pageHead('Invite a friend', '2 invites left')}<div class="body"><div class="say" style="font-size:14.5px">Your friend must be a MyGers member. They'll get an email from the club and sign in with their own Rangers number.</div>
        <div class="field">Friend's email<div class="box" style="color:#8a93a3">friend@example.com</div></div><button class="btn" data-next>Send invite</button>
        <div class="card"><div class="k">Your invites</div><div class="list"><div class="it"><span class="num g">1</span><div><b style="font-size:14px">Not used yet</b><div class="sub">You have 2 in Phase 1</div></div></div><div class="it"><span class="num g">2</span><div><b style="font-size:14px">Not used yet</b></div></div></div></div>
        <div class="lock" style="margin-top:auto">Not a member? We can't invite them yet.</div></div>${backFoot()}` },

    { ch: 'in', title: 'Gers from home: ask any time', tags: ['fake'],
      note: 'The Gers button sits in the same place on every home screen. A tap slides Gers up over home; closing it goes back to home. Facts come only from the club\'s data. The fan only ever sees Gers; behind it is the home agent, whose starters and answers are set in their own session. Gers here is the same AI in beta, and fans can\'t turn it off.',
      club: 'Starter prompts, what Gers answers and refuses here', logged: 'Opened, messages, closed',
      render: (p) => `${STEPS[5].render(p)}<div class="dim" data-goto="5"></div><div class="sheet"><div class="grab"></div>
        <div class="gbar"><i class="gav"></i><div><b>Gers</b><small>Here when you want me</small></div><button class="sclose" data-goto="5" aria-label="Close">×</button></div>
        <div class="sbody"><div class="ask" style="font-size:22px;margin:0">Hi ${p.name}. What's on your mind?</div><div class="sub" style="margin-top:-6px">Ask me about your countdown</div>
        <div class="chips"><button class="chip on">When does my countdown open?</button><button class="chip">What happens on each day?</button><button class="chip">Change my start time</button></div>
        ${me('When does my countdown open?')}
        ${bub(`Friday at ${p.opens}, ${p.tz === 'UK' ? 'UK time' : 'your time in Toronto'}. That's Matchday-2 for the cup final against Hibs at Hampden on Sunday. I'll have your call, a pick for you and a quick game ready.`, '')}
        </div><div class="foot"><div class="inp">Ask Gers...<span class="send">${send}</span></div></div></div>` },

    { ch: 'md2', title: 'Coming back: welcome back', tags: ['fake'],
      note: 'Every later visit after the first sign-in. The fan stays signed in on their phone, so there is no code again. A short welcome-back screen says what is open now, then goes straight to home after about 2 seconds. A tap skips it.',
      club: 'Colours, crest', logged: 'Visits',
      render: (p) => `<div class="body wback" data-next><div class="wb-mid"><img src="${crest(62)}" alt="Rangers crest" class="wb-crest"><b>Welcome back, ${p.name}</b><span>Cup final countdown · Matchday-2 is open</span><div class="wb-bar"><i></i></div></div><div class="wb-skip">Tap to skip</div></div>` },

    { ch: 'md2', title: 'Home, Matchday-2 open', tags: ['real', 'fake'],
      note: 'Friday, at the time the fan picked. One conversation with Gers: their call, a pick made for them, a quick game, their plans. About 5 to 7 minutes.',
      club: 'Pieces tagged by interest', logged: 'Opens, what was picked and why',
      render: (p) => `${pageHead('MyGers', 'Hi ' + p.name)}<div class="body">${nextMatch()}
        <div class="days"><div class="day open"><b>Matchday-2</b><span class="s">Prep · open now</span></div><div class="day"><b>Matchday-1</b><span class="s">Preview<br>Sat ${p.opens}</span></div><div class="day"><b>Matchday</b><span class="s">Access<br>Sun ${p.opens}</span></div></div>
        <div class="card"><div class="k">Today</div><div class="list">
        <div class="it"><i class="gav"></i><div><b style="font-size:14px">Your call on Sunday</b><div class="sub">Score and first scorer, with Gers</div></div></div>
        <div class="it"><span class="num">2</span><div><b style="font-size:14px">${{ numbers: 'Rangers v Hibs in numbers', players: `${favP(p).name}, your favourite player`, history: 'Rangers v Hibs: the history' }[p.pick]}</b><div class="sub">Picked for you</div></div></div>
        <div class="it"><span class="num">3</span><div><b style="font-size:14px">A quick game, then your plans</b><div class="sub">About 5–7 minutes in all</div></div></div></div></div>
        <button class="btn" data-next>Start with Gers</button></div>` },

    { ch: 'md2', title: 'The club\'s kick-off video, inside the chat', tags: ['club'],
      note: 'Matchday-2 opens with a short video from a club figure. Here: the chairman, Andrew Cavenagh. Real footage the club films, never AI. Here it is a placeholder with a club photo. It ends with a call to play.',
      club: 'One kick-off video per match', logged: 'Played, watched to the end, skipped',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 1)}<div class="body">${togo(2, p)}
        <div class="ask" style="margin-top:4px;font-size:20px">Morning ${p.name}! Two sleeps till the final.</div>
        <div class="say">Your countdown kicks off with a message from the Rangers chairman, <b>Andrew Cavenagh</b>.</div>
        <div class="video photo" style="--bg:url('${CAV}')"><span class="ph">VIDEO PLACEHOLDER</span><span class="play">${play}</span><b>Your Matchday-2 kick-off</b><small>Andrew Cavenagh · about 0:45 · real club footage</small></div>
        <div class="chips"><button class="chip on" data-next>Let's play</button><button class="chip">Watch later</button></div></div>${gersFoot()}` },

    { ch: 'md2', title: 'Their call: score and first scorer', tags: ['real', 'fake'],
      note: 'A free prediction: score and first scorer. The scorer chips are the real current squad. No odds, no stakes. "Can\'t call it" counts as an answer.',
      club: 'The current squad', logged: 'The call and the first scorer',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 2)}<div class="body">${togo(2, p)}
        <div class="say">Game on. It starts with your call.</div><div class="ask">How does Sunday finish?</div>
        <div class="card score"><div><img src="${crest(62)}" class="crestimg" alt=""> Rangers<div class="box">${p.call[0]}</div></div><span style="color:#9aa3b2">–</span><div><img src="${crest(OID)}" class="crestimg" alt=""> Hibs<div class="box">${p.call[1]}</div></div></div>
        <div class="ask" style="margin-top:2px">And who scores first?</div>
        ${chips(['Naderi', 'Kelsy', 'Gassama', 'Raskin', 'Hibs first', "Can't call it"], p.first)}
        <div class="sub">Naderi has ${P[37538366].goals} league goals this season, Kelsy ${P[37567226].goals}.</div></div>${gersFoot()}` },

    { ch: 'md2', title: 'Their pick: one card, chosen for this fan', tags: ['real'],
      note: 'Gers picks one card through a tool and only says why. Every number comes from the match data; Gers never types a fact. Calum gets the numbers, Aileen her player, Jim the history.',
      club: 'Card templates on or off', logged: 'Pick shown, opened, why picked',
      render: (p) => {
        const intro = { numbers: "You're into the analytics, so here's Rangers v Hibs in numbers.", players: `${favP(p).name.split(' ').slice(-1)[0]} is your favourite player, so here's how he's doing.`, history: "You love the history, so here's this fixture over the years." }[p.pick];
        const card = { numbers: numbersCard(), players: playerCard(p.fav) + `<div class="card"><div class="k">Hibs' danger man</div><div class="pl sm" style="margin-top:6px"><img src="${photo(boyle.pid)}" alt=""><div><b>${boyle.player}</b><div class="sub">${boyle.goals} league goals, joint top for Hibs</div></div></div></div>`, history: historyCard() }[p.pick];
        return `${gersHead('Matchday-2 · Cup final', 3)}<div class="body"><div class="say">${p.call[0]}–${p.call[1]}${p.call[0] > p.call[1] ? ' to us' : p.call[0] === p.call[1] ? ', honours even' : ''}. I'll hold you to that.</div><div class="ask">${intro}</div>${card}
        <div class="chips">${seeAll({ numbers: 'numbers', players: 'player', history: 'history' }[p.pick])}<button class="chip sm on" data-next>On to the game</button></div></div>${gersFoot()}`;
      } },

    { ch: 'md2', title: 'A quick game round, inside the chat', tags: ['real'],
      note: 'Rounds are cards in the chat, built from data the fan has not seen yet in this countdown. The app marks each answer from the data file; Gers only reacts. Tap an answer to try it, then Next question.',
      club: 'Question bank from the data file', logged: 'Each answer and the score',
      render: (p) => {
        const fav = PS(p.fav);
        const Q = {
          numbers: [
            ["Who is Rangers' highest-rated player in the league this season?", ['Ryan Naderi', 'Emmanuel Fernandez', 'Djeidi Gassama'], 1, `Right. Fernandez averages ${RS.best.rating}, the best in the squad.`],
            [`Naderi has ${naderi.goals} league goals. How many was he expected to score from his chances (xG)?`, ['7.5', '11.5', '14.5'], 1, `Right, ${naderi.xg}. He's slightly behind his chances, so there could be more in him.`],
            ['In how many league games have Rangers failed to score this season?', ['None', '2', '4'], 0, `Right. Rangers have scored in all ${RS.won + RS.drawn + RS.lost} league games.`],
          ],
          players: [
            [`${favP(p).name} plays international football for which country?`, ['France', 'Mauritania', 'Senegal'], 1, `Right. Born in France, he plays for ${X.nat[p.fav]}.`],
            [`How many successful dribbles has ${favP(p).name.split(' ').slice(-1)[0]} made in the league this season?`, ['12', '28', '41'], 1, `Right, ${fav.dribbles}. That's more than one a game.`],
            [`Rangers have had ${RS.pens[1]} league penalties this season. How many did they score?`, ['4', '5', '6'], 1, `Right, ${RS.pens[0]} from ${RS.pens[1]}. Naderi has taken ${naderi.pens} of them.`],
          ],
          history: [
            ["What's Rangers' biggest league win over Hibs since 2005?", ['4–0', '5–1', '6–1'], 2, `Right. ${score(bigWin)} at Ibrox, ${fmtDate(bigWin.date)}.`],
            ['The highest-scoring Rangers v Hibs game since 2005 finished...', ['3–3', '4–4', '5–5'], 2, `Right. ${score(mostGoals)} at Easter Road, ${fmtDate(mostGoals.date)}.`],
            ['The last time these two met in a cup final, who won?', ['Rangers', 'Hibs', 'It went to penalties'], 1, `Right. Hibs 3–2 in the Scottish Cup final at Hampden, ${fmtDate(cupFinal.date)}. Sunday is a chance to put that right.`],
          ],
        }[p.pick];
        return `${gersHead('Matchday-2 · Cup final', 4)}<div class="body"><div class="say">Right, quick fire. Three new ones for you.</div>
        ${Q.map((q, n) => `<div class="card qcard" ${n ? 'hidden' : ''}><div class="kb">Quick fire · ${n + 1} of 3</div><div class="h" style="font-size:16px">${q[0]}</div><div style="display:grid;gap:8px;margin-top:10px" data-quiz="${q[2]}">${q[1].map((o, i) => `<button class="opt" data-ans="${i}"><i></i>${o}</button>`).join('')}</div>
        <div class="sub quiz-res" style="margin-top:8px;display:none"><b style="color:#137a3a">${q[3]}</b>${n < 2 ? '<div class="chips" style="margin-top:8px"><button class="chip sm on" data-qnext>Next question</button></div>' : ''}</div></div>`).join('')}
        <div class="say">Then this or that, and your plans.</div></div>${gersFoot()}`;
      } },

    { ch: 'md2', title: 'Their plans, then "Matchday ready"', tags: ['fake'],
      note: 'Where they are watching, who with, what before. Every plan question has "Prefer not to share". It ends on "Matchday ready", and Gers remembers it next match.',
      club: 'Plan questions', logged: 'Venue, crew, time, what before',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 6)}<div class="body"><div class="say">Good game. Now, Sunday itself.</div><div class="ask">Where are you watching, and who with?</div>
        ${chips(['Hampden', 'A pub', 'At home', 'Not sure yet', 'Prefer not to share'], p.follow === 'At Ibrox' ? 'Hampden' : p.follow === 'From abroad' ? 'A pub' : 'At home')}
        ${me(`${p.plans.where}, with ${p.plans.with.charAt(0).toLowerCase() + p.plans.with.slice(1)}`)}
        <div class="card blue"><div class="k">Matchday ready</div><div class="h">You're set for the final, ${p.name}</div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Your call</span><b>${p.call[0]}–${p.call[1]} · ${firstLabel(p)}</b></div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Watching</span><b>${p.plans.where}</b></div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Next</span><b>Matchday-1 opens Sat ${p.opens}</b></div></div></div>${gersFoot()}` },

    { ch: 'md1', title: 'Matchday-1: picked for you, plus one wildcard', tags: ['real'],
      note: 'No agent on Matchday-1. Two cards picked for the fan plus one wildcard from outside their interests. Nothing repeats what the fan already saw on Matchday-2 for this match. Templates filled by code from the data file.',
      club: 'Card types on or off', logged: 'Shown, opened, why picked',
      render: (p) => {
        const detail = `<div class="card"><div class="k">The match in numbers: the detail</div><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:6px"><span class="kb">Rangers</span><span class="k">Hibs</span></div>
          ${cmp('Corners per game', RS.corners, HS.corners)}${cmp('Dangerous attacks per game', RS.attacksPG, HS.attacksPG)}${cmp('Games where both teams scored', RS.btts + '%', HS.btts + '%', RS.btts / (RS.btts + HS.btts) * 100)}${cmp('Penalties scored', RS.pens[0] + '/' + RS.pens[1], HS.pens[0] + '/' + HS.pens[1], 50)}
          <div class="sub" style="margin-top:8px">Hibs have failed to score in ${HS.noGoal} league games; Rangers in none.</div></div>`;
        const scorers = `<div class="card"><div class="k">Who scores Rangers' goals</div><div class="h" style="font-size:16px">${rScorers.length} different league scorers this season</div>${rScorers.slice(0, 5).map((x) => `<div class="pl sm" style="margin-top:8px"><img src="${photo(x.id)}" alt=""><div style="flex:1"><b>${x.name}</b><div class="sub">#${x.num} · ${x.pos}</div></div><b style="font-size:18px">${x.g}</b></div>`).join('')}</div>`;
        const eras = `<div class="card"><div class="k">Then and now</div><div class="h" style="font-size:16px">Rangers v Hibs, two eras</div>
          <div class="row2"><span>2005–2012 · ${era1.n} games</span><b>W${era1.w} D${era1.d} L${era1.l}</b></div><div class="row2"><span>Since 2021 · ${era2.n} games</span><b>W${era2.w} D${era2.d} L${era2.l}</b></div>
          <div class="sub" style="margin-top:6px">Then: Rangers won ${Math.round(era1.w / era1.n * 100)}% of meetings. Since 2021: ${Math.round(era2.w / era2.n * 100)}%.</div></div>`;
        const coaches = `<div class="card"><div class="k">The dugouts</div><div class="row2"><span>Rangers</span><b>${R.coach}</b></div><div class="row2"><span>Hibs</span><b>${H.coach}</b></div><div class="sub" style="margin-top:6px">Rangers: ${RS.won} wins, ${RS.drawn} draws, ${RS.lost} defeat in the league. Hibs: ${HS.won}, ${HS.drawn}, ${HS.lost}.</div></div>`;
        const picked = {
          numbers: minutesCard() + detail,
          players: scorers + teamNews(),
          history: eras + tableCard(),
        }[p.pick];
        const wild = {
          numbers: `<div class="card dash"><div class="k">+1 · The history of this fixture</div><div class="h" style="font-size:15px">${M.h2hTotals.w} Rangers wins in ${M.h2hTotals.n} meetings since ${M.h2hTotals.since.slice(0, 4)}</div><div class="sub">Latest: Hibs 1–2 Rangers, Easter Road, ${fmtDate('2026-12-07')}. Something different, to see if you like history too.</div></div>`,
          players: `<div class="card dash"><div class="k">+1 · The history of this fixture</div><div class="h" style="font-size:15px">Rangers' biggest win over Hibs since 2005: ${score(bigWin)}</div><div class="sub">At Ibrox, ${fmtDate(bigWin.date)}. Something different, to see if you like history too.</div></div>`,
          history: `<div class="card dash"><div class="k">+1 · Your player</div><div class="pl sm" style="margin-top:6px"><img src="${photo(p.fav)}" alt=""><div><b>${favP(p).name}</b><div class="sub">${favP(p).goals} goals, ${favP(p).tackles} tackles this season. Something different, to see if you like the players too.</div></div></div></div>`,
        }[p.pick];
        return `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">${togo(1, p)}<div class="kb">Picked for you</div>${picked}${wild}</div>${backFoot()}`;
      } },

    { ch: 'md1', title: 'Built on you, then the fan pulse', tags: ['real', 'fake'],
      note: '"Built on you" starts from the fan\'s own call on Matchday-2 and adds a fact they have not seen yet, from real data. Then two taps for the fan pulse. Calls stay on Matchday-2.',
      club: 'Pulse questions', logged: 'Confidence, what they look forward to',
      render: (p) => {
        const gas = PS(37337029);
        const built = {
          calum: `<div class="card blue"><div class="k">Your call · 2–1, Naderi first</div><div class="h" style="font-size:20px">${naderi.pens} of Naderi's ${naderi.goals} league goals were penalties</div><div class="sub">Rangers have scored ${RS.pens[0]} of ${RS.pens[1]} league penalties this season. Both of his goals at Easter Road six days ago came from the spot.</div></div>`,
          aileen: `<div class="card blue"><div class="k">Your call · 2–0, Gassama first</div><div class="h" style="font-size:20px">Gassama is due one: ${gas.goals} league goal from ${gas.xg} expected</div><div class="sub">For 2–0, Rangers need a clean sheet. Hibs have failed to score in ${HS.noGoal} of their ${HS.won + HS.drawn + HS.lost} league games.</div></div>`,
          jim: `<div class="card blue"><div class="k">Your call · 1–1</div><div class="h" style="font-size:20px">Rangers and Hibs have drawn 1–1 ${['no', 'once', 'twice', 'three', 'four', 'five', 'six'][ones.length] || ones.length}${ones.length > 2 ? ' times' : ''} since 2005</div><div class="sub">The last one: ${score(ones[0])}, ${fmtDate(ones[0].date)}. In a final, 1–1 means extra time, then maybe penalties.</div></div>`,
        }[p.id];
        return `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body"><div class="kb">Built on you</div>${built}
        <div class="kb">Fan pulse</div><div class="card"><div class="h" style="font-size:16px;margin-top:0">Confident about tomorrow?</div><div class="scale" data-single>${[1, 2, 3, 4, 5].map((n) => `<span class="${n === p.confidence ? 'on' : ''}">${n}</span>`).join('')}</div><div class="slider-l" style="margin-top:4px"><span>Nervy</span><span>Confident</span></div></div>
        <div class="card"><div class="h" style="font-size:16px;margin-top:0">Most looking forward to?</div>${chips(['The players', 'The atmosphere', 'The tactical battle', 'Behind the scenes'], p.looking)}</div></div>${backFoot()}`;
      } },

    { ch: 'md1', title: '"Before kick-off", then how MyGers feel', tags: ['fake'],
      note: 'One optional tap shapes their matchday morning. "How MyGers feel" and "How MyGers called it" only show once 10 fans have answered, and never show one fan\'s answer. The totals here are made up.',
      club: 'Minimum answers before totals show', logged: 'Before kick-off answer',
      render: (p) => `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">
        <div class="card"><div class="h" style="font-size:16px;margin-top:0">Before kick-off tomorrow I'll...</div><div class="sub" style="margin-bottom:8px">Optional</div>${chips(['Wear the strip', 'Have a pre-match pint', 'Eat at the ground', 'Watch the build-up show', 'Travel in'], p.before)}</div>
        <div class="card"><div class="k">How MyGers feel · 19 answers <span class="example">made up</span></div>
        <div class="hbar"><span>Confident (4–5)</span><div class="t"><i style="width:63%"></i></div><b>63%</b></div><div class="hbar"><span>In between (3)</span><div class="t"><i style="width:26%"></i></div><b>26%</b></div><div class="hbar"><span>Nervy (1–2)</span><div class="t"><i style="width:11%"></i></div><b>11%</b></div></div>
        <div class="card"><div class="k">How MyGers called it</div><div class="row2"><span>Most picked</span><b>2–1 · Naderi first</b></div><div class="row2"><span>Your call</span><b>${p.call[0]}–${p.call[1]} · ${firstLabel(p)}</b></div></div></div>${backFoot()}` },

    { ch: 'md', title: 'Matchday: "Your Sunday" first', tags: ['fake', 'club'],
      note: 'Matchday opens with the fan\'s own plan from Matchday-2 and a one-tap "still on?". Kick-off in the fan\'s time zone. Then 2–3 behind-the-scenes clips the club films (placeholders here).',
      club: 'Kick-off and venue from the match calendar; 4–5 clips per match', logged: 'Still on, changed, played, watched to the end',
      render: (p) => `${pageHead('Matchday · Access', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">
        <div class="togo big"><span class="n">MATCHDAY</span><div class="m"><b>Rangers v Hibs</b>Cup final · today ${p.tz === 'UK' ? '15:00' : '10:00'}</div></div>
        <div class="card"><div class="k">Your Sunday</div><div class="row2"><span>Where</span><b>${p.plans.where}</b></div><div class="row2"><span>With</span><b>${p.plans.with}</b></div><div class="row2"><span>Kick-off</span><b>${kickFor(p)}</b></div></div>
        <div class="chips"><button class="chip on">Still on</button><button class="chip" data-goto="14">Change something</button></div>
        ${p.id === 'calum' ? `<div class="card blue"><div class="k" style="display:flex;gap:6px;align-items:center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> Pint on the south side</div><div class="h" style="font-size:20px">Leave by 14:15 for kick-off</div><div class="sub">Gates open 13:30</div></div>` : `<div class="card blue"><div class="k" style="display:flex;gap:6px;align-items:center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg> The build-up show</div><div class="h" style="font-size:20px">Starts ${p.tz === 'UK' ? '14:00' : '09:00 your time'}</div><div class="sub">Live on Premier Sports</div></div>`}
        <div class="video photo" style="--bg:url(img/photos/stadium.jpg)"><span class="ph">DUMMY CLIP</span><span class="play">${play}</span><b>The squad leaves Ibrox for Hampden</b><small>Filmed this morning · 0:35</small></div></div>${backFoot()}` },

    { ch: 'md', title: 'A message from their legend', tags: ['club'],
      note: 'The legend the fan picked in onboarding. Legends record real clips at the stadium, briefed and comfortable with what they say; nothing is AI-made. This is a placeholder.',
      club: 'Legends and their clips', logged: 'Played, watched to the end',
      render: (p) => `${pageHead('Matchday · Access', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">
        <div class="togo big"><span class="n">MATCHDAY</span><div class="m"><b>Rangers v Hibs</b>Cup final · today ${p.tz === 'UK' ? '15:00' : '10:00'}</div></div>
        <div class="legend-intro"><small>JUST FOR YOU, ${p.name.toUpperCase()}</small><b>${p.legendFull} has a message for you</b><span>Your all-time legend, on the morning of the final.</span></div>
        <div class="realnote"><i class="gav sm"></i><span>A wee word from me: I'm the AI round here, but this is the real thing. ${p.legendFull} recorded it himself, just for fans like you. Enjoy, ${p.name}.</span></div>
        <div class="video photo" style="min-height:270px;--bg:url(img/photos/${p.legend.toLowerCase()}-hero.jpg)"><span class="ph">DUMMY CLIP</span><span class="play">${play}</span><b>Over to you, ${p.legend}</b><small>0:30 · real recording, placeholder here</small></div></div>${backFoot()}` },

    { ch: 'after', title: 'The next morning: match cards on top', tags: ['real', 'fake'],
      note: 'Nothing arrives on match night. The next morning the fan sees up to 2 match cards, matched to how deep they go, with Gers waiting below. The match has not been played yet, so this result is an example.',
      club: 'Result and match events', logged: 'Opened, cards read, full report tapped',
      render: (p) => {
        const story = `<div class="card"><div class="kb">Match story <span class="example">example result</span></div>
          <div class="tl"><div class="ln"></div>${RESULT.goals.map((g) => `<div class="ev" style="left:${(g.m / 95) * 100}%"><span>${g.m}'</span><i class="${g.us ? '' : 'opp'}">G</i></div>`).join('')}</div>
          <div class="h">Rangers ${RESULT.rangers}–${RESULT.opp} Hibs · cup winners</div><div class="sub">Naderi 23', Boyle 58', Gassama 81'</div><div class="why">${callVerdict(p)}</div></div>`;
        const deep = {
          calum: `<div class="card"><div class="kb">Who was on top <span class="example">example</span></div><div class="stats"><div><b>1.9 v 1.1</b>xG</div><div><b>18 v 9</b>Shots</div><div><b>58%</b>Possession</div></div><div class="sub" style="margin-top:8px">The late goal fits the pattern: ${R.scoringMinutes['75-90']} of Rangers' ${R.goals} league goals before today came after 75 minutes.</div></div>`,
          aileen: `<div class="card"><div class="kb">Your player <span class="example">example</span></div><div class="pl" style="margin-top:6px"><img src="${photo(37337029)}" alt=""><div><div class="h" style="margin:0">Djeidi Gassama</div><div class="sub">Scored the winner · rated 8.0</div></div></div><div class="stats"><div><b>1</b>Goal</div><div><b>3</b>Key passes</div><div><b>4</b>Dribbles</div></div></div>`,
          jim: `<div class="card"><div class="kb">Where this one sits <span class="example">example</span></div>
            <div class="h" style="font-size:17px">Rangers' ${M.h2hTotals.w + 1}${['th','st','nd','rd'][((M.h2hTotals.w + 1) % 100 > 10 && (M.h2hTotals.w + 1) % 100 < 14) ? 0 : Math.min((M.h2hTotals.w + 1) % 10, 4) % 4] || 'th'} win over Hibs since 2005</div>
            <div class="row2"><span>Last cup final v Hibs</span><b>Hibs 3–2 · 2016 Scottish Cup</b></div>
            <div class="row2"><span>Two wins in a week</span><b>Easter Road 2–1, Hampden 2–1</b></div>
            <div class="row2"><span>All meetings since 2005</span><b>W${M.h2hTotals.w + 1} D${M.h2hTotals.d} L${M.h2hTotals.l}</b></div>
            <div class="sub" style="margin-top:6px">Ten years on from that Hampden final, the cup goes the other way.</div></div>`,
        }[p.id];
        return `${pageHead('After the final, Rangers 2–1 Hibs · Mon 14 Dec', 'Match summary')}<div class="body">${story}${deep}
          <div class="card" style="border:2px solid #0032A0" data-next><div class="pl sm"><i class="gav"></i><div><b>Got two minutes for feedback?</b><div class="sub">Tell Gers how your countdown went</div></div></div></div></div>${backFoot()}`;
      } },

    { ch: 'after', title: 'Feedback with Gers: five questions, nothing else', tags: ['fake'],
      note: 'The feedback agent collects feedback and nothing else. Off-topic questions (tickets, points, fixtures) get the club\'s line and link, then Gers returns to the question. Four safety layers sit behind it, and a plain form if Gers is down.',
      club: 'Refusal lines and where to send fans, helplines', logged: 'Every answer, off-topic flags',
      render: (p) => `${pageHead('After the cup final · Mon 14 Dec', 'Chat with Gers', true)}<div class="body"><div class="daypill">Mon 14 Dec</div>
        ${bub(`Morning ${p.name}! ${RESULT.rangers}–${RESULT.opp}, and the cup's ours${p.call[0] === 2 && p.call[1] === 1 ? ', and you called it' : ''}. Got two minutes? I'd love to hear how your cup final countdown felt.`)}
        ${bub('First one: which day did you enjoy most?')}${me(p.id === 'jim' ? 'Matchday-1, the old results' : 'Matchday')}
        ${bub('What made it the best one?')}${me({ calum: 'The McCoist message was class. Didn\'t expect that', aileen: 'Seeing Gassama\'s numbers before the game, then he scored!', jim: 'Seeing the old results against Hibs. More of that' }[p.id])}
        ${bub('Magic. And was there anything you skipped, or would cut?')}
        ${p.id === 'calum' ? me('Can I get tickets for the Hearts game through this?') + `<div class="bub refuse"><div class="who"><i class="gav sm"></i>Gers <span>· feedback</span></div>I can't help with tickets here. The club ticket office can: <a href="#">[club ticket office link]</a></div>` + bub('Back to your countdown: anything you skipped, or would cut?') + me('The prep game was a bit long') : me({ aileen: 'Nothing, but a 10am kick-off is early here!', jim: 'The quick game was hard on my eyes. Bigger writing?' }[p.id])}
        </div>${ansFoot()}` },

    { ch: 'after', title: 'The close, and the next countdown', tags: ['real', 'fake'],
      note: 'About 12 messages at most. The chat locks after the close; the fan can read it back any time. The next countdown date comes from the club\'s calendar: Rangers v Hearts at Ibrox, Sun 20 Dec.',
      club: 'Next fixture from the calendar', logged: 'Finished',
      render: (p) => `${pageHead('After the cup final · Mon 14 Dec', 'Chat with Gers', true)}<div class="body" style="justify-content:flex-end">
        ${bub("Got it. Last one: anything you'd tell the club about this countdown?")}${me({ calum: 'Keep the legend videos coming', aileen: 'More from the players please, and a Toronto shout-out!', jim: 'Lovely idea. My grandson set it up for me' }[p.id])}
        ${bub(`Thanks ${p.name}, that's everything. I'll pass it on. Your Hearts countdown opens Fri 18 Dec, ${p.opens}.`)}
        <div class="lock"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> This chat is closed. You can read it back any time.</div>
        <div class="card"><div class="k">Next match</div><div class="match" style="margin-top:6px"><img src="${crest(62)}" alt=""><div style="flex:1"><div class="h" style="margin:0">Rangers v Hearts</div><div class="sub">Sun 20 Dec · 14:30 · Ibrox Stadium</div></div><img src="img/crests/314.png" alt="Hearts crest"></div></div></div>${ansFoot('Chat closed')}` },
  ];

  /* ---------- state and drawing ---------- */
  const state = { persona: 'calum', step: 0, sub: null };
  const subHead = (small, title) => `<div class="ph-h bar"><button class="sback" data-unsub aria-label="Back">${backIc}</button><div class="t"><small>${small}</small><b>${title}</b></div></div>`;
  const SUBS = {
    squad: (p) => `${subHead('Getting to know you', 'The Rangers squad')}<div class="body"><div class="sub">Pick anyone in the current squad. ${X.squad.length} players.</div>
      <div class="squad" data-single>${X.squad.map((x) => `<button class="sq ${x.id === p.fav ? 'on' : ''}"><img src="${photo(x.id)}" alt=""><b>${x.name.split(' ').slice(-1)[0]}</b><small>#${x.num ?? '–'} · ${x.pos}</small></button>`).join('')}</div>
      <button class="btn" data-unsub>Done</button></div>`,
    numbers: (p) => `${subHead('Matchday-2 · See it all', 'Rangers v Hibs in numbers')}<div class="body">${numbersCard()}
      <div class="card"><div class="k">The season so far</div><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:6px"><span class="kb">Rangers</span><span class="k">Hibs</span></div>
      ${cmp('League position', RT.pos, HT.pos, 70)}${cmp('Points', RT.pts, HT.pts)}${cmp('Wins', RS.won, HS.won)}${cmp('Goals scored', RT.gf, HT.gf)}${cmp('Goals conceded', RT.ga, HT.ga)}${cmp('Expected goals (xG)', R.xg, H.xg)}${cmp('Clean sheets', R.cleanSheets, H.cleanSheets)}</div>
      <div class="card"><div class="k">Recent form, league</div><div class="row2"><span>Rangers</span>${form(M.recent[62].slice(0, 5).map((x) => x.r))}</div><div class="row2"><span>Hibs</span>${form(M.recent.opp.slice(0, 5).map((x) => x.r))}</div></div></div>`,
    player: (p) => {
      const x = favP(p), s = PS(p.fav), q = SQ[p.fav] || {};
      return `${subHead('Matchday-2 · See it all', x.name)}<div class="body">${playerCard(p.fav, 'Your favourite player')}
      <div class="card"><div class="k">The full season, league</div><div class="stats"><div><b>${s.apps}</b>Games</div><div><b>${s.mins}</b>Minutes</div><div><b>${s.shots}</b>Shots</div><div><b>${s.onTarget}</b>On target</div><div><b>${s.bigChances}</b>Big chances made</div><div><b>${s.duels}</b>Duels won</div><div><b>${s.interceptions}</b>Interceptions</div><div><b>${s.passes}</b>Passes</div><div><b>${s.best}</b>Best rating</div></div></div>
      <div class="card"><div class="k">About him</div><div class="row2"><span>Position</span><b>${q.pos || x.pos}</b></div><div class="row2"><span>Shirt</span><b>#${x.num}</b></div><div class="row2"><span>Nationality</span><b>${q.nat || ''}</b></div></div>
      <div class="card"><div class="k">Hibs' danger man</div><div class="pl sm" style="margin-top:6px"><img src="${photo(boyle.pid)}" alt=""><div><b>${boyle.player}</b><div class="sub">${boyle.goals} league goals, joint top for Hibs</div></div></div></div></div>`;
    },
    history: (p) => `${subHead('Matchday-2 · See it all', 'Rangers v Hibs since 2005')}<div class="body">${historyCard()}
      <div class="card"><div class="k">Home and away</div><div class="row2"><span>Rangers at home · ${homeRec.n}</span><b>W${homeRec.w} D${homeRec.d} L${homeRec.l}</b></div><div class="row2"><span>Rangers away · ${awayRec.n}</span><b>W${awayRec.w} D${awayRec.d} L${awayRec.l}</b></div><div class="row2"><span>Goals</span><b>Rangers ${goalsFor}, Hibs ${goalsAg}</b></div></div>
      <div class="card"><div class="k">The last ten meetings</div>${A.slice(0, 10).map((x) => `<div class="row2"><span>${fmtDate(x.date)}${x.comp === 'Premiership' ? '' : ' · ' + x.comp}</span><b>${score(x)}</b></div>`).join('')}</div>
      <div class="sub">League, Scottish Cup and play-off meetings since 2005.</div></div>`,
  };
  const fromHash = () => {
    const [pp, ss] = location.hash.replace('#', '').split('/');
    if (PERSONAS[pp]) state.persona = pp;
    const n = Number(ss);
    if (n >= 1 && n <= STEPS.length) state.step = n - 1;
  };
  const toHash = () => history.replaceState(null, '', `#${state.persona}/${state.step + 1}`);

  function drawSide() {
    $('#personas').innerHTML = ORDER.map((k) => {
      const p = PERSONAS[k];
      return `<button class="persona ${k === state.persona ? 'on' : ''}" data-persona="${k}"><span class="av">${p.init}</span><span><b>${p.name}, ${p.age} · ${p.where}</b><small>${p.type}</small></span></button>`;
    }).join('');
    let html = '', last = '';
    STEPS.forEach((s, i) => {
      if (s.ch !== last) { html += `<div class="chap">${CH[s.ch]}<span>${CHDATE[s.ch]}</span></div>`; last = s.ch; }
      html += `<button class="step ${i === state.step ? 'on' : ''}" data-step="${i}">${i + 1}. ${s.title}</button>`;
    });
    $('#chapters').innerHTML = html;
  }
  function drawNote() {
    const s = STEPS[state.step], p = PERSONAS[state.persona];
    const tagTxt = { real: 'Real match data', fake: 'Made-up fan', club: 'Club content placeholder' };
    $('#note').innerHTML = `<div class="when">${CH[s.ch]} · ${CHDATE[s.ch]} · ${p.name}</div><h2>${s.title}</h2><p>${s.note}</p>
      ${s.tags.map((x) => `<span class="tag ${x}">${tagTxt[x]}</span>`).join('')}
      <dl><dt>Club setting</dt><dd>${s.club}</dd><dt>Logged</dt><dd>${s.logged}</dd><dt>Match data</dt><dd>Premier Sports Cup final, Rangers v Hibs, Sun 13 Dec, 15:00 UK, Hampden Park. Table, form, squads, player numbers, injuries and head-to-heads are real, as of ${fmtDate(M.pulledAt)}.</dd></dl>`;
  }
  function draw() {
    const s = STEPS[state.step], p = PERSONAS[state.persona];
    $('#phone').innerHTML = state.sub ? SUBS[state.sub](p) : s.render(p);
    $('#count').textContent = `${state.step + 1} / ${STEPS.length}`;
    $('#prev').disabled = state.step === 0;
    $('#next').textContent = 'Next';
    $('#next').disabled = state.step === STEPS.length - 1 && !state.sub;
    drawSide(); drawNote(); toHash();
    const b = $('#phone .body'); if (b) b.scrollTop = 0;
  }
  const go = (n) => { state.sub = null; state.step = Math.max(0, Math.min(STEPS.length - 1, n)); draw(); };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-persona],[data-step],#prev,#next,[data-next],[data-prev],[data-sub],[data-unsub],[data-goto],[data-qnext],.chip,.pcard,.legend,.scale span,.opt,.sq');
    if (!el) return;
    if (el.dataset.persona) { state.persona = el.dataset.persona; state.sub = null; draw(); return; }
    if (el.dataset.sub) { state.sub = el.dataset.sub; draw(); return; }
    if (el.hasAttribute('data-unsub')) { state.sub = null; draw(); return; }
    if (el.dataset.goto) { go(Number(el.dataset.goto)); return; }
    if (el.hasAttribute('data-qnext')) { const c = el.closest('.qcard'), n = c.nextElementSibling; if (n && n.classList.contains('qcard')) { n.hidden = false; n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } el.parentElement.remove(); return; }
    if (el.dataset.step) { menu(false); go(Number(el.dataset.step)); return; }
    if (el.id === 'prev' || el.hasAttribute('data-prev')) { if (state.sub) { state.sub = null; draw(); return; } go(state.step - 1); return; }
    if (el.id === 'next' || el.hasAttribute('data-next')) { go(state.step + 1); return; }
    if (el.classList.contains('opt')) {
      const box = el.parentElement, right = Number(box.dataset.quiz);
      box.querySelectorAll('.opt').forEach((o, i) => { o.classList.toggle('right', i === right); o.classList.toggle('wrong', o === el && i !== right); });
      const res = box.parentElement.querySelector('.quiz-res');
      if (res) { res.style.display = 'block'; if (Number(el.dataset.ans) !== right) res.querySelector('b').style.color = '#0f1b2d'; }
      return;
    }
    const group = el.parentElement;
    if (group && group.hasAttribute('data-multi')) { el.classList.toggle('on'); return; }
    if (group && group.hasAttribute('data-single')) { group.querySelectorAll('.on').forEach((o) => o.classList.remove('on')); el.classList.add('on'); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'c' || e.key === 'C') { menu(!document.body.classList.contains('menu')); return; } if (e.key === 'Escape') menu(false); if (e.key === 'ArrowRight') go(state.step + 1); if (e.key === 'ArrowLeft') go(state.step - 1); });
  const fit = () => $('#stage').style.setProperty('--fit', Math.min(window.innerWidth / 1440, window.innerHeight / 900));
  window.addEventListener('resize', fit); fit();
  const menu = (on) => document.body.classList.toggle('menu', on);
  $('#chandle').addEventListener('click', () => menu(!document.body.classList.contains('menu')));
  $('#chscrim').addEventListener('click', () => menu(false));
  fromHash(); draw();
})();
