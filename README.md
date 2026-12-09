# donkercw.com

Static site for Donker Cyber Works. There is no build step: what is in this
folder is what GitHub Pages serves.

| File | Page |
|---|---|
| `index.html` | Home |
| `encryption.html` | Encryption readiness assessments |
| `grc.html` | GRC artifact support |
| `tools.html` | Tools |
| `assets/site.css`, `assets/site.js` | Styles and script shared by every page |
| `sitemap.xml`, `robots.txt` | Tell search engines which pages to index |
| `assets/og-image.jpg` | Picture shown when a page link is shared |

## Turn on Google Analytics

1. Open `assets/site.js`.
2. Near the top, find `const GA_MEASUREMENT_ID = '';`
3. Paste your Measurement ID between the quotes, for example `'G-AB12CD34EF'`.
4. Commit the change.

Every click on a booking button or link then sends a `schedule_click` event.

## Contact form

The "Send a message" form on `contact.html` posts to a Google Apps Script web app
in the info@donkercw.com Google account. That script emails each message to
info@donkercw.com.

To change the script link:

1. Open `contact.html`.
2. Find `<form id="message-form" action="...">`.
3. Replace the address inside `action="..."` with the new web app URL. It ends in `/exec`.

## Phone number

The number appears in the footer of every page, in the intro on `contact.html`,
and in the business data near the top of `index.html` (`"telephone"`).
To change it, search every `.html` file for `7198221684` and for `822-1684`.

## Add a service

A service is two things: a card on the home page, and its own page.

### 1. Make the page

1. Copy `grc.html` and give the copy a short name, for example `new-service.html`.
2. Open the copy. Near the top, change the `<title>` and the `description`.
3. Replace the text in each numbered section. Keep the sections in this order:
   who it's for, what you get, how it works, what we need from you.
4. Search for `subject=`. It appears twice. Change both to the new service name,
   with `%20` in place of each space.
5. "How it works" is set up for four steps. If the new service has five,
   change `class="steps four"` to `class="steps"`.

### 2. Add the card

1. Open `index.html` and find `<div class="service-grid">`.
2. Copy one whole `<article class="service">` block, down to its `</article>`.
3. Paste it where the card should appear.
4. Change the title, the line under the title, the text, and the link.

### 3. Add the menu link

1. In every `.html` file, find `<nav id="nav"`.
2. Add one line for the new page, for example:

   ```html
   <a href="new-service.html">New service</a>
   ```

3. On the new page only, move `aria-current="page"` from the GRC link to the new link.

### 4. Tell search engines

1. Open `sitemap.xml`.
2. Copy one whole `<url>` block and change the address to the new page.
3. In the new page's `<head>`, change the `canonical`, `og:url`, `og:title`,
   `og:description`, `twitter:title` and `twitter:description` lines to match it.
