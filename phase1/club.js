/* Club view for the demo. Every number here is made up to show the view at scale. */
(function () {
  const $ = (s) => document.querySelector(s);
  const BLUE = '#0032A0', LIGHT = '#9db4ee', GREY = '#c9d0dc';
  const fmt = (n) => n.toLocaleString('en-GB');

  /* ---------- tiny SVG charts ---------- */
  function groupedBars(groups, series, colors, h = 190) {
    const w = 520, pad = 28, gw = (w - pad) / groups.length, bw = Math.min(26, (gw - 24) / series.length);
    let out = `<svg viewBox="0 0 ${w} ${h + 30}" width="100%" role="img">`;
    [0, 25, 50, 75, 100].forEach((v) => { const y = h - (v / 100) * (h - 10); out += `<line x1="${pad}" x2="${w}" y1="${y}" y2="${y}" stroke="#eef1f5"/><text x="0" y="${y + 4}" font-size="10" fill="#8a93a3">${v}%</text>`; });
    groups.forEach((g, i) => {
      const x0 = pad + i * gw + (gw - bw * series.length - 4) / 2;
      series.forEach((s, j) => { const v = s[i], bh = (v / 100) * (h - 10); out += `<rect x="${x0 + j * (bw + 4)}" y="${h - bh}" width="${bw}" height="${bh}" rx="4" fill="${colors[j]}"/><text x="${x0 + j * (bw + 4) + bw / 2}" y="${h - bh - 4}" font-size="10" text-anchor="middle" fill="#3a4456" font-weight="700">${v}</text>`; });
      out += `<text x="${pad + i * gw + gw / 2}" y="${h + 18}" font-size="11.5" text-anchor="middle" fill="#3a4456" font-weight="600">${g}</text>`;
    });
    return out + '</svg>';
  }
  function lineChart(labels, lines, colors, h = 180, marks = []) {
    const w = 560, pad = 30, max = Math.max(...lines.flat()) * 1.1, step = (w - pad - 8) / (labels.length - 1);
    let out = `<svg viewBox="0 0 ${w} ${h + 28}" width="100%" role="img">`;
    [0, 0.5, 1].forEach((f) => { const y = h - f * (h - 10); out += `<line x1="${pad}" x2="${w}" y1="${y}" y2="${y}" stroke="#eef1f5"/><text x="0" y="${y + 4}" font-size="10" fill="#8a93a3">${Math.round(f * max)}</text>`; });
    marks.forEach(([i, txt]) => { const x = pad + i * step; out += `<line x1="${x}" x2="${x}" y1="6" y2="${h}" stroke="#ff0000" stroke-dasharray="3 3"/><text x="${x + 4}" y="14" font-size="10" fill="#c00000" font-weight="700">${txt}</text>`; });
    lines.forEach((l, j) => {
      const pts = l.map((v, i) => `${pad + i * step},${h - (v / max) * (h - 10)}`).join(' ');
      out += `<polyline points="${pts}" fill="none" stroke="${colors[j]}" stroke-width="2.5" stroke-linejoin="round"/>`;
    });
    labels.forEach((lb, i) => { if (lb) out += `<text x="${pad + i * step}" y="${h + 18}" font-size="10.5" text-anchor="middle" fill="#5b6577">${lb}</text>`; });
    return out + '</svg>';
  }
  const hb = (label, v, max = 100, suffix = '%') => `<div class="hb"><span>${label}</span><div class="t"><i style="width:${(v / max) * 100}%"></i></div><b>${v}${suffix}</b></div>`;
  const stacked = (parts) => `<div style="display:flex;height:16px;border-radius:8px;overflow:hidden;margin-top:6px">${parts.map(([, v, c]) => `<i style="width:${v}%;background:${c}"></i>`).join('')}</div><div class="legend">${parts.map(([l, v, c]) => `<span><i style="background:${c}"></i>${l} ${v}%</span>`).join('')}</div>`;

  /* ---------- made-up fans ---------- */
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const FIRST = ['Gary', 'Lisa', 'Craig', 'Fiona', 'Stuart', 'Kirsty', 'Ross', 'Emma', 'Scott', 'Laura', 'Graeme', 'Nicola', 'Barry', 'Lynsey', 'Euan', 'Mhairi', 'Darren', 'Gillian', 'Kyle', 'Shona', 'Iain', 'Hannah', 'Jamie', 'Rachel', 'Callum'];
  const AREAS = ['Glasgow', 'Glasgow', 'Glasgow', 'Lanarkshire', 'Ayrshire', 'Renfrewshire', 'Fife', 'Edinburgh', 'Belfast', 'Toronto', 'Sydney', 'New Jersey', 'Dumbarton', 'Paisley'];
  const INTEREST = ['Analytics', 'Players', 'History', 'Behind the scenes'];
  const DETAIL = ['Keep it simple', 'Some detail', 'All of it'];
  const FANS = [
    { name: 'Calum M.', area: 'Glasgow', interest: 'Analytics', detail: 'All of it', days: 3, gers: 'Finished', phase: 'Phase 1 · staff', star: 1 },
    { name: 'Aileen B.', area: 'Toronto', interest: 'Players', detail: 'Some detail', days: 3, gers: 'Finished', phase: 'Phase 2 · member', star: 1 },
    { name: 'Jim R.', area: 'Paisley', interest: 'History', detail: 'Keep it simple', days: 2, gers: 'Finished', phase: 'Phase 2 · invited friend', star: 1 },
  ];
  for (let i = 0; i < 22; i++) FANS.push({ name: `${pick(FIRST)} ${String.fromCharCode(65 + Math.floor(rnd() * 26))}.`, area: pick(AREAS), interest: pick(INTEREST), detail: pick(DETAIL), days: [3, 3, 3, 2, 2, 1, 0][Math.floor(rnd() * 7)], gers: pick(['Finished', 'Finished', 'Started', 'Not yet']), phase: pick(['Phase 2 · member', 'Phase 2 · member', 'Phase 2 · invited friend', 'Phase 1 · staff']) });

  /* ---------- the tabs ---------- */
  const filters = `<div class="filters"><span class="on">Cup final v Hibs</span><span>All phases ▾</span><span>Group: all ▾</span><span>Main interest: all ▾</span><span class="on">Download CSV</span></div>`;
  const head = (title, sub) => `<div class="head"><div><h1>${title}</h1><div class="sub">${sub}</div></div>${filters}</div><span class="ill">Illustration · made-up fans and numbers at Phase 2 scale</span>`;
  const content = [
    ['Matchday · Legend message', 'keep', 'Watched to the end 92%; the most-mentioned thing in the chats'],
    ['Matchday-2 · Kick-off video', 'keep', '88% watched to the end; 6% skipped to "watch later"'],
    ['Matchday-1 · Your player', 'keep', '81% opened; picked for 28% of fans'],
    ['Matchday-1 · When the goals come', 'keep', '74% opened; analytics fans open it 2 in 3 times'],
    ['Matchday · The squad leaves Ibrox', 'keep', '79% watched to the end'],
    ['Matchday-2 · Numbers card', 'keep', '"See it all" tapped by 31%'],
    ['Matchday-1 · History of this fixture', 'keep', 'Opened most between 07:00 and 09:00'],
    ['Matchday-2 · Quick-fire game', 'watch', '22% stop at question 3; 41 fans said it felt long'],
    ['Matchday-1 · The match in numbers', 'watch', 'Opened by 38%; mostly history fans'],
    ['Matchday · Build-up show reminder', 'watch', 'Only shown to fans at home or abroad; 54% tapped'],
    ['Matchday-1 · Past meeting wildcard', 'replace', 'Half skip it; "tell me about Saturday" in 23 chats'],
  ];
  const TABS = {
    Overview: () => `${head('Overview', 'Premier Sports Cup final v Hibs · countdown Fri 11 to Mon 14 Dec')}
      <div class="kpis">
        <div class="kpi"><small>Signed in</small><b>1,034</b><span>of 1,200 invited (86%)</span></div>
        <div class="kpi"><small>Finished every day</small><b>58%</b><span>of countdowns started</span></div>
        <div class="kpi"><small>Opened on matchday</small><b>91%</b><span class="up">+12 pts on Matchday-1</span></div>
        <div class="kpi"><small>Time per day</small><b>6 min</b><span>median</span></div>
        <div class="kpi"><small>Gers feedback chats</small><b>612</b><span>59% of fans, by Mon 18:00</span></div>
        <div class="kpi"><small>Insights from the chats</small><b>1,480</b><span>tagged to content and fans</span></div>
      </div>
      <div class="grid two">
        <div class="panel"><h3>Retention through the countdown · % of fans signed in</h3>${groupedBars(['Matchday-2', 'Matchday-1', 'Matchday', 'Feedback'], [[89, 79, 91, 64], [71, 66, 84, 59]], [LIGHT, BLUE])}<div class="legend"><span><i style="background:${LIGHT}"></i>Opened</span><span><i style="background:${BLUE}"></i>Finished</span></div></div>
        <div class="panel"><h3>Opens by hour, Fri to Mon (UK time)</h3>${lineChart(['Fri 07', '', '', 'Fri 19', '', '', 'Sat 07', '', '', 'Sat 19', '', '', 'Sun 07', '', '', 'Sun 15', '', '', 'Mon 07', '', ''], [[410, 160, 120, 190, 60, 20, 380, 150, 110, 140, 40, 30, 520, 300, 260, 610, 220, 40, 330, 180, 90]], [BLUE], 170, [[15, 'Kick-off']])}<div class="sub">Each fan's day opens at the time they picked; the spike on Sunday is the hour before kick-off.</div></div>
      </div>
      <div class="grid">
        <div class="panel"><h3>Content to act on · 11 pieces</h3><div style="margin:6px 0 8px"><span class="pill keep">7 keep</span><span class="pill watch">3 watch</span><span class="pill replace">1 replace</span></div>
          <div class="it"><span class="n">↻</span><div><b>Replace: the past-meeting card (Matchday-1)</b><span class="sub">Half skip it; "tell me about Saturday"</span></div></div>
          <div class="it"><span class="n">–</span><div><b>Shorten: the quick-fire game (Matchday-2)</b><span class="sub">22% stop at question 3</span></div></div>
          <div class="it"><span class="n">+</span><div><b>More of: legend messages</b><span class="sub">92% watch to the end</span></div></div></div>
        <div class="panel"><h3>From the Gers chats · top themes</h3>
          <div class="it"><span class="n">214</span><div><b>Legend messages were the highlight</b></div></div>
          <div class="it"><span class="n">97</span><div><b>Quick-fire game felt long</b></div></div>
          <div class="it"><span class="n">63</span><div><b>Want the line-up earlier</b><span class="sub">Handed to the match-info agent</span></div></div>
          <div class="it"><span class="n">41</span><div><b>Kick-off too early abroad</b><span class="sub">Toronto, New Jersey, Sydney</span></div></div></div>
        <div class="panel"><h3>Matchday habits · for the club and partners</h3>${stacked([['Hampden', 38, '#0032A0'], ['Pub or bar', 27, '#3f6fd6'], ['Home', 23, '#7f9fe6'], ['Abroad', 8, '#b8c9f2'], ['Not sure', 4, '#dfe6f7']])}
          <div class="sub" style="margin-top:12px;font-weight:700;color:#0f1b2d">Before kick-off</div>${hb('Pre-match pint', 47)}${hb('Wear the strip', 33)}${hb('Build-up show', 24)}${hb('Food at the ground', 19)}</div>
      </div>
      <div class="grid">
        <div class="panel"><h3>Main interest · shapes the content mix</h3>${hb('Analytics', 33)}${hb('Players', 28)}${hb('History', 22)}${hb('Behind the scenes', 17)}<div class="sub" style="margin-top:8px">From onboarding and the chats. Fans can have more than one; this is the main one.</div></div>
        <div class="panel"><h3>How deep fans go with the numbers</h3>${hb('Keep it simple', 34)}${hb('Some detail', 41)}${hb('All of it', 25)}<div class="sub" style="margin-top:8px">Set in onboarding, changed by 9% after the first match.</div></div>
        <div class="panel"><h3>What we are learning</h3>
          <div class="it"><span class="n">+22</span><div><b>Picked-for-you cards work</b><span class="sub">78% opened all 3 vs 56% same for all</span></div></div>
          <div class="it"><span class="n">2×</span><div><b>Finish Matchday-2, open on matchday</b><span class="sub">93% of finishers vs 45% who only opened</span></div></div>
          <div class="it"><span class="n">Q3</span><div><b>Where fans drop off</b><span class="sub">Most who stop leave at quick-fire question 3</span></div></div></div>
      </div>`,

    Retention: () => `${head('Retention', 'Who opens, who finishes, who comes back')}
      <div class="kpis"><div class="kpi"><small>Invited</small><b>1,200</b><span>21 staff, 1,179 members</span></div><div class="kpi"><small>Signed in</small><b>1,034</b><span>86%</span></div><div class="kpi"><small>Started Matchday-2</small><b>920</b><span>89% of signed in</span></div><div class="kpi"><small>Finished all 3 days</small><b>600</b><span>58%</span></div><div class="kpi"><small>Invites sent</small><b>2,310</b><span>1,140 used</span></div><div class="kpi"><small>Back for Hearts</small><b>—</b><span>Opens Fri 18 Dec</span></div></div>
      <div class="grid two">
        <div class="panel"><h3>Finished each day, by group · %</h3>${groupedBars(['Matchday-2', 'Matchday-1', 'Matchday', 'Feedback'], [[81, 74, 90, 77], [70, 65, 84, 58], [64, 61, 80, 52]], ['#0032A0', '#5d86e0', '#b8c9f2'])}<div class="legend"><span><i style="background:#0032A0"></i>Phase 1 staff</span><span><i style="background:#5d86e0"></i>Members</span><span><i style="background:#b8c9f2"></i>Invited friends</span></div></div>
        <div class="panel"><h3>Where fans stop on Matchday-2 · % still in</h3>${lineChart(['Video', 'Call', 'Pick', 'Q1', 'Q2', 'Q3', 'Plans', 'Ready'], [[100, 96, 93, 90, 87, 74, 72, 71]], [BLUE], 170, [[5, 'Q3']])}<div class="sub">The biggest drop is quick-fire question 3. Recommended: cut the round to two questions.</div></div>
      </div>
      <div class="grid">
        <div class="panel"><h3>By main interest · finished all 3</h3>${hb('Analytics', 64)}${hb('Players', 61)}${hb('Behind the scenes', 55)}${hb('History', 49)}</div>
        <div class="panel"><h3>By where they watch · opened on matchday</h3>${hb('Hampden', 97)}${hb('Pub or bar', 92)}${hb('Home', 88)}${hb('Abroad', 81)}</div>
        <div class="panel"><h3>Fans abroad · 96 fans</h3>${hb('Canada', 31, 96, '')}${hb('USA', 24, 96, '')}${hb('Australia', 19, 96, '')}${hb('Northern Ireland', 14, 96, '')}${hb('Elsewhere', 8, 96, '')}<div class="sub">Shown in their own time zone, from their device.</div></div>
      </div>`,

    Content: () => `${head('Content', 'Every piece fans saw this countdown, and a keep, watch or replace call')}
      <div class="panel" style="margin-top:4px"><div class="tablewrap"><table><tr><th>Piece</th><th>Call</th><th>Shown to</th><th>Opened</th><th>Finished / watched to end</th><th>Why</th></tr>
      ${content.map(([n, c, w], i) => `<tr><td><b>${n}</b></td><td><span class="pill ${c}">${c}</span></td><td>${fmt([1034, 920, 288, 301, 942, 410, 655, 920, 233, 371, 297][i])}</td><td>${[94, 91, 81, 74, 90, 77, 69, 86, 38, 54, 49][i]}%</td><td>${[92, 88, 70, 61, 79, 52, 64, 78, 30, 47, 25][i]}%</td><td class="sub">${w}</td></tr>`).join('')}</table></div></div>
      <div class="grid two"><div class="panel"><h3>Video: % still watching, by second</h3>${lineChart(['0s', '5', '10', '15', '20', '25', '30', '35', '40', '45'], [[100, 98, 97, 96, 95, 94, 93, 92, 92, 92], [100, 95, 92, 90, 89, 88, 88, 88, 88, 88], [100, 90, 84, 81, 79, 79, 79, 79, 79, 79]], ['#0032A0', '#5d86e0', '#b8c9f2'], 170)}<div class="legend"><span><i style="background:#0032A0"></i>Legend message</span><span><i style="background:#5d86e0"></i>Kick-off video</span><span><i style="background:#b8c9f2"></i>The squad leaves Ibrox</span></div></div>
      <div class="panel"><h3>What to film for the Hearts countdown</h3><div class="it"><span class="n">1</span><div><b>Two more legend greetings</b><span class="sub">Most asked-for in the chats</span></div></div><div class="it"><span class="n">2</span><div><b>Training footage, Thursday</b><span class="sub">"More training" in 58 chats</span></div></div><div class="it"><span class="n">3</span><div><b>A shorter kick-off video</b><span class="sub">Drop-off starts at 0:30</span></div></div></div></div>`,

    'Gers insights': () => `${head('Insights from the Gers chats', 'Masked, tagged and grouped. Fans\' names, emails and numbers never appear here.')}
      <div class="kpis"><div class="kpi"><small>Chats</small><b>612</b><span>59% of fans</span></div><div class="kpi"><small>Finished</small><b>548</b><span>90%</span></div><div class="kpi"><small>Median length</small><b>2.5 min</b><span>9 messages</span></div><div class="kpi"><small>Off-topic, redirected</small><b>71</b><span>tickets 44, points 18, other 9</span></div><div class="kpi"><small>Handed to other agents</small><b>63</b><span>line-ups, kick-off</span></div><div class="kpi"><small>Safety flags</small><b>2</b><span>both reviewed same day</span></div></div>
      <div class="grid two"><div class="panel"><h3>Themes · mentions</h3>${hb('Legend messages were the highlight', 214, 214, '')}${hb('Quick-fire game felt long', 97, 214, '')}${hb('Want the line-up earlier', 63, 214, '')}${hb('More training footage', 58, 214, '')}${hb('Kick-off too early abroad', 41, 214, '')}${hb('Liked "built on you"', 38, 214, '')}</div>
      <div class="panel"><h3>In their words · masked</h3><div class="quote">"The McCoist message was class. Didn't expect that."</div><div class="quote">"Seeing the numbers before the game, then he scored!"</div><div class="quote">"The quick game was hard on my eyes. Bigger writing?"</div><div class="quote">"Can you tell us the team on Saturday night?"</div><div class="sub" style="margin-top:8px">Picked by theme, never by fan. Each quote links to its tag, not to a person.</div></div></div>
      <div class="grid"><div class="panel"><h3>Best day, as fans said</h3>${hb('Matchday', 52)}${hb('Matchday-2', 27)}${hb('Matchday-1', 21)}</div><div class="panel"><h3>How many prep questions feel right</h3>${hb('3', 48)}${hb('5', 37)}${hb('More', 15)}</div><div class="panel"><h3>Detail level after the chat</h3>${hb('Kept it', 91)}${hb('Wanted more', 6)}${hb('Wanted less', 3)}</div></div>`,

    Fans: () => `${head('Fans', 'Each fan the club invited. Profile and activity only: no predictions or game answers.')}
      <div class="kpis"><div class="kpi"><small>Fans</small><b>1,034</b><span>signed in</span></div><div class="kpi"><small>Glasgow area</small><b>61%</b><span></span></div><div class="kpi"><small>Rest of UK</small><b>30%</b><span></span></div><div class="kpi"><small>Abroad</small><b>9%</b><span>96 fans</span></div><div class="kpi"><small>Median age</small><b>38</b><span>from the member data</span></div><div class="kpi"><small>Joined by invite</small><b>1,140</b><span>from 2,310 sent</span></div></div>
      <div class="panel" style="margin-top:14px"><div class="tablewrap"><table><tr><th>Fan</th><th>Area</th><th>Main interest</th><th>Detail</th><th>Days finished</th><th>Gers chat</th><th>Group</th></tr>
      ${FANS.map((f) => `<tr class="${f.star ? 'star' : ''}"><td>${f.name}${f.star ? ' · in the fan view' : ''}</td><td>${f.area}</td><td>${f.interest}</td><td>${f.detail}</td><td class="dots">${[0, 1, 2].map((i) => `<i class="${i < f.days ? 'on' : ''}"></i>`).join('')}</td><td>${f.gers}</td><td>${f.phase}</td></tr>`).join('')}</table></div><div class="sub" style="margin-top:10px">Showing 25 of 1,034. Highlighted: the three fans from the fan's view.</div></div>`,

    Experiments: () => `${head('Experiments', 'Every experiment is written down and approved before it starts. Fans are split at random, once.')}
      <div class="grid two"><div class="panel"><h3>E1 · Matchday-1: picked for you vs the same cards for all</h3><div class="big">Picked-for-you cards: +22 points opened all 3</div>
        <div class="exp"><div><span class="sub">Picked for you · 517 fans</span><b>78%</b><span class="sub">opened all 3 cards</span></div><div><span class="sub">Same for all · 517 fans</span><b>56%</b><span class="sub">opened all 3 cards</span></div></div>
        <div class="sub" style="margin-top:10px">Clear difference, not chance (95% confidence). Recommended: picked-for-you for everyone from the Hearts countdown.</div></div>
      <div class="panel"><h3>E2 · Matchday-2: video first vs Gers first</h3><div class="big">Running · decided after Hearts</div>
        <div class="exp"><div><span class="sub">Video first · 460</span><b>71%</b><span class="sub">finished the day</span></div><div><span class="sub">Gers first · 460</span><b>69%</b><span class="sub">finished the day</span></div></div>
        <div class="sub" style="margin-top:10px">Too close to call after one match. Same split stays for the Hearts countdown.</div></div></div>
      <div class="panel" style="margin-top:14px"><h3>E1 · opened all 3 cards, by main interest</h3>${groupedBars(['Analytics', 'Players', 'History', 'Behind the scenes'], [[84, 80, 71, 74], [58, 57, 52, 55]], [BLUE, GREY], 170)}<div class="legend"><span><i style="background:${BLUE}"></i>Picked for you</span><span><i style="background:${GREY}"></i>Same for all</span></div></div>`,
  };

  let tab = decodeURIComponent(location.hash.slice(1)) || 'Overview';
  if (!TABS[tab]) tab = 'Overview';
  function draw() {
    $('#nav').innerHTML = `<div><b>Supporter Labs</b><small>Rangers F.C. · club view</small></div>` + Object.keys(TABS).map((k, i) => `<button class="${k === tab ? 'on' : ''} ${i === 0 ? 'first' : ''}" data-tab="${k}">${k}</button>`).join('');
    $('#main').innerHTML = TABS[tab]();
    history.replaceState(null, '', '#' + encodeURIComponent(tab));
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; draw(); window.scrollTo(0, 0); } });
  draw();
})();
