# CodeTracker - Coding Progress Dashboard

A beautiful dashboard to track your coding progress across LeetCode, Codeforces, and GitHub platforms.

## Features

- **DSA Statistics**: Track problems solved, contest performance, and ratings
- **GitHub Integration**: View repositories, followers, contributions, and stars
- **Real-time Data**: Fetch live data from LeetCode, Codeforces, and GitHub APIs
- **Beautiful UI**: Modern dark theme with glassmorphism design
- **Interactive Charts**: Visualize problem distribution and contest performance

## Deployment

This project is ready to deploy on Vercel:

1. Push your code to GitHub
2. Import the project in Vercel
3. Vercel will automatically detect and deploy the static site

Or use Vercel CLI:
```bash
npm i -g vercel
vercel
```

## File Structure

```
├── index.html      # Main HTML file
├── styles.css      # All CSS styles
├── script.js       # All JavaScript logic
├── vercel.json     # Vercel configuration
└── README.md       # This file
```

## Usage

1. Open `index.html` in a browser
2. Enter your LeetCode username, Codeforces handle, and/or GitHub username
3. Click "Load Dashboard" to fetch and display your stats

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Bootstrap 5
- Chart.js
- Font Awesome

## APIs Used

- LeetCode Stats API
- Codeforces API
- GitHub API

## License

Free to use and modify.

