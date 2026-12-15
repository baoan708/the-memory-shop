# The Memory Shop — Version 11
Kean Vo | Creative Coding & Net Art

Run index.html in a browser or use VS Code Live Server. All 22 personal photographs and four historical Saigon photographs, postcards and postage stamp scans are included. This version uses plain factual captions and a retro photography shop inspired by Saigon storefronts. The original photographs depict different places and periods; the design inspiration is not a claim about their location.

## Three interactive counters
- **Darkroom:** Recall image fragments with pointer or keyboard, six effects, film stock, exposure and grain, one kept memory, autoplay and still export.
- **Print Workshop:** Design a custom postcard using any of the 19 photos, four color treatments, four papers, an editable caption and draggable archival postcard or postage stamp. Download the result as a PNG.
- **Memory Puzzle:** Swap shuffled tiles to reconstruct any photo; choose 3×3, 4×4 or 5×5, view a reference, keep track of time and moves, shuffle again or display the solution.

There is also a contact print archive with chapter filters and full-photo navigation. All source code is plain HTML, CSS and JavaScript with Canvas 2D and Web Audio, no external dependencies.

Open the whole extracted folder in VS Code, then use index.html. Keep the images and archive folders and SVG files when publishing to GitHub Pages.

See CREDITS.md for the source and license information for the four historical Saigon images.


## Add more photographs
For a temporary preview, use Choose photos under Add to the Collection in Contact Prints. This adds photos to the Darkroom, Print Workshop, Puzzle, and the side-wall prints for the current browser session.

For permanent publication, put the images in the images folder and add entries to photos.js (the shared catalog). Use this format:
{ "file": "images/new-photo.jpg", "chapter": "IV", "title": "Photo title", "description": "Short description." }
The chapter is I, II, III, or IV. Keep all images and photos.js when publishing to GitHub Pages.





## Music
The user-supplied instrumental MP3 for Mộng Chiều Xuân is included at audio/mong-chieu-xuan.mp3. The website attempts to play it at 10% with a 700 ms fade and loops it. If the browser blocks audible autoplay, the first user interaction starts playback. The header Music control turns the audio on or off. No YouTube API, display panel, or network connection is needed. Confirm permission to redistribute the provided recording before publishing the full folder publicly.
