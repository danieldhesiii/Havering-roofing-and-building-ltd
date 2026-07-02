# Havering Roofing &amp; Building Ltd

Marketing website for Havering Roofing &amp; Building Ltd, a roofing and property
maintenance firm based in Romford, Essex.

Built as a static site (plain HTML, CSS and JavaScript) with no build step, so it
can be hosted anywhere. Open `index.html` in a browser, or serve the folder with any
static server.

## Features

- Responsive layout for desktop and mobile, with a light and dark theme.
- Services showcase using the company's own project photography.
- Interactive cost estimator that gives a rough price range per job type.
- Quote request form that opens a prefilled email or WhatsApp message.
- Direct WhatsApp contact via a floating button and contact links
  (mobile 07783 029 385).
- Google Maps embed and full contact details.

## Run locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080/
```

## Structure

```
index.html      Page markup and content
css/style.css   Styles, theming and responsive rules
js/main.js      Nav, scroll reveal, cost estimator and form handling
images/         Project photography and logo
```
