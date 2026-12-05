(() => {
  const root = document.querySelector('[data-quality]');
  if (!root) return;
  const cases = window.storyReviewCases;
  const images = new URL('../../images/projects/', document.currentScript.src);
  const asset = path => new URL(path, images).href;
  const label = words => words[document.documentElement.lang.startsWith('zh') ? 1 : 0];
  const tr = (en, zh) => label([en, zh]);
  const selected = Object.fromEntries(Object.entries(cases).map(([id, c]) => [id, c.initial]));
  let mode = 'film';

  function timestamp(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
  }
  function radar(c) {
    function point(index, length) {
      const angle = 2 * Math.PI * index / c.rows.length - Math.PI / 2;
      return [200 + length * Math.cos(angle), 138 + length * Math.sin(angle)];
    }
    function polygon(cls, length) {
      const points = c.rows.map((r,i) => point(i,length(r)).join(',')).join(' ');
      return '<polygon class="'+cls+'" points="'+points+'"/>';
    }
    const grid = [1,2,3,4,5].map(n => polygon('qr-grid',()=>18*n)).join('');
    const axes = c.rows.map((r,i) => {
      const [x,y] = point(i,90), [tx,ty] = point(i,101);
      const side = Math.abs(tx-200)<1 ? 'middle' : tx<200 ? 'end' : 'start';
      return '<line x1="200" y1="138" x2="'+x+'" y2="'+y+'"/><text x="'+tx+'" y="'+ty+'" text-anchor="'+side+'">'+label(r.axis)+'</text>';
    }).join('');
    return '<div class="qr-plot"><svg viewBox="0 18 400 236" role="img" aria-label="'+tr('A and B on a five-point scale','A、B 五分制逐维对照')+'">'+grid+axes+polygon('qr-cut-1',r=>18*r.scores[1])+polygon('qr-cut-0',r=>18*r.scores[0])+'</svg><div class="qr-key"><span>A</span><span>B</span></div></div>';
  }
  function visual(r, side) {
    if (mode === 'film') {
      const time = r.time[side];
      const src = asset('studio-atlas/review-'+(side+1)+'-'+selected.film+'.jpg');
      const accessible = tr('Play episode ','播放第 ')+(side+1)+tr(' from ',' 集 ')+timestamp(time);
      return '<button type="button" class="qc-frame" data-cue="'+side+'" aria-label="'+accessible+'"><img src="'+src+'" alt=""><span>▷ '+timestamp(time)+'</span></button>';
    }
    if (side === 0) return '<figure class="qc-route"><img src="'+asset('last-train/doorway.jpg')+'" alt=""><figcaption>'+tr('Continue → Departure','继续 → 离站')+'</figcaption></figure>';
    return '<div class="qc-paths">'+['board','stay'].map((branch,i)=>'<figure class="qc-route"><img src="'+asset('studio-atlas/review-'+branch+'.jpg')+'" alt=""><figcaption>'+[tr('Board','上车'),tr('Stay','留下')][i]+'</figcaption></figure>').join('')+'</div>';
  }
  function card(c,r,i) {
    return '<article class="qc-card"><header><span>'+('AB'[i])+' · '+label(c.names[i])+'</span><b>'+r.scores[i]+'<small>/5</small></b></header>'+visual(r,i)+'<p>'+label(r.notes[i])+'</p></article>';
  }
  function render() {
    const c=cases[mode], r=c.rows[selected[mode]];
    const buttons = Object.entries(cases).map(([id,c])=>'<button type="button" data-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+label(c.tab)+'</button>').join('');
    const dims = c.rows.map((d,i)=>'<button type="button" data-dimension="'+i+'" aria-controls="qc-evidence" aria-pressed="'+(selected[mode]===i)+'"><span>'+label(d.axis)+'</span><b aria-label="A '+d.scores[0]+'">'+d.scores[0]+'</b><b aria-label="B '+d.scores[1]+'">'+d.scores[1]+'</b></button>').join('');
    root.innerHTML='<div class="qr-head"><h2>'+tr('Evaluation','评测')+'</h2><div class="qr-tabs" role="group" aria-label="'+tr('Format','作品类型')+'">'+buttons+'</div></div><div class="qc-layout"><div class="qc-dimensions" role="group" aria-label="'+tr('Select a criterion','选择评分维度')+'"><div class="qc-columns"><span>'+tr('Criterion','评分维度')+'</span><span>A</span><span>B</span></div>'+dims+'</div><section id="qc-evidence" class="qc-evidence" aria-live="polite"><small>'+label(c.title)+'</small><h3>'+label(r.ask)+'</h3><div class="qc-pair">'+card(c,r,0)+card(c,r,1)+'</div><p class="qc-source">'+label(c.source)+'</p></section></div><details class="qr-method"><summary>'+tr('Score chart and criteria','评分图和评分标准')+'</summary><div class="qc-method">'+radar(c)+'<p>'+label(c.method)+'</p></div></details>';
  }
  root.addEventListener('click', event => {
    const button=event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-cue')) {
      const side=Number(button.dataset.cue);
      window.dispatchEvent(new CustomEvent('lycan-cue',{detail:{episode:side,time:cases.film.rows[selected.film].time[side]}}));
      return;
    }
    let selector;
    if (button.dataset.mode) {
      mode=button.dataset.mode;
      selector='[data-mode="'+mode+'"]';
    } else if (button.hasAttribute('data-dimension')) {
      selected[mode]=Number(button.dataset.dimension);
      selector='[data-dimension="'+selected[mode]+'"]';
    } else return;
    render();
    root.querySelector(selector).focus({preventScroll:true});
  });
  window.addEventListener('portfolio-language', render);
  render();
})();
