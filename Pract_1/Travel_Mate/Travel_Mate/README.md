# Travel_Mate

A four-page responsive travel website built with HTML5, CSS3 and vanilla JavaScript.

## Pages
- `index.html` — Home page and featured destinations
- `destinations.html` — Destination cards with category filters
- `about.html` — About, story and values
- `contact.html` — Contact information and validated demo form

## Features
- Responsive navigation menu for mobile screens
- CSS Flexbox for navigation and content alignment
- CSS Grid for destination and value cards
- JavaScript destination category filters
- JavaScript contact form validation
- Current year automatically displayed in the footer
- Responsive layouts for mobile, tablet and desktop

## Run locally
1. Extract the project folder.
2. Open `index.html` in a browser, or use the VS Code Live Server extension.
3. Keep the `css` and `js` folders alongside the HTML files.

Images are loaded from Unsplash, and Google Fonts are loaded online, so an internet connection is needed for those external assets.

**Contact form note:** The form validates input in the browser and displays a demo success message. It does not send or store messages because this is a static front-end website.

## Publish using GitHub Pages
1. Create a GitHub repository named `Travel_Mate`.
2. Open a terminal in this project folder and run:

```bash
git init
git add .
git commit -m "Create Travel_Mate responsive website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/Travel_Mate.git
git push -u origin main
```

3. On GitHub, open the repository → **Settings** → **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for deployment. Your website will be available at:

`https://YOUR-USERNAME.github.io/Travel_Mate/`

Replace `YOUR-USERNAME` with your GitHub username.
