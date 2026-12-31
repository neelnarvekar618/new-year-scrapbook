'use strict';
const $ = selector => document.querySelector(selector);
const c = config;
const asset = path => window.embeddedFiles?.[path] || path;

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
$('#songHeading span').textContent = c.musicHeading;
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

// Native media controls. Local preview files stay in memory until replaced or closed.
const audio = $('audio'), video = $('video');
const startVideo = $('#startVideo'), playSong = $('#playSong');
const volume = $('.volume'), seek = $('#seek'), message = $('[role=alert]');
const clock = seconds => Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2,'0');
function updateTime() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  seek.disabled = !duration;
  seek.max = duration || 1;
  seek.value = audio.currentTime;
  $('#clock').textContent = clock(audio.currentTime) + ' / ' + clock(duration);
}
function showPlayback(playing) {
  $('.vinyl').classList.toggle('spinning', playing);
  art(playSong.querySelector('svg'), playing ? 'Pause' : 'Play');
  playSong.setAttribute('aria-label', !audio.src ? 'Choose song' : playing ? 'Pause song' : 'Play song');
}
function chooseLocal(input, target, callback) {
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    target.pause();
    if (target.src.startsWith('blob:')) URL.revokeObjectURL(target.src);
    message.textContent = '';
    target.src = URL.createObjectURL(file);
    callback(file);
    input.value = '';
  };
}
function setSongTitle(name) {
  $('#choose').textContent = name;
  $('#replaceSong').hidden = !audio.src;
  showPlayback(false);
}
if (c.song) audio.src = asset(c.song);
setSongTitle(c.song ? c.songTitle : 'Add our song');
$('#choose').onclick = $('#replaceSong').onclick = () => $('#songFile').click();
chooseLocal($('#songFile'),audio,file => setSongTitle(file.name));
playSong.onclick = async () => {
  if (!audio.src) return $('#songFile').click();
  if (!audio.paused) return audio.pause();
  video.pause();
  message.textContent = '';
  try { await audio.play(); }
  catch (error) { if(error.name !== 'AbortError') message.textContent = 'Choose a playable MP3 or WAV file.'; }
};
audio.onplaying = () => showPlayback(true);
audio.onpause = audio.onended = audio.onwaiting = () => showPlayback(false);
audio.onloadedmetadata = audio.ontimeupdate = audio.onemptied = updateTime;
seek.oninput = () => { audio.currentTime = +seek.value; updateTime(); };
let lastVolume = 1;
function setVolume(level) {
  if (level > 0) lastVolume = level;
  audio.volume = level;
  audio.muted = level === 0;
  volume.value = level;
  art($('#mute svg'), level ? 'Volume2' : 'VolumeX');
  $('#mute').setAttribute('aria-label', level ? 'Mute song' : 'Unmute song');
}
volume.oninput = () => setVolume(+volume.value);
$('#mute').onclick = () => setVolume(+volume.value ? 0 : lastVolume);

if (c.video) video.src = asset(c.video);
video.poster = asset(c.poster);
video.setAttribute('aria-label',c.videoTitle);
startVideo.setAttribute('aria-label','Play ' + c.videoTitle);
startVideo.firstElementChild.textContent = c.videoTitle;
$('#replaceVideo').onclick = () => $('#movieFile').click();
function resetVideo() {
  startVideo.hidden = false;
  video.controls = false;
}
chooseLocal($('#movieFile'),video,() => {
  resetVideo();
  video.removeAttribute('poster');
  $('#replaceVideo span').textContent = 'Change video';
});
startVideo.onclick = async () => {
  if (!video.src) return $('#movieFile').click();
  audio.pause();
  message.textContent = '';
  try { await video.play(); }
  catch (error) { if (error.name !== 'AbortError') message.textContent = 'Choose a playable MP4 or WebM video.'; }
};
video.onplay = () => {
  audio.pause();
  video.controls = true;
  startVideo.hidden = true;
};
video.onended = resetVideo;
