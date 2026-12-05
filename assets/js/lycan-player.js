(() => {
  const section = document.querySelector('.lycan-case');
  if (!section) return;
  const film = section.querySelector('video');
  const strip = section.querySelector('.lycan-list');
  const episodes = [...strip.querySelectorAll('a')];
  const notes = [...section.querySelectorAll('.lycan-notes p')];
  const loop = section.querySelector('.lycan-loop');
  const sound = section.querySelector('.lycan-unmute');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let onScreen = false;
  let startOnReturn = !reduced.matches;

  function captions(enabled = true) {
    const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
    for (const track of film.textTracks) {
      track.mode = enabled && track.language === lang ? 'showing' : 'disabled';
    }
  }
  function play() {
    startOnReturn = false;
    // A restricted browser keeps its native play button available.
    film.play().catch(() => {});
  }
  function bringIntoStrip(link) {
    if (strip.scrollWidth <= strip.clientWidth) return;
    const item = link.getBoundingClientRect();
    const rail = strip.getBoundingClientRect();
    strip.scrollBy({
      left: item.left - rail.left + (item.width - rail.width) / 2,
      behavior: reduced.matches ? 'instant' : 'smooth'
    });
  }
  let cueTime = null;
  function seekToCue() {
    if (cueTime === null || film.readyState < 1 || film.currentSrc !== episodes[current].href) return;
    film.currentTime = Math.min(cueTime, film.duration);
    cueTime = null;
  }
  film.addEventListener('loadedmetadata', seekToCue);
  function select(index, time = null) {
    cueTime = time;
    const next = episodes[index];
    if (current !== index) {
      const enabled = [...film.textTracks].some(track => track.mode === 'showing');
      episodes[current].removeAttribute('aria-current');
      notes[current].hidden = true;
      current = index;
      next.setAttribute('aria-current', 'true');
      notes[index].hidden = false;
      film.setAttribute('aria-labelledby', next.querySelector('.lycan-option').id);
      film.poster = next.querySelector('img').src;
      film.src = next.href;
      for (const track of film.querySelectorAll('track')) {
        track.src = next.href.replace(/\.mp4$/, '.' + track.srclang + '.vtt');
      }
      film.load();
      captions(enabled);
      strip.style.setProperty('--progress', '0%');
    }
    bringIntoStrip(next);
    seekToCue();
    play();
  }
  window.addEventListener('lycan-cue', event => {
    const { episode, time } = event.detail;
    if (!episodes[episode] || !Number.isFinite(time) || time < 0) return;
    film.scrollIntoView({block:'center', behavior:'instant'});
    select(episode, time);
    film.focus({preventScroll:true});
  });
  strip.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    select(episodes.indexOf(link));
  });
  loop.hidden = false;
  loop.addEventListener('click', () => {
    loop.setAttribute('aria-pressed', String(loop.getAttribute('aria-pressed') !== 'true'));
  });
  film.addEventListener('ended', () => {
    if (loop.getAttribute('aria-pressed') === 'true' && !document.hidden) {
      select((current + 1) % episodes.length);
    }
  });
  film.addEventListener('timeupdate', () => {
    if (film.duration) strip.style.setProperty('--progress', 100 * film.currentTime / film.duration + '%');
  });
  function soundState() {
    sound.hidden = !film.muted && film.volume > 0;
  }
  sound.addEventListener('click', () => {
    film.muted = false;
    if (!film.volume) film.volume = 1;
    play();
  });
  film.addEventListener('volumechange', soundState);
  window.addEventListener('portfolio-language', () => captions());
  captions();
  soundState();

  const others = [...document.querySelectorAll('#edit-review video')];
  const players = [film, ...others];
  for (const player of players) {
    player.addEventListener('play', () => {
      startOnReturn = false;
      for (const other of players) if (other !== player && !other.paused) other.pause();
    });
  }
  function updateVisibility() {
    const fullscreen = document.fullscreenElement === film || film.webkitDisplayingFullscreen;
    if (document.hidden || (!onScreen && !fullscreen)) {
      if (!film.paused && !film.ended) {
        startOnReturn = true;
        film.pause();
      }
    } else if (startOnReturn) {
      play();
    }
  }
  new IntersectionObserver(([entry]) => {
    const height = Math.min(entry.boundingClientRect.height, entry.rootBounds?.height || innerHeight);
    onScreen = entry.isIntersecting && entry.intersectionRect.height >= height * .4;
    updateVisibility();
  }, {threshold: [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]}).observe(film);
  document.addEventListener('visibilitychange', updateVisibility);
})();
