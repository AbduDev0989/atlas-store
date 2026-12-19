# ATLAS — Ikat streetwear store

**🔗 Live demo:** [https://abdudev0989.github.io/atlas-store/](https://abdudev0989.github.io/atlas-store/)

E-commerce front end for a clothing brand that uses hand-dyed ikat silk from Margilan.

## Features
- **Ikat hero**: the logo is SVG text filled with an animated ikat pattern; an `feTurbulence` + `feDisplacementMap` filter gives it frayed, thread-like edges.
- **Product grid rendered from data** in JavaScript, with product photos that zoom on hover and a size picker that slides up over the image.
- **Craft section** photos zoom out as they scroll into view (CSS `animation-timeline: view()`).
- **Category filters** animated with the **View Transitions API**.
- **Add to bag**: pick a size, a dot flies along a curve to the bag icon (Web Animations API), the counter bumps.
- **Bag drawer**: quantity +/−, remove, subtotal, free-delivery progress bar. Saved in `localStorage` (wrapped in try/catch).
- Newsletter form validation, toast messages, keyboard support (Esc closes the drawer), responsive layout.

## Tech
HTML, CSS, vanilla JavaScript. Font: Bricolage Grotesque (Google Fonts).

## Run
Open `index.html` in a browser, or deploy to GitHub Pages / Vercel / Netlify.

## Photos
Product and lifestyle photos from [Unsplash](https://unsplash.com) (free to use under the Unsplash License). Brand, products and prices are fictional.
