(() => {
  const hero = document.querySelector('#home');
  const stage = hero.querySelector('.cut-stage');
  const main = stage.querySelector('.main-reel');
  const choiceStill = stage.querySelector('.door-frame');
  const ending = stage.querySelector('.ending-reel');
  const choices = stage.querySelector('.cut-choices');
  const picker = choices.querySelector('.door-picker');
  const again = choices.querySelector('.door-again');
  const chapters = [...stage.querySelectorAll('[data-step]')];
  const control = stage.querySelector('.cut-play');
  const sound = stage.querySelector('.cut-sound');
  const hint = stage.querySelector('.cut-hint');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = 2;
  let scene = 'main';
  let branch = '';
  let soundOn = null;
  let visible = false;
  let resumeOnReturn = !reduced.matches;
  let pendingStart;
  let problem = '';

  function chapter() {
    return scene === 'main' ? Number((pendingStart ?? main.currentTime) >= opening) : 2;
  }
  function player() {
    return scene === 'ending' ? ending : main;
  }
  function render() {
    const step = chapter();
    stage.dataset.chapter = String(step);
    stage.dataset.ending = branch;
    choices.hidden = step !== 2;
    picker.hidden = scene === 'ending';
    again.hidden = scene !== 'ending';
    chapters.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === step));
      const fraction = i === 0 ? main.currentTime / opening :
        (main.currentTime - opening) / ((main.duration || opening + 1) - opening);
      const fill = i < step || (scene === 'ending' && i === 2) ? 1 :
        i === step && i < 2 ? Math.min(1, Math.max(0, fraction)) : 0;
      button.style.setProperty('--fill', String(fill));
    });
    const video = player();
    control.textContent = scene === 'choice' || video.ended ? 'Replay ↺' :
      video.paused ? 'Play film ▷' : 'Pause Ⅱ';
    sound.textContent = soundOn ? 'Mute sound' : scene === 'choice' ? 'Enable sound' : 'Play with sound';
    sound.setAttribute('aria-pressed', String(Boolean(soundOn)));
    hint.textContent = problem || (reduced.matches ? 'Choose a chapter' :
      matchMedia('(pointer:coarse)').matches ? 'Swipe to direct ↔' : 'Scroll to direct ↓');
  }
  function applySound(value) {
    soundOn = value;
    main.muted = ending.muted = !value;
  }
  function play(video) {
    problem = '';
    video.play().catch(error => {
      if (error.name === 'AbortError' || video !== player() || scene === 'choice') return;
      problem = video.error ? 'Playback unavailable · try again' : '';
      render();
    });
    render();
  }
  const subtitle = stage.querySelector('.film-captions span');
  const timedLines = new Map(Array.from(stage.querySelectorAll('track[data-cues]'), element => [element, JSON.parse(element.dataset.cues)]));
  function drawSubtitle() {
    const video = scene === 'main' ? main : scene === 'ending' ? ending : null;
    const element = video && Array.from(video.querySelectorAll('track')).find(el => el.track.mode === 'hidden');
    const line = element && timedLines.get(element)?.find(([start, end]) => video.currentTime >= start && video.currentTime < end);
    const text = line ? line[2] : '';
    if (subtitle.textContent !== text) subtitle.textContent = text;
  }
  function captions() {
    subtitle.lang = 'en';
    for (const video of [main, ending]) {
      const selected = video === main ? scene === 'main' : scene === 'ending';
      const native = video.webkitDisplayingFullscreen || document.fullscreenElement === video || document.pictureInPictureElement === video;
      for (const element of video.querySelectorAll('track')) {
        const track = element.track;
        const matches = selected && track.language === 'en' && (!element.dataset.branch || element.dataset.branch === branch);
        track.mode = matches ? (native ? 'showing' : 'hidden') : 'disabled';
      }
    }
    drawSubtitle();
  }
  for (const video of [main, ending]) {
    for (const element of video.querySelectorAll('track')) {
      element.track.addEventListener('cuechange', drawSubtitle);
      element.addEventListener('load', drawSubtitle);
    }
    for (const event of ['webkitbeginfullscreen','webkitendfullscreen','enterpictureinpicture','leavepictureinpicture']) {
      video.addEventListener(event, captions);
    }
    video.addEventListener('seeked', drawSubtitle);
    video.addEventListener('timeupdate', drawSubtitle);
  }
  document.addEventListener('fullscreenchange', captions);
  function enter(step) {
    scene = step === 2 ? 'choice' : 'main';
    branch = '';
    pendingStart = undefined;
    problem = '';
    resumeOnReturn = false;
    ending.pause();
    ending.hidden = true;
    captions();
    if (step === 2) {
      main.pause();
      // Chapter jumps use the same close-up as the final decoded frame.
      choiceStill.hidden = main.ended && main.readyState >= 2;
    } else {
      choiceStill.hidden = true;
      const start = step === 1 ? opening : 0;
      if (main.readyState) main.currentTime = start;
      else pendingStart = start;
      play(main);
    }
    render();
  }
  main.addEventListener('loadedmetadata', () => {
    if (pendingStart !== undefined) main.currentTime = pendingStart;
    pendingStart = undefined;
  });
  main.addEventListener('ended', () => { if (scene === 'main') enter(2); });
  main.addEventListener('timeupdate', render);
  for (const video of [main, ending]) {
    for (const event of ['playing', 'pause', 'ended']) video.addEventListener(event, render);
  }
  sound.addEventListener('click', () => {
    applySound(!soundOn);
    if (soundOn && scene !== 'choice' && player().paused) play(player());
    render();
  });
  control.addEventListener('click', () => {
    if (scene !== 'choice' && !player().paused) player().pause();
    else {
      if (soundOn === null) applySound(true);
      if (scene === 'choice') enter(0);
      else play(player());
    }
    render();
  });
  picker.addEventListener('click', event => {
    const option = event.target.closest('[data-ending]');
    if (!option || scene !== 'choice') return;
    scene = 'ending';
    branch = option.dataset.ending;
    if (soundOn === null) applySound(true);
    ending.src = 'images/projects/last-train/' + branch + '.mp4?v=rail-replies5';
    ending.hidden = false;
    captions();
    play(ending);
    again.focus({preventScroll:true});
  });
  again.addEventListener('click', () => {
    const alternate = [...picker.querySelectorAll('button')].find(button => button.dataset.ending !== branch);
    enter(2);
    alternate.focus({preventScroll:true});
  });
  function select(step) {
    if (soundOn === null) applySound(true);
    enter(step);
  }
  chapters.forEach((button, i) => button.addEventListener('click', () => select(i)));
  stage.querySelector('.cut-chapters').addEventListener('keydown', event => {
    if (!chapters.includes(event.target) || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const index = chapters.indexOf(event.target);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 :
      Math.max(0, Math.min(2, index + (event.key === 'ArrowRight' ? 1 : -1)));
    chapters[next].focus({preventScroll:true});
    select(next);
  });

  // Only a chapter boundary moves the playhead. Between boundaries the decoder owns the clock.
  function scrollBand() {
    const travel = Math.max(1, hero.offsetHeight - stage.offsetHeight);
    const progress = -hero.getBoundingClientRect().top / travel;
    return progress > .76 ? 2 : progress > .32 ? 1 : 0;
  }
  let band = scrollBand();
  window.addEventListener('scroll', () => {
    const next = scrollBand();
    const forward = next > band;
    if (next === band) return;
    band = next;
    if (!visible || reduced.matches || scene !== 'main') return;
    if ((forward && next > chapter()) || (!forward && next < chapter())) enter(next);
  }, {passive:true});
  let swipe;
  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' && !event.target.closest('button,a'))
      swipe = {id:event.pointerId, x:event.clientX, y:event.clientY};
  });
  stage.addEventListener('pointercancel', () => { swipe = undefined; });
  stage.addEventListener('pointerup', event => {
    if (swipe?.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
    swipe = undefined;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
      select(Math.max(0, Math.min(2, chapter() - Math.sign(dx))));
  });
  let lastWheel = 0;
  stage.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) < 8 || Math.abs(event.deltaX) < Math.abs(event.deltaY)*1.5) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 240) enter(Math.max(0, Math.min(2, chapter() + Math.sign(event.deltaX))));
    lastWheel = now;
  }, {passive:false});
  function visibility() {
    if (scene === 'choice') return;
    const video = player();
    if (!visible || document.hidden) {
      if (!video.paused) { resumeOnReturn = true; video.pause(); }
    } else if (resumeOnReturn) {
      resumeOnReturn = false;
      play(video);
    }
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); }).observe(stage);
  document.addEventListener('visibilitychange', visibility);
  reduced.addEventListener('change', () => { if (reduced.matches) player().pause(); render(); });
  hero.classList.add('is-interactive');
  control.hidden = sound.hidden = false;
  captions();
  render();
})();
