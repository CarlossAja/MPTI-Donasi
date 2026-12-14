// SiarDana — Tampilan bersama: hero counter, progress bar, feed, lencana status
'use strict';

// =====================================================================
//  TAMPILAN BERSAMA (hero counter, progress bar, feed)
// =====================================================================
const view = { counter: null, timer: 0, known: null, pub: null };

// Avatar inisial dengan warna lembut yang tetap sama untuk nama yang sama
const AVATAR_TONES = ['bg-emerald-100 text-emerald-900', 'bg-amber-100 text-amber-900', 'bg-sky-100 text-sky-900', 'bg-rose-100 text-rose-900', 'bg-violet-100 text-violet-900'];
const avatarTone = (name) => AVATAR_TONES[[...String(name)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
function initials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

function setCounter(total) {
  const node = $('counter');
  const finalText = rp(total);
  if (window.countUp && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (!view.counter) {
      view.counter = new countUp.CountUp(node, total, { duration: 1.2, separator: '.', decimal: ',', prefix: 'Rp ' });
      view.counter.start();
    } else view.counter.update(total);
  } else node.textContent = finalText;
  // Tab di latar belakang tidak menjalankan animasi: pastikan angka akhir tetap benar
  clearTimeout(view.timer);
  view.timer = setTimeout(() => { node.textContent = finalText; }, 1600);
}

function render(pub) {
  view.pub = pub;
  const { cfg } = pub;
  document.title = cfg.event + ' — SiarDana';
  $('evName').textContent = cfg.event;
  $('evBy').textContent = 'Diselenggarakan oleh ' + cfg.organizer;
  $('targetText').textContent = 'Target ' + rp(cfg.target);
  // "Bank BCA", tetapi dompet digital dan nama yang sudah berawalan "Bank" ditulis apa adanya
  const plainName = /^bank\b/i.test(cfg.bank) || ['DANA', 'OVO', 'GOPAY', 'SHOPEEPAY', 'LINKAJA', 'SEABANK'].includes(cfg.bank.toUpperCase());
  $('bankName').textContent = plainName ? cfg.bank : 'Bank ' + cfg.bank;
  $('accNo').textContent = cfg.accNo;
  $('accName').textContent = cfg.accName;

  setCounter(pub.total);
  const pct = (pub.total / cfg.target) * 100;
  $('progressFill').style.width = Math.min(100, pct) + '%';
  $('progress').setAttribute('aria-valuenow', String(Math.min(100, Math.round(pct))));
  $('progress').setAttribute('aria-valuetext', `${Math.floor(pct)}% dari target, ${rp(pub.total)} terkumpul`);
  $('pct').textContent = (pct >= 10 ? Math.floor(pct) : Math.floor(pct * 10) / 10).toLocaleString('id-ID') + '%';
  $('count').textContent = pub.count.toLocaleString('id-ID');
  $('avg').textContent = pub.count ? rp(pub.total / pub.count) : 'Rp 0';
  const remaining = Math.max(0, cfg.target - pub.total);
  $('remain').textContent = remaining ? rp(remaining) : 'Tercapai';
  $('remainLabel').textContent = remaining ? 'lagi menuju target' : 'target terpenuhi';
  $('feedCount').textContent = pub.count.toLocaleString('id-ID') + ' donasi';

  const first = view.known === null;
  if (first) view.known = new Set();
  const fresh = pub.donations.filter((d) => !view.known.has(d.id));
  $('feed').innerHTML = pub.donations.map((d) => `
    <li class="flex gap-3 rounded-2xl px-2 py-3.5 ${!first && !view.known.has(d.id) ? 'feed-new' : ''}">
      <span class="avatar ${avatarTone(d.name)}" aria-hidden="true">${esc(initials(d.name))}</span>
      <div class="min-w-0 flex-1">
        <div class="flex items-baseline justify-between gap-3">
          <span class="min-w-0 break-words font-bold">${esc(d.name)}</span>
          <span class="flex-none font-extrabold tabular-nums text-emerald-800">${rp(d.amount)}</span>
        </div>
        ${d.message ? `<p class="mt-0.5 break-words text-slate-700">“${esc(d.message)}”</p>` : ''}
        <p class="mt-0.5 text-sm text-slate-600">${jam(d.ts)}</p>
      </div>
    </li>`).join('');
  $('feedEmpty').hidden = pub.donations.length > 0;
  pub.donations.forEach((d) => view.known.add(d.id));

  if (!first && fresh.length) {
    const d = fresh[0];
    $('announcer').textContent = `Donasi baru ${rp(d.amount)} dari ${d.name}. Total ${rp(pub.total)}.`;
    if (window.confetti && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.35 }, colors: ['#047857', '#fcd34d', '#ffffff', '#0f172a'] });
  }

  $('dProofHint').textContent = pub.ai
    ? 'Maksimal 5 MB. Gambar struk dikirim ke panitia dan dianalisis oleh AI Google Gemini.'
    : 'Maksimal 5 MB. Gambar diperiksa di perangkat Anda; yang dikirim ke panitia hanya sidik jari dan pratinjau kecil.';
  $('closedBanner').hidden = !pub.closed;
  if (pub.closed) $('donorCard').hidden = true;
}

function setBadge(text, tone) {
  const tones = {
    live: 'bg-emerald-50 text-emerald-900 ring-emerald-700/25',
    wait: 'bg-amber-50 text-amber-900 ring-amber-700/25',
    off: 'bg-slate-100 text-slate-800 ring-slate-500/25',
  };
  const b = $('connBadge');
  b.className = 'badge ring-1 ' + tones[tone];
  const dot = document.createElement('span');
  dot.className = 'h-2 w-2 flex-none rounded-full bg-current' + (tone === 'live' ? ' dot-live' : '');
  dot.setAttribute('aria-hidden', 'true');
  b.replaceChildren(dot, text);
  b.hidden = false;
  $('liveDot').classList.toggle('dot-live', tone === 'live');
}
