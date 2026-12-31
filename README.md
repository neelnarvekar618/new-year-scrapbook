# Our 2026 scrapbook

Open website/index.html directly in a browser. For hosting, copy the contents of website into the static web root. This project uses HTML, CSS, local Bootstrap 5.3.8, JavaScript, SVG, and native media controls. It requires no build step or API keys.

## Personalize

Edit website/config.js to set names, nickname, dates, headings, the twelve paragraphs, closing message and media paths. Paths are relative to index.html.

- Replace JPGs inside assets/images using the same filenames, or change the paths in config.js. Use square photos with both faces near the center. The journal uses january.jpg through december.jpg. The collage reuses eight pictures. Change its list for a different set.
- Place your song at assets/music/our-song.mp3 and set song to 'assets/music/our-song.mp3'.
- Place your movie at assets/videos/our-story.mp4 and set video to 'assets/videos/our-story.mp4'. Update poster to use your own thumbnail. The silent sample montage is an independent movie. Replacing the images will not change the movie.
- Update kitten to change the closing artwork. The animal stickers work best on white or transparent backgrounds.
- The illustrated scenes are AI-generated from a couple portrait. Remove unused sample files before sharing. The year setting updates the heading. Update the journal paragraphs separately for a new year.

## Playback and privacy

Visitors see only playback controls. With a configured track, playing the silent montage starts the music and the song continues during scrolling. The silent sample movie plays alongside the song. Set silentVideo to false for a movie with its own audio. With no track, the music player stays hidden and the vinyl follows the movie. Some phones use the device volume buttons. The site has no external media requests or trackers. Anyone with access to the hosted copy can access its bundled media.

Bootstrap and Lucide licenses are in vendor. Font licenses are in fonts.

## Netlify

Import the repository with the main branch. The included netlify.toml publishes only the website folder. No build command is needed.
