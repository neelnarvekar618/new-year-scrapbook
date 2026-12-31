'use strict';
const $ = selector => document.querySelector(selector);
const c = config;
const asset = path => window.embeddedFiles?.[path] || (path.startsWith('assets/') ? path + '?v=7' : path);

// Reuse a single inline set of hand-drawn SVG shapes and Lucide icons.
function art(svg, name) {
  const shape = document.getElementById(name);
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#' + name);
  svg.setAttribute('viewBox', shape.getAttribute('viewBox'));
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.toggle('doodle', name === 'Heart');
  svg.replaceChildren(use);
}
document.querySelectorAll('[data-art]').forEach(svg => art(svg, svg.dataset.art));

document.title = c.finalHeading + ' • ' + c.names.join(' & ');
$('h1').setAttribute('aria-label', c.welcome.join(' '));
document.querySelectorAll('h1 text').forEach((el,i) => el.textContent = c.welcome[i]);
$('#cover').src = asset(c.cover);
$('.openButton span').textContent = c.button;
$('.openButton').onclick = () => {
  $('#song').focus({preventScroll:true});
  $('#song').scrollIntoView();
};
$('#songHeading span').textContent = c.song ? c.musicHeading : c.videoTitle;
document.querySelectorAll('.songPic img').forEach((img,i) => img.src = asset(c.songPhotos[i]));
$('#wrapped span').textContent = c.year + ' ' + c.journalTitle;
$('.ending h2 span').textContent = c.finalHeading;
$('.ending .d-block').textContent = c.nickname;
$('.bouquet img').src = asset(c.kitten);

// Memory journal
const stickers = ['Heart','Berries','Sparks','Daisy','Rays','Berries','Heart','Daisy','Sparks','Heart','Rays','Berries'];
c.memories.forEach(({month,photo,text}, i) => {
  const row = $('#memory').content.firstElementChild.cloneNode(true);
  if (i % 2) row.classList.add('flex-md-row-reverse','text-md-end');
  row.querySelector('h3').textContent = month;
  row.querySelector('p').textContent = text;
  const img = row.querySelector('img');
  img.src = asset(photo);
  img.alt = month + ' with you';
  if (i % 3 === 0) {
    const tape = document.createElement('span');
    tape.className = 'tape';
    row.querySelector('figure').append(tape);
  }
  art(row.querySelector('svg'), stickers[i % stickers.length]);
  $('.journal').append(row);
});

// Photo ring
$('.photoCircle h2').textContent = c.message;
c.collage.forEach((path,i) => {
  const angle = 2 * Math.PI * i / c.collage.length;
  const frame = document.createElement('div');
  frame.className = 'snapshot position-absolute';
  frame.style.left = (50 + 39.2 * Math.sin(angle)) + '%';
  frame.style.top = (50 - 39.2 * Math.cos(angle)) + '%';
  frame.style.rotate = [-3,5,2,-4,4,2,-5,4][i%8] + 'deg';
  frame.style.transitionDelay = (i * 80) + 'ms';
  const img = new Image();
  img.loading = 'lazy';
  img.alt = 'A moment from ' + c.year + ', ' + (i+1);
  img.src = asset(path);
  frame.append(img);
  $('.photoCircle h2').after(frame);
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    }
  },{threshold:.1});
  document.querySelectorAll('.reveal').forEach(element => {
    element.classList.add('waiting');
    observer.observe(element);
  });
}

// Show music controls only when a soundtrack is configured.
const audio = $('audio'), video = $('video');
const startVideo = $('#startVideo'), playSong = $('#playSong');
const message = $('[role=alert]');
const degreesPerSecond = 360 / 12; // One slow revolution every 12 seconds.
const platter = $('.vinyl');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let angle = 0, speed = 0, target = 0, frame = 0, last = 0;
function turn(now) {
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  const tau = target ? 0.18 : 0.32;
  const next = target + (speed - target) * Math.exp(-dt / tau);
  angle = (angle + target * dt + (speed - next) * tau) % 360;
  speed = Math.abs(next - target) < 0.5 ? target : next;
  platter.style.setProperty('--angle', angle + 'deg');
  frame = speed || target ? requestAnimationFrame(turn) : 0;
}
function spin() {
  if (reduced.matches) {
    cancelAnimationFrame(frame);
    frame = speed = 0;
  } else if (!frame && (speed || target)) {
    last = performance.now();
    frame = requestAnimationFrame(turn);
  }
}
reduced.addEventListener('change', spin);
for (const media of (c.song && c.silentVideo ? [audio] : [audio, video])) {
  media.addEventListener('playing', () => { target = degreesPerSecond; spin(); });
  for (const event of ['pause','waiting','ended','error']) {
    media.addEventListener(event, () => {
      if (c.silentVideo || (media === audio ? video : audio).paused) { target = 0; spin(); }
    });
  }
}
function startTrack() {
  if (audio.ended || audio.currentTime === 0) {
    audio.currentTime = Number(c.songStart) || 0;
  }
  return audio.play();
}
function showPlayback(playing) {
  art(playSong.querySelector('svg'), playing ? 'Pause' : 'Play');
  playSong.setAttribute('aria-label', playing ? 'Pause song' : 'Play song');
}
if (c.song) {
  audio.src = asset(c.song);
  $('#songTitle').textContent = c.songTitle;
  showPlayback(false);
}
playSong.onclick = async () => {
  if (!audio.paused) return audio.pause();
  if (!c.silentVideo) video.pause();
  message.textContent = '';
  try { await startTrack(); }
  catch (error) { if(error.name !== 'AbortError') message.textContent = 'The song could not be played.'; }
};
audio.onplaying = () => showPlayback(true);
audio.onpause = audio.onended = audio.onwaiting = () => showPlayback(false);
$('#mute').onclick = () => {
  audio.muted = !audio.muted;
  art($('#mute svg'), audio.muted ? 'VolumeX' : 'Volume2');
  $('#mute').setAttribute('aria-label', audio.muted ? 'Unmute song' : 'Mute song');
};

// Wait for actual playback. Buffering, resuming and replaying the short
// montage must never restart the longer soundtrack or undo a manual pause.
let trackStarted = false;
video.addEventListener('playing', () => {
  if (!c.song || !c.silentVideo || trackStarted) return;
  trackStarted = true;
  $('.musicBar').hidden = false;
  startTrack().catch(() => {
    showPlayback(false);
    message.textContent = 'Tap play below the video to hear the song.';
  });
});

if (c.silentVideo) video.muted = true;
if (c.video) video.src = asset(c.video);
video.poster = asset(c.poster);
video.setAttribute('aria-label',c.videoTitle);
startVideo.setAttribute('aria-label','Play ' + c.videoTitle);
startVideo.firstElementChild.textContent = c.song ? c.videoTitle : String(c.year);
function resetVideo() {
  startVideo.hidden = false;
  video.controls = false;
}
startVideo.onclick = async () => {
  if (!c.silentVideo) audio.pause();
  message.textContent = '';
  try { await video.play(); }
  catch (error) { if (error.name !== 'AbortError') message.textContent = 'The video could not be played.'; }
};
video.onplay = () => {
  if (!c.silentVideo) audio.pause();
  video.controls = true;
  startVideo.hidden = true;
};
video.onended = resetVideo;

// A small tilt keeps the faces readable and the paper edges in view.
const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
for (const paper of document.querySelectorAll('.polaroid,.print,.snapshot img')) {
  let pending = 0;
  const clear = () => {
    cancelAnimationFrame(pending);
    paper.style.removeProperty('--pitch');
    paper.style.removeProperty('--yaw');
  };
  paper.addEventListener('pointermove', event => {
    if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      const box = paper.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - .5;
      const y = (event.clientY - box.top) / box.height - .5;
      paper.style.setProperty('--pitch', -y * 13 + 'deg');
      paper.style.setProperty('--yaw', x * 15 + 'deg');
    });
  });
  paper.addEventListener('pointerleave', clear);
  paper.addEventListener('pointercancel', clear);
}
