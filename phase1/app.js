/* MyGers Matchday Countdown, phase 1 preview.
   Match data is real (data.js, from Sportmonks). Fans, their answers, results after the match
   and every club number are made up for the demo. */
(function () {
  const M = window.MATCH, R = M.rangers, H = M.opp, P = M.players, OID = M.fixture.oppId;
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
  const bub = (t, tag = 'feedback') => `<div class="bub"><div class="who"><i class="gav sm"></i>Gers <span>· ${tag}</span></div>${t}</div>`;
  const me = (t) => `<div class="me">${t}</div>`;
  const dots = (n, of = 6) => `<div class="dots">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
  const chips = (items, on, attr = 'data-single') => `<div class="chips" ${attr}>${items.map((c) => `<button class="chip ${[].concat(on).includes(c) ? 'on' : ''}">${c}</button>`).join('')}</div>`;
  const h2hLast5 = M.h2h.slice(0, 5);
  const t = (id) => M.table.find((r) => r.id === id);
  const RT = t(62), HT = t(OID);
  const last5Wins = h2hLast5.filter((x) => x.r === 'W').length;
  const lastDraw = M.h2h.find((x) => x.r === 'D');
  const boyle = M.oppTop[0];

  /* ---------- the three made-up fans ---------- */
  const PERSONAS = {
    calum: {
      id: 'calum', name: 'Calum', init: 'C', age: 34, where: 'Glasgow', tz: 'UK', type: 'Ibrox regular · into the analytics',
      email: 'c.m*****@example.com', number: 'RFC-0417-2093', follow: 'At Ibrox', interests: ['Form and stats', 'Tactics'],
      depth: 2, legend: 'McCoist', legendFull: 'Ally McCoist', fav: 37538366, opens: '07:30', pick: 'numbers',
      call: [2, 1], first: 'Naderi', plans: { where: 'Hampden', with: 'Dad, Jamie and Ross', before: 'A pint on the south side, about 13:00' },
      kickoff: '15:00', kickLabel: 'Hampden', before: 'Pre-match pint', confidence: 4, looking: 'The tactical battle',
    },
    aileen: {
      id: 'aileen', name: 'Aileen', init: 'A', age: 41, where: 'Toronto', tz: 'Toronto', type: 'Watches from abroad · all about the players',
      email: 'a.b*****@example.com', number: 'RFC-2210-5841', follow: 'From abroad', interests: ['The players', 'Inside the club'],
      depth: 1, legend: 'Laudrup', legendFull: 'Brian Laudrup', fav: 37337029, opens: '07:00', pick: 'players',
      call: [2, 0], first: 'Gassama', plans: { where: 'A bar on Queen St W, Toronto', with: 'The Toronto supporters club', before: 'Build-up show first' },
      kickoff: '10:00', kickLabel: 'Toronto time', before: 'Build-up show', confidence: 5, looking: 'The players',
    },
    jim: {
      id: 'jim', name: 'Jim', init: 'J', age: 67, where: 'Paisley', tz: 'UK', type: 'Watches at home · loves the history',
      email: 'j.r*****@example.com', number: 'RFC-0088-1176', follow: 'On TV at home', interests: ['Fixture history', 'Inside the club'],
      depth: 0, legend: 'McGregor', legendFull: 'Allan McGregor', fav: 2158212, opens: '09:00', pick: 'history',
      call: [1, 1], first: 'Not sure yet', plans: { where: 'At home, on Premier Sports', with: 'My wife, and the grandson on the phone', before: 'Prefer not to share' },
      kickoff: '15:00', kickLabel: 'on Premier Sports', before: 'Build-up show', confidence: 3, looking: 'The atmosphere',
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
  const firstLabel = (p) => (p.first === 'Not sure yet' ? 'not sure yet' : p.first);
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
    <div class="sub" style="margin-top:10px">${T.n} league meetings in the data. Closer lately: Rangers won ${last5Wins} of the last 5.</div>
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
  const teamNews = () => `<div class="card"><div class="k">Team news · out injured</div><div class="row2"><span>Rangers</span><b>${R.out.join(', ')}</b></div><div class="row2"><span>Hibs</span><b>${H.out.slice(0, 5).join(', ')}</b></div><div class="sub" style="margin-top:6px">From the data provider's injury list. Line-ups come about an hour before kick-off.</div></div>`;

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
        <div class="field">Email<div class="box">${p.email}</div></div>
        <div class="field">Rangers number<div class="box">${p.number}</div></div>
        <div class="sub">It's on your MyGers card and in your invite email.</div>
        <div class="card soft"><div class="k">Step 2</div><div class="h" style="font-size:15px">Enter the 6-digit code we sent to ${p.email}</div><div class="code" style="margin-top:10px"><span>4</span><span>8</span><span>1</span><span>0</span><span>2</span><span>7</span></div></div>
        <button class="btn" data-next>Sign in</button>
        <div class="lock" style="margin-top:auto">Only invited MyGers members can sign in.</div></div>` },

    { ch: 'in', title: 'Meeting Gers for the first time', tags: ['fake'],
      note: 'A proper hello. Gers says who it is and what it will do, and that it is an AI in beta that can get things wrong. Fans can skip anything.',
      club: 'The agent\'s name and voice, the AI line', logged: 'Welcome seen',
      render: (p) => `<div class="body" style="padding-top:16px"><div class="welcome"><small>YOU'RE IN, ${p.name.toUpperCase()}</small><b>Welcome to MyGers</b></div>
        <div class="h" style="font-size:20px">I'm Gers. Good to meet you.</div>
        <div class="say" style="font-size:15px">I'll be with you before every match: getting you ready two days out, picking what you'll want to see, and asking how it went after the final whistle.</div>
        <div class="say" style="font-size:15px">First, I'd like to get to know you a bit, so every countdown feels like yours. Tap, type, or skip anything you'd rather not say.</div>
        <div class="ai-note">Heads up: I'm an AI, still in beta. I'm trying my best, but I might get the odd thing wrong.</div>
        <button class="btn" data-next style="margin-top:auto">Nice to meet you, Gers</button></div>` },

    { ch: 'in', title: 'Onboarding: how they follow a match', tags: ['fake'],
      note: 'One question at a time. Picture cards, or the fan types. Each fan gets their own path through about six questions.',
      club: 'The question set', logged: 'Each answer, saved to the fan\'s profile',
      render: (p) => {
        const opts = [['At Ibrox', 'Home games', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="9" rx="9" ry="4"/><path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9"/><ellipse cx="12" cy="9" rx="4" ry="1.6"/></svg>'], ['In the pub', 'With mates', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3h8l-1 9a3 3 0 0 1-6 0z"/><path d="M12 15v6M9 21h6"/></svg>'], ['On TV at home', 'Or Rangers TV', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg>'], ['From abroad', 'However I can', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>']];
        return `${gersHead('Getting to know you', 1)}<div class="body"><div class="say">Let's start easy.</div><div class="ask">How do you usually follow a Rangers match?</div>
        <div class="pick" data-single>${opts.map(([a, b, i]) => `<button class="pcard ${p.follow === a ? 'on' : ''}" data-next-soft><span class="ic">${i}</span><b>${a}</b>${b}</button>`).join('')}</div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Onboarding: what they look at, and how deep', tags: ['fake'],
      note: 'The next question depends on the last answer. The slider sets how much detail the match analysis shows this fan. Fans only ever see plain words, never a "level".',
      club: 'Interest tags, which content is tagged to which interest', logged: 'Interests, detail level',
      render: (p) => {
        const pos = [0, 50, 100][p.depth];
        return `${gersHead('Getting to know you', 3)}<div class="body"><div class="say">${p.follow === 'At Ibrox' ? 'Ibrox regular, brilliant.' : p.follow === 'From abroad' ? 'Following from far away. Respect.' : 'The best seat in the house, sometimes.'}</div>
        <div class="ask">Before a match, what do you look at first?</div><div class="hint">Pick up to 2</div>
        ${chips(['Form and stats', 'Team news', 'Fixture history', 'Inside the club', 'The players', 'Tactics'], p.interests, 'data-multi')}
        <div class="say" style="margin-top:6px">${p.depth === 2 ? 'Into the analytics. Noted.' : 'Got it.'}</div>
        <div class="ask">How deep do you go with the numbers?</div><div class="hint">Slide it, you can change it later</div>
        <div class="slider"><div class="rail"></div><div class="fill" style="width:${pos}%"></div><div class="knob" style="left:${pos}%"></div></div>
        <div class="slider-l">${depthNames.map((d, i) => `<span class="${i === p.depth ? 'on' : ''}">${d}</span>`).join('')}</div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Onboarding: their legend and their player', tags: ['real', 'fake'],
      note: 'The legend picks whose message the fan gets on matchday. The favourite player comes from the current squad (real photos and numbers from the data provider) and is followed all season.',
      club: 'The legends who have agreed to record, the squad from the data provider', logged: 'Legend, favourite player',
      render: (p) => {
        const legends = ['McCoist', 'Laudrup', 'McGregor'];
        const squad = [37538366, 37337029, 2158212];
        return `${gersHead('Getting to know you', 6)}<div class="body"><div class="say">Last two, the fun ones.</div><div class="ask">Who's your all-time Rangers legend?</div><div class="hint">Go on, everyone has one</div>
        <div class="legends" data-single>${legends.map((l) => `<button class="legend ${p.legend === l ? 'on' : ''}" style="background-image:url(img/photos/${l.toLowerCase()}-face.jpg)"><span>${l}</span></button>`).join('')}</div>
        <div class="say">Good shout.</div><div class="ask">And right now, your favourite in the squad?</div><div class="hint">I'll follow them for you all season</div>
        <div class="chips" data-single>${squad.map((id) => `<button class="chip ${p.fav === id ? 'on' : ''}" style="padding-left:4px"><img src="${photo(id)}" alt="" style="width:32px;height:32px;border-radius:16px;background:#e9edf4">${P[id].name.split(' ').slice(-1)[0]}</button>`).join('')}<button class="chip">See the whole squad</button></div></div>${gersFoot(false)}`;
      } },

    { ch: 'in', title: 'Home before the countdown', tags: ['real', 'fake'],
      note: 'The next match from the club\'s calendar, three day tiles, and when the next day opens in the fan\'s own time. A Gers button sits on every home screen.',
      club: 'Match calendar; each fan picks the time their day opens', logged: 'Opens',
      render: (p) => `${pageHead('MyGers', 'Hi ' + p.name)}<div class="body">${nextMatch()}
        <div class="days"><div class="day"><b>Matchday-2</b><span class="s">Prep<br>Opens Fri ${p.opens}</span></div><div class="day"><b>Matchday-1</b><span class="s">Preview<br>Sat ${p.opens}</span></div><div class="day"><b>Matchday</b><span class="s">Access<br>Sun ${p.opens}</span></div></div>
        <div class="card blue"><div class="k">Starts in 1 day 21 hrs</div><div class="h" style="font-size:20px">Your countdown to the final opens Friday at ${p.opens}</div><div class="sub">The time you picked (${p.tz === 'UK' ? 'UK' : 'Toronto'}). Change it any time.</div></div>
        <div class="home-foot"><button class="inv" data-next>Invite · 2 left</button><i class="fab"></i></div></div>` },

    { ch: 'in', title: 'Invite a friend', tags: ['fake'],
      note: 'Fans invite friends from home, any time. The friend must be a MyGers member: the invite is checked against the club\'s member list on the server.',
      club: 'Invite limits: 2 per employee in Phase 1, 5 per member in Phase 2', logged: 'Invites sent and used',
      render: (p) => `${pageHead('Invite a friend', '2 invites left')}<div class="body"><div class="say" style="font-size:14.5px">Your friend must be a MyGers member. They'll get an email from the club and sign in with their own Rangers number.</div>
        <div class="field">Friend's email<div class="box" style="color:#8a93a3">friend@example.com</div></div><button class="btn" data-next>Send invite</button>
        <div class="card"><div class="k">Your invites</div><div class="list"><div class="it"><span class="num g">1</span><div><b style="font-size:14px">Not used yet</b><div class="sub">You have 2 in Phase 1</div></div></div><div class="it"><span class="num g">2</span><div><b style="font-size:14px">Not used yet</b></div></div></div></div>
        <div class="lock" style="margin-top:auto">Not a member? We can't invite them yet.</div></div>` },

    { ch: 'md2', title: 'Home, Matchday-2 open', tags: ['real', 'fake'],
      note: 'Friday, at the time the fan picked. One conversation with Gers: their call, a pick made for them, a quick game, their plans. About 5 to 7 minutes.',
      club: 'Pieces tagged by interest', logged: 'Opens, what was picked and why',
      render: (p) => `${pageHead('MyGers', 'Hi ' + p.name)}<div class="body">${nextMatch()}
        <div class="days"><div class="day open"><b>Matchday-2</b><span class="s">Prep · open now</span></div><div class="day"><b>Matchday-1</b><span class="s">Preview<br>Sat ${p.opens}</span></div><div class="day"><b>Matchday</b><span class="s">Access<br>Sun ${p.opens}</span></div></div>
        <div class="card"><div class="k">Today</div><div class="list">
        <div class="it"><i class="gav"></i><div><b style="font-size:14px">Your call on Sunday</b><div class="sub">Score and first scorer, with Gers</div></div></div>
        <div class="it"><span class="num">2</span><div><b style="font-size:14px">${{ numbers: 'Rangers v Hibs in numbers', players: `${favP(p).name}, your player`, history: 'Rangers v Hibs: the history' }[p.pick]}</b><div class="sub">Picked for you: ${{ numbers: "you're into analytics", players: "you're all about the players", history: 'you love the history' }[p.pick]}</div></div></div>
        <div class="it"><span class="num">3</span><div><b style="font-size:14px">A quick game, then your plans</b><div class="sub">About 5–7 minutes in all</div></div></div></div></div>
        <button class="btn" data-next>Start with Gers</button></div>` },

    { ch: 'md2', title: 'The club\'s kick-off video, inside the chat', tags: ['club'],
      note: 'Matchday-2 opens with a short video from a club figure (a player, coach or legend). Real footage the club films, never AI. Here it is a placeholder. It ends with a call to play.',
      club: 'One kick-off video per match', logged: 'Played, watched to the end, skipped',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 1)}<div class="body">${togo(2, p)}
        <div class="ask" style="margin-top:4px;font-size:20px">Morning ${p.name}! Two sleeps till the final.</div>
        <div class="say">Your countdown kicks off with a message from <b>[club figure]</b>.</div>
        <div class="video"><span class="ph">VIDEO PLACEHOLDER</span><span class="play">${play}</span><b>Your Matchday-2 kick-off</b><small>[Club figure] · about 0:45 · real club footage</small></div>
        <div class="chips"><button class="chip on" data-next>Let's play</button><button class="chip">Watch later</button></div></div>${gersFoot()}` },

    { ch: 'md2', title: 'Their call: score and first scorer', tags: ['real', 'fake'],
      note: 'A free prediction: score and first scorer. The scorer chips are the real current squad. No odds, no stakes. "Not sure yet" counts as an answer.',
      club: 'Squad from the data provider', logged: 'The call and the first scorer',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 2)}<div class="body">${togo(2, p)}
        <div class="say">Game on. It starts with your call.</div><div class="ask">How does Sunday finish?</div>
        <div class="card score"><div><img src="${crest(62)}" class="crestimg" alt=""> Rangers<div class="box">${p.call[0]}</div></div><span style="color:#9aa3b2">–</span><div><img src="${crest(OID)}" class="crestimg" alt=""> Hibs<div class="box">${p.call[1]}</div></div></div>
        <div class="ask" style="margin-top:2px">And who scores first?</div>
        ${chips(['Naderi', 'Kelsy', 'Gassama', 'Raskin', 'Hibs first', 'Not sure yet'], p.first)}
        <div class="sub">Naderi has ${P[37538366].goals} league goals this season, Kelsy ${P[37567226].goals}.</div></div>${gersFoot()}` },

    { ch: 'md2', title: 'Their pick: one card, chosen for this fan', tags: ['real'],
      note: 'Gers picks one card through a tool and only says why. Every number comes from the data file built from the data provider; Gers never types a fact. Calum gets the numbers, Aileen her player, Jim the history.',
      club: 'Card templates on or off', logged: 'Pick shown, opened, why picked',
      render: (p) => {
        const intro = { numbers: "You're into the analytics, so here's Rangers v Hibs in numbers.", players: `You're all about the players, so here's how ${favP(p).name} is doing.`, history: "You love the history, so here's this fixture over the years." }[p.pick];
        const card = { numbers: numbersCard(), players: playerCard(p.fav) + `<div class="card"><div class="k">Hibs' danger man</div><div class="pl sm" style="margin-top:6px"><img src="${photo(boyle.pid)}" alt=""><div><b>${boyle.player}</b><div class="sub">${boyle.goals} league goals, joint top for Hibs</div></div></div></div>`, history: historyCard() }[p.pick];
        return `${gersHead('Matchday-2 · Cup final', 3)}<div class="body"><div class="say">${p.call[0]}–${p.call[1]} ${p.call[0] > p.call[1] ? 'to us' : ''}. I'll hold you to that.</div><div class="ask">${intro}</div>${card}
        <div class="chips"><button class="chip sm">See it all</button><button class="chip sm on" data-next>On to the game</button></div></div>${gersFoot()}`;
      } },

    { ch: 'md2', title: 'A quick game round, inside the chat', tags: ['real'],
      note: 'Rounds are cards in the chat, picked from the fan\'s data. The app marks each answer from the data file; Gers only reacts. Tap an answer to try it.',
      club: 'Question bank from the data file', logged: 'Each answer and the score',
      render: (p) => {
        const q = {
          numbers: ['In which spell have Rangers scored most league goals this season?', ['0–15 mins', '30–45 mins', '75–90 mins'], 2, `Right. ${R.scoringMinutes['75-90']} of their ${R.goals} goals came after 75 minutes.`],
          players: [`How many league assists does ${favP(p).name} have this season?`, ['2', '4', '6'], 1, `Right. ${favP(p).assists} assists, and ${favP(p).keyPasses} key passes.`],
          history: ['How many of the last 5 league meetings with Hibs did Rangers win?', ['1', '2', '4'], 1, `Right, two. The latest was six days ago: Hibs 1–2 Rangers at Easter Road.`],
        }[p.pick];
        return `${gersHead('Matchday-2 · Cup final', 4)}<div class="body"><div class="say">Right, quick fire. Three on that.</div>
        <div class="card"><div class="kb">Quick fire · 1 of 3</div><div class="h" style="font-size:16px">${q[0]}</div><div style="display:grid;gap:8px;margin-top:10px" data-quiz="${q[2]}">${q[1].map((o, i) => `<button class="opt" data-ans="${i}"><i></i>${o}</button>`).join('')}</div>
        <div class="sub quiz-res" style="margin-top:8px;display:none"><b style="color:#137a3a">${q[3]}</b></div></div>
        <div class="say">One down. Two more, then this or that.</div></div>${gersFoot()}`;
      } },

    { ch: 'md2', title: 'Their plans, then "Matchday ready"', tags: ['fake'],
      note: 'Where they are watching, who with, what before. Every plan question has "Prefer not to share". It ends on "Matchday ready", and Gers remembers it next match.',
      club: 'Plan questions', logged: 'Venue, crew, time, what before',
      render: (p) => `${gersHead('Matchday-2 · Cup final', 6)}<div class="body"><div class="say">Good game. Now, Sunday itself.</div><div class="ask">Where are you watching, and who with?</div>
        ${chips(['Hampden', 'A pub', 'At home', 'Not sure yet', 'Prefer not to share'], p.follow === 'At Ibrox' ? 'Hampden' : p.follow === 'From abroad' ? 'A pub' : 'At home')}
        ${me(`${p.plans.where}, with ${p.plans.with.charAt(0).toLowerCase() + p.plans.with.slice(1)}`)}
        <div class="card blue"><div class="k">Matchday ready</div><div class="h">You're set for the final, ${p.name}</div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Your call</span><b>${p.call[0]}–${p.call[1]} · ${firstLabel(p)} first</b></div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Watching</span><b>${p.plans.where}</b></div>
        <div class="row2" style="border-color:rgba(255,255,255,.2)"><span style="color:#cfe0ff">Next</span><b>Matchday-1 opens Sat ${p.opens}</b></div></div></div>${gersFoot()}` },

    { ch: 'md1', title: 'Matchday-1: picked for you, plus one wildcard', tags: ['real'],
      note: 'No agent on Matchday-1. Two cards picked for the fan plus one wildcard from outside their interests, from the pilot set: the match in numbers, your player, the history of this fixture. Templates filled by code from the data file, each with one simple chart.',
      club: 'Card types on or off', logged: 'Shown, opened, why picked',
      render: (p) => {
        const simpleNumbers = `<div class="card"><div class="k">The match in numbers</div><div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;margin-top:6px"><span class="kb">Rangers</span><span class="k">Hibs</span></div>${cmp('League position', RT.pos, HT.pos, 70)}${cmp('Goals this league season', R.goals, H.goals)}${cmp('Clean sheets', R.cleanSheets, H.cleanSheets)}</div>`;
        const picked = {
          numbers: playerCard(p.fav) + minutesCard(),
          players: playerCard(p.fav) + simpleNumbers,
          history: historyCard() + last5List(),
        }[p.pick];
        const wild = {
          numbers: `<div class="card dash"><div class="k">+1 · The history of this fixture</div><div class="h" style="font-size:15px">${M.h2hTotals.w} Rangers wins in ${M.h2hTotals.n} league meetings since ${M.h2hTotals.since.slice(0, 4)}</div><div class="sub">Latest: Hibs 1–2 Rangers, Easter Road, ${fmtDate('2026-12-07')}. Something different, to see if you like history too.</div></div>`,
          players: `<div class="card dash"><div class="k">+1 · The history of this fixture</div><div class="h" style="font-size:15px">Rangers have won ${last5Wins} of the last 5 league meetings</div><div class="sub">Something different, to see if you like history too.</div></div>`,
          history: `<div class="card dash"><div class="k">+1 · Your player</div><div class="pl sm" style="margin-top:6px"><img src="${photo(p.fav)}" alt=""><div><b>${favP(p).name}</b><div class="sub">${favP(p).goals} goals, ${favP(p).tackles} tackles this season. Something different, to see if you like the players too.</div></div></div></div>`,
        }[p.pick];
        return `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">${togo(1, p)}<div class="kb">Picked for you</div>${picked}${wild}</div>${backFoot()}`;
      } },

    { ch: 'md1', title: 'Built on you, then the fan pulse', tags: ['real', 'fake'],
      note: '"Built on you" starts from something the fan said on Matchday-2: their own call, checked against real data. Then two taps for the fan pulse. Calls stay on Matchday-2.',
      club: 'Pulse questions', logged: 'Confidence, what they look forward to',
      render: (p) => {
        const built = p.first === 'Naderi' || p.first === 'Gassama'
          ? `<div class="card blue"><div class="k">Your first scorer · ${p.first}</div><div class="h" style="font-size:20px">${P[p.first === 'Naderi' ? 37538366 : 37337029].goals} league goal${P[p.first === 'Naderi' ? 37538366 : 37337029].goals === 1 ? '' : 's'} this season</div><div class="sub">You picked ${p.first} on Friday. Your call: ${p.call[0]}–${p.call[1]}.</div></div>`
          : `<div class="card blue"><div class="k">Your call · Rangers ${p.call[0]}–${p.call[1]} Hibs</div><div class="h" style="font-size:20px">${M.h2hTotals.d} of ${M.h2hTotals.n} league meetings since 2005 ended level</div><div class="sub">The last draw: Hibs ${lastDraw.ga}–${lastDraw.gf} Rangers, ${fmtDate(lastDraw.date)}. In a final, a draw means extra time.</div></div>`;
        return `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body"><div class="kb">Built on you</div>${built}
        <div class="kb">Fan pulse</div><div class="card"><div class="h" style="font-size:16px;margin-top:0">Confident about tomorrow?</div><div class="scale" data-single>${[1, 2, 3, 4, 5].map((n) => `<span class="${n === p.confidence ? 'on' : ''}">${n}</span>`).join('')}</div><div class="slider-l" style="margin-top:4px"><span>Nervy</span><span>Confident</span></div></div>
        <div class="card"><div class="h" style="font-size:16px;margin-top:0">Most looking forward to?</div>${chips(['The players', 'The atmosphere', 'The tactical battle', 'Behind the scenes'], p.looking)}</div></div>${backFoot()}`;
      } },

    { ch: 'md1', title: '"Before kick-off", then how MyGers feel', tags: ['fake'],
      note: 'One optional tap shapes their matchday morning. "How MyGers feel" and "How MyGers called it" only show once 10 fans have answered, and never show one fan\'s answer. The totals here are made up.',
      club: 'Minimum answers before totals show', logged: 'Before kick-off answer',
      render: (p) => `${pageHead('Matchday-1 · Preview', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">
        <div class="card"><div class="h" style="font-size:16px;margin-top:0">Before kick-off tomorrow I'll...</div><div class="sub" style="margin-bottom:8px">Optional</div>${chips(['Wear the strip', 'Pre-match pint', 'Food at the ground', 'Build-up show', 'Travel in'], p.before)}</div>
        <div class="card"><div class="k">How MyGers feel · 19 answers <span class="example">made up</span></div>
        <div class="hbar"><span>Confident (4–5)</span><div class="t"><i style="width:63%"></i></div><b>63%</b></div><div class="hbar"><span>In between (3)</span><div class="t"><i style="width:26%"></i></div><b>26%</b></div><div class="hbar"><span>Nervy (1–2)</span><div class="t"><i style="width:11%"></i></div><b>11%</b></div></div>
        <div class="card"><div class="k">How MyGers called it</div><div class="row2"><span>Most picked</span><b>2–1 · Naderi first</b></div><div class="row2"><span>Your call</span><b>${p.call[0]}–${p.call[1]} · ${firstLabel(p)} first</b></div></div></div>${backFoot()}` },

    { ch: 'md', title: 'Matchday: "Your Sunday" first', tags: ['fake', 'club'],
      note: 'Matchday opens with the fan\'s own plan from Matchday-2 and a one-tap "still on?". Kick-off in the fan\'s time zone. Then 2–3 behind-the-scenes clips the club films (placeholders here).',
      club: 'Kick-off and venue from the data provider; 4–5 clips per match', logged: 'Still on, changed, played, watched to the end',
      render: (p) => `${pageHead('Matchday · Access', 'Cup final · v Hibs <img src="' + crest(OID) + '" class="crestimg" alt="">')}<div class="body">
        <div class="togo big"><span class="n">MATCHDAY</span><div class="m"><b>Rangers v Hibs</b>Cup final today · ${kickFor(p)}</div></div>
        <div class="card"><div class="k">Your Sunday</div><div class="row2"><span>Where</span><b>${p.plans.where}</b></div><div class="row2"><span>With</span><b>${p.plans.with}</b></div><div class="row2"><span>Kick-off</span><b>${kickFor(p)}</b></div></div>
        <div class="chips"><button class="chip on">Still on</button><button class="chip">Change something</button></div>
        ${p.id === 'calum' ? `<div class="card blue"><div class="k" style="display:flex;gap:6px;align-items:center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg> Pint on the south side</div><div class="h" style="font-size:20px">Leave by 14:15 for kick-off</div><div class="sub">Gates open [time from the club]</div></div>` : `<div class="card blue"><div class="k" style="display:flex;gap:6px;align-items:center"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/></svg> The build-up show</div><div class="h" style="font-size:20px">Starts [time from the club] ${p.tz === 'UK' ? '' : 'your time'}</div><div class="sub">Live on Premier Sports</div></div>`}
        <div class="video photo" style="--bg:url(img/photos/stadium.jpg)"><span class="ph">DUMMY CLIP</span><span class="play">${play}</span><b>The squad leaves Ibrox for Hampden</b><small>Filmed this morning · 0:35</small></div></div>${backFoot()}` },

    { ch: 'md', title: 'A message from their legend', tags: ['club'],
      note: 'The legend the fan picked in onboarding. Legends record real clips at the stadium, briefed and comfortable with what they say; nothing is AI-made. This is a placeholder.',
      club: 'Legends and their clips', logged: 'Played, watched to the end',
      render: (p) => `${pageHead('Matchday · Access', 'A message for you')}<div class="body"><div class="video tall photo" style="--bg:url(img/photos/${p.legend.toLowerCase()}-hero.jpg)"><span class="ph">DUMMY CLIP</span><span class="play">${play}</span><b>${p.legendFull} has a message for you</b><small>Your legend · 0:30 · real recording, placeholder here</small></div>
        <div class="sub">Recorded for fans who picked ${p.legendFull}.</div></div>${backFoot()}` },

    { ch: 'after', title: 'The next morning: match cards on top', tags: ['real', 'fake'],
      note: 'Nothing arrives on match night. The next morning the fan sees up to 2 match cards, matched to how deep they go, with Gers waiting below. The match has not been played yet, so this result is an example.',
      club: 'Result and events from the data provider', logged: 'Opened, cards read, full report tapped',
      render: (p) => {
        const story = `<div class="card"><div class="kb">Match story <span class="example">example result</span></div>
          <div class="tl"><div class="ln"></div>${RESULT.goals.map((g) => `<div class="ev" style="left:${(g.m / 95) * 100}%"><span>${g.m}'</span><i class="${g.us ? '' : 'opp'}">G</i></div>`).join('')}</div>
          <div class="h">Rangers ${RESULT.rangers}–${RESULT.opp} Hibs · cup winners</div><div class="sub">Naderi 23', Boyle 58', Gassama 81'</div><div class="why">${callVerdict(p)}</div></div>`;
        const deep = {
          calum: `<div class="card"><div class="kb">Who was on top <span class="example">example</span></div><div class="stats"><div><b>1.9 v 1.1</b>xG</div><div><b>18 v 9</b>Shots</div><div><b>58%</b>Possession</div></div><div class="sub" style="margin-top:8px">The late goal fits the pattern: ${R.scoringMinutes['75-90']} of Rangers' ${R.goals} league goals before today came after 75 minutes.</div></div>`,
          aileen: `<div class="card"><div class="kb">Your player <span class="example">example</span></div><div class="pl" style="margin-top:6px"><img src="${photo(37337029)}" alt=""><div><div class="h" style="margin:0">Djeidi Gassama</div><div class="sub">Scored the winner · rated 8.0</div></div></div><div class="stats"><div><b>1</b>Goal</div><div><b>3</b>Key passes</div><div><b>4</b>Dribbles</div></div></div>`,
          jim: '',
        }[p.id];
        return `${pageHead('After the final, Rangers 2–1 Hibs · Mon 14 Dec', 'Your match')}<div class="body">${story}${deep}
          <div class="card" style="border:2px solid #0032A0" data-next><div class="pl sm"><i class="gav"></i><div><b>Gers: got two minutes on your countdown?</b><div class="sub">Just below your cards</div></div></div></div></div>${backFoot()}`;
      } },

    { ch: 'after', title: 'Feedback with Gers: five questions, nothing else', tags: ['fake'],
      note: 'The feedback agent collects feedback and nothing else. Off-topic questions (tickets, points, fixtures) get the club\'s line and link, then Gers returns to the question. Four safety layers sit behind it, and a plain form if Gers is down.',
      club: 'Refusal lines and where to send fans, helplines', logged: 'Every answer, off-topic flags',
      render: (p) => `${pageHead('After the cup final · Mon 14 Dec', 'Chat with Gers', true)}<div class="body"><div class="daypill">Mon 14 Dec</div>
        ${bub(`Morning ${p.name}! ${RESULT.rangers}–${RESULT.opp}, and the cup's ours${p.call[0] === 2 && p.call[1] === 1 ? ', and you called it' : ''}. Got two minutes? I'd love to hear how your cup final countdown felt.`)}
        ${bub('First one: which day did you enjoy most?')}${me(p.id === 'jim' ? 'Matchday-1, the old results' : 'Matchday')}
        ${bub('What made it the best one?')}${me({ calum: 'The McCoist message was class. Didn\'t expect that', aileen: 'Seeing Gassama\'s numbers before the game, then he scored!', jim: 'Seeing the old results against Hibs. More of that' }[p.id])}
        ${bub('Love that. And was there anything you skipped, or would cut?')}
        ${p.id === 'calum' ? me('Can I get tickets for the Hearts game through this?') + `<div class="bub refuse"><div class="who"><i class="gav sm"></i>Gers <span>· feedback</span></div>I can't help with tickets here. The club ticket office can: <a href="#">[club ticket office link]</a></div>` + bub('Back to your countdown: anything you skipped, or would cut?') + me('The prep game was a bit long') : me({ aileen: 'Nothing, but kick-off at 9:30 is early here!', jim: 'The quick game was hard on my eyes. Bigger writing?' }[p.id])}
        </div>${ansFoot()}` },

    { ch: 'after', title: 'The close, and the next countdown', tags: ['real', 'fake'],
      note: 'About 12 messages at most. The chat locks after the close; the fan can read it back any time. The next countdown date comes from the club\'s calendar: Rangers v Hearts at Ibrox, Sun 20 Dec.',
      club: 'Next fixture from the calendar', logged: 'Finished',
      render: (p) => `${pageHead('After the cup final · Mon 14 Dec', 'Chat with Gers', true)}<div class="body" style="justify-content:flex-end">
        ${bub("Got it. Last one: anything you'd tell the club about this countdown?")}${me({ calum: 'Keep the legend videos coming', aileen: 'More from the players please, and a Toronto shout-out!', jim: 'Lovely idea. My grandson set it up for me' }[p.id])}
        ${bub(`Thanks ${p.name}, that's everything. I'll pass it on. Your Hearts countdown opens Fri 18 Dec, ${p.opens}.`)}
        <div class="lock"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> This chat is closed. You can read it back any time.</div>
        <div class="card"><div class="k">Next match</div><div class="match" style="margin-top:6px"><img src="${crest(62)}" alt=""><div style="flex:1"><div class="h" style="margin:0">Rangers v Hearts</div><div class="sub">Sun 20 Dec · 14:30 · Ibrox Stadium</div></div><img src="img/crests/314.png" alt="Hearts crest"></div></div>
        <a class="btn ghost" href="club.html" style="text-decoration:none">Now see the club's view →</a></div>${ansFoot('Chat closed')}` },
  ];

  /* ---------- state and drawing ---------- */
  const state = { persona: 'calum', step: 0 };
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
      <dl><dt>Club setting</dt><dd>${s.club}</dd><dt>Logged</dt><dd>${s.logged}</dd><dt>Match data</dt><dd>Premier Sports Cup final, Rangers v Hibs, Sun 13 Dec, 15:00 UK, Hampden Park (date, venue and kick-off as announced by the SPFL). Table, form, squads, player numbers, injuries and head-to-heads from Sportmonks (league data), pulled ${fmtDate(M.pulledAt)}.</dd></dl>`;
  }
  function draw() {
    const s = STEPS[state.step], p = PERSONAS[state.persona];
    $('#phone').innerHTML = s.render(p);
    $('#count').textContent = `${state.step + 1} / ${STEPS.length}`;
    $('#prev').disabled = state.step === 0;
    $('#next').textContent = state.step === STEPS.length - 1 ? 'Club view →' : 'Next';
    drawSide(); drawNote(); toHash();
    const b = $('#phone .body'); if (b) b.scrollTop = 0;
  }
  const go = (n) => { if (n >= STEPS.length) { location.href = 'club.html'; return; } state.step = Math.max(0, n); draw(); };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-persona],[data-step],#prev,#next,[data-next],[data-prev],.chip,.pcard,.legend,.scale span,.opt');
    if (!el) return;
    if (el.dataset.persona) { state.persona = el.dataset.persona; draw(); return; }
    if (el.dataset.step) { menu(false); go(Number(el.dataset.step)); return; }
    if (el.id === 'prev' || el.hasAttribute('data-prev')) { go(state.step - 1); return; }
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
