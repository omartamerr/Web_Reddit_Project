# Assets Directory Structure

## Recommended File Formats

### Use SVG for:
- ✅ Icons (Snoo, navigation icons, action buttons)
- ✅ Logos (Reddit logo, community icons)
- ✅ Simple graphics and illustrations
- ✅ UI elements that need to scale

### Use PNG for:
- ✅ Photos or complex images
- ✅ Background images
- ✅ User avatars (if not using SVG placeholders)
- ✅ Images with many colors/gradients

## Suggested File Structure

```
assets/
├── images/
│   ├── icons/
│   │   ├── snoo.svg (or snoo-icon.svg)
│   │   ├── home.svg
│   │   ├── popular.svg
│   │   ├── explore.svg
│   │   ├── upvote.svg
│   │   ├── downvote.svg
│   │   ├── comment.svg
│   │   ├── share.svg
│   │   └── ...
│   ├── logos/
│   │   ├── reddit-logo.svg
│   │   └── reddit-wordmark.svg
│   └── photos/ (if needed)
│       └── ...
└── fonts/
    └── (your existing fonts)
```

## How to Use SVG in React

### Option 1: Import as React Component (Recommended)
```jsx
import { ReactComponent as SnooIcon } from '../assets/images/icons/snoo.svg';

<SnooIcon className="snoo-icon" width={20} height={20} />
```

### Option 2: Import as URL
```jsx
import snooIcon from '../assets/images/icons/snoo.svg';

<img src={snooIcon} alt="Snoo" className="snoo-icon" />
```

### Option 3: Inline SVG (Current approach)
Keep using inline SVGs in components for maximum control and styling.

## Vite Configuration

Vite supports SVG imports out of the box. For React components, you may need:

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

export default defineConfig({
  plugins: [react(), svgr()],
})
```

Then install: `npm install -D vite-plugin-svgr`

