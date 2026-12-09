# donkercw.com

Static site for Donker Cyber Works. There is no build step: what is in this
folder is what GitHub Pages serves.

| File | Page |
|---|---|
| `index.html` | Home |
| `assessments.html` | Readiness assessments (lists every assessment) |
| `encryption.html` | Encryption readiness assessments |
| `grc.html` | GRC artifact support |
| `tools.html` | Tools |
| `dscribe.html` | dScribe (linked from Tools) |
| `resources.html` | Resources: news list and official links (linked from the footer) |
| `about.html`, `contact.html`, `privacy.html` | About, Contact, Privacy |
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

## In the news (Resources page)

The news list on `resources.html` is hand-picked. To change it:

1. Open `resources.html` and find `<ol class="news">`.
2. Each story is one `<li>` line, newest first. Copy a whole line to add a story,
   or delete a line to remove one.
3. In the new line, change the date (both the shown date and `datetime="..."`),
   the link, the sentence and the source. Write the sentence in your own words.
4. Change the month in "Updated December 2026" just above the list.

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

### 3. Link to it

The top menu stays short: Assessments, GRC, Tools, About, Contact.

- A new assessment does not need its own page. Open `assessments.html`, copy one
  whole `<article class="service">` block, and change its title, text and link.
- A new service is reached from its card on the home page.
- Only add a top-menu link if the service is as important as the ones already there.
  The menu is the `<nav id="nav"` block, and it must be changed in every `.html` file.

### 4. Tell search engines

1. Open `sitemap.xml`.
2. Copy one whole `<url>` block and change the address to the new page.
3. In the new page's `<head>`, change the `canonical`, `og:url`, `og:title`,
   `og:description`, `twitter:title` and `twitter:description` lines to match it.
