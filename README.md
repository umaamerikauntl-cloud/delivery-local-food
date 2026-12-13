# Delivery Local Food

Single-page landing site for Delivery Local Food, a business that sells local food from Timor-Leste.

Built with plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser.

## Files

- `index.html`: page structure (navbar, hero, our story, products, why choose us, contact, footer)
- `styles.css`: design tokens, layout and responsive rules
- `script.js`: product loading, search, category filter, sort, product popup, image gallery and full-screen preview, cart counter, toasts, form validation, animations
- `data/products.js`: product data (name, category, price, availability, stock, descriptions, images)
- `assets/images/`: product photos (main photo and a close-up for each dish)
- `assets/vendor/`: GSAP 3 and ScrollTrigger, used for animations

## Product data

The page reads products from `data/products.js`. To load them from a backend instead, set the `api-base` meta tag in `index.html` to the API root. The page then requests `{api-base}/products` and expects the same fields.

## To do before launch

- Add a photo for the Our story section (see comment in `index.html`).
- Replace placeholder phone, email, address, stats, stock levels and social links.
- Connect the contact form to a backend or form service. It only validates input now.
