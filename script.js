(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Scroll reveal
  const reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) reveals.forEach(el => el.classList.add('in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  }

  // Filters
  const grid = $('#project-grid');
  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    const f = chip.dataset.filter;
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    let n = 0;
    $$('.project-card', grid).forEach(card => {
      const show = f === 'all' || card.dataset.cats.split(' ').includes(f);
      card.hidden = !show; if (show) { n++; card.classList.add('in'); }
    });
    grid.classList.toggle('is-filtered', f !== 'all');
    $('#empty-note').hidden = n > 0;
    $('#filter-status').textContent = `Showing ${n} project${n === 1 ? '' : 's'}`;
  }));

  // Dialogs
  let opener = null;
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { const d = document.getElementById(o.dataset.open); if (d) { opener = o; d.showModal(); } return; }
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    if (e.target.tagName === 'DIALOG') e.target.close();
  });
  $$('dialog').forEach(d => d.addEventListener('close', () => { if (opener && !$('dialog[open]')) opener.focus(); }));

  // Lightbox
  const images = {
    poster: { src: 'assets/cybershuttle-poster-large.jpg', alt: 'Cybershuttle MCP Client Project research poster', full: 'assets/cybershuttle-poster-large.jpg' },
    deck: { src: 'assets/cybershuttle-deck-cover.png', alt: 'Project deck cover: Creating an MCP Host for Cybershuttle', full: null }
  };
  const lb = $('#lightbox');
  $$('[data-lightbox]').forEach(b => b.addEventListener('click', () => {
    const i = images[b.dataset.lightbox];
    $('#lightbox-img').src = i.src; $('#lightbox-img').alt = i.alt;
    const full = $('#lightbox-full'); full.hidden = !i.full; if (i.full) full.href = i.full;
    lb.showModal();
  }));

  // Experience toggles
  $$('.exp-toggle').forEach(t => t.addEventListener('click', () => {
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', open);
    document.getElementById(t.getAttribute('aria-controls')).hidden = !open;
    $('.exp-toggle-label', t).textContent = open ? 'Fewer details' : 'More details';
  }));

  // Copy email
  const copy = $('#copy-email');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.email); copy.textContent = 'Copied!'; }
    catch { location.href = 'mailto:' + copy.dataset.email; }
    $('#copy-status').textContent = 'Email copied';
    setTimeout(() => (copy.textContent = 'Copy email'), 1800);
  });

  // Guess Who mini board
  const board = $('#board-grid');
  const colors = ['#f4cfc7', '#f7e3a1', '#c9d7b8', '#bcd9d6'];
  const hair = ['#3a2618', '#8a5a3b', '#c0675a', '#e8c25a'];
  for (let i = 0; i < 8; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'face'; b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `Character ${i + 1}`);
    b.innerHTML = `<svg viewBox="0 0 60 80" aria-hidden="true"><rect width="60" height="80" fill="${colors[i % 4]}"/><circle cx="30" cy="36" r="15" fill="#f3d7bd" stroke="#3a2618" stroke-width="1.5"/><path d="M15 34c0-12 30-12 30 0-5-6-25-6-30 0z" fill="${hair[(i + 1) % 4]}"/><circle cx="25" cy="37" r="1.8" fill="#3a2618"/><circle cx="35" cy="37" r="1.8" fill="#3a2618"/><path d="M25 43q5 4 10 0" fill="none" stroke="#3a2618" stroke-width="1.5" stroke-linecap="round"/><path d="M10 80c2-14 38-14 40 0" fill="${hair[i % 4]}"/></svg>`;
    b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      const left = $$('.face[aria-pressed="false"]', board).length;
      $('#board-hint').textContent = left === 1 ? 'Got it! Now try the real game ↗' : left === 0 ? 'Oops, all flipped! Tap to bring them back.' : `${left} left — who is it?`;
    });
    board.appendChild(b);
  }

  // Koi pond
  const canvas = $('#pond-canvas'), pond = $('#pond');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, target = null, food = [];
  const resize = () => {
    const r = pond.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); addEventListener('resize', resize);
  const pads = [[.2, .25, .13], [.78, .7, .16], [.7, .18, .09], [.25, .8, .1]];
  const fish = [0, 1, 2, 3].map(i => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6, c: ['#f08a5d', '#fffaf1', '#e8c25a', '#c0675a'][i], t: Math.random() * 9 }));
  const pt = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / W, y: (e.clientY - r.top) / H }; };
  pond.addEventListener('pointermove', e => (target = pt(e)));
  pond.addEventListener('pointerleave', () => (target = null));
  pond.addEventListener('pointerdown', e => { target = pt(e); food.push({ ...target, life: 1 }); });
  $('#feed-btn').addEventListener('click', () => {
    for (let i = 0; i < 5; i++) food.push({ x: .25 + Math.random() * .5, y: .25 + Math.random() * .5, life: 1 });
    $('#pond-status').textContent = 'You sprinkled food. The koi swim over to eat.';
    if (reduce) draw(0);
  });
  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    pads.forEach(([x, y, r]) => {
      ctx.fillStyle = '#8fb879'; ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x * W, y * H); ctx.arc(x * W, y * H, r * W, .3, Math.PI * 2 - .1); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = '#f7e3a1';
    food.forEach(f => { ctx.globalAlpha = f.life; ctx.beginPath(); ctx.arc(f.x * W, f.y * H, 3, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
    fish.forEach((f, i) => {
      f.t += dt;
      const goal = food[0] || target || { x: .5 + Math.cos(f.t * .3 + i * 1.6) * .32, y: .5 + Math.sin(f.t * .4 + i) * .32 };
      const dx = goal.x - f.x, dy = goal.y - f.y, want = Math.atan2(dy, dx);
      let d = want - f.a; d = Math.atan2(Math.sin(d), Math.cos(d));
      f.a += d * Math.min(1, dt * 2.5);
      const sp = Math.hypot(dx, dy) > .04 ? .12 : .02;
      f.x += Math.cos(f.a) * sp * dt; f.y += Math.sin(f.a) * sp * dt;
      if (food[0] && Math.hypot(food[0].x - f.x, food[0].y - f.y) < .03) food.shift();
      ctx.save(); ctx.translate(f.x * W, f.y * H); ctx.rotate(f.a);
      const s = W / 320, wag = Math.sin(f.t * 8) * .4;
      ctx.fillStyle = f.c; ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-14 * s, 0); ctx.lineTo(-24 * s, (-7 + wag * 6) * s); ctx.lineTo(-24 * s, (7 + wag * 6) * s); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, 7 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3a2618'; ctx.beginPath(); ctx.arc(9 * s, -3 * s, 1.4 * s, 0, 7); ctx.fill();
      ctx.restore();
    });
    food.forEach(f => (f.life -= dt * .08)); food = food.filter(f => f.life > 0);
  }
  if (reduce) { draw(0); pond.addEventListener('pointerdown', () => draw(0)); return; }
  let last = performance.now();
  const loop = now => { draw(Math.min((now - last) / 1000, .05)); last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
})();
