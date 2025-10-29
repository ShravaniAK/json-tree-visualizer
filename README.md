# JSON Tree Visualizer

A web application that visualizes JSON data as an interactive hierarchical tree structure. Built with React, Next js, TypeScript, and React Flow.

## Features

### Core Features 
- ✅ **JSON Input & Validation**: Real-time JSON validation with error messages
- ✅ **Tree Visualization**: Hierarchical tree structure using React Flow
- ✅ **Color-Coded Nodes**: 
  - 🔵 Objects (Blue/Purple)
  - 🟢 Arrays and Keys (Green)
  - 🟡 Primitive Values (Orange)
- ✅ **Search Functionality**: Search nodes by JSON path (e.g., `$.user.name`, `items[0].price`)
- ✅ **Interactive Controls**: Zoom in/out, pan, fit view

### Bonus Features
- **Dark/Light Mode Toggle**: Switch between themes
- **Clear Button**: Reset input and visualization

## Getting Started

### Prerequisites
- Node.js 16.x or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/shravaniak/json-tree-visualizer.git
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 How to Use

1. **Enter JSON**: Paste or type JSON data in the text area on the left
2. **Visualize**: Click the "Visualize" button to generate the tree
3. **Explore**: Use mouse to pan, scroll to zoom, or use the control buttons
4. **Search**: Enter a JSON path in the search box (e.g., `$.user.address.city`) and click "Search"
5. **Toggle Theme**: Click the theme button in the header to switch between dark and light modes

### Search Path Examples
- `$.user.name` - Access object property
- `$.items[0]` - Access array element
- `$.user.address.city` - Access nested property
- You can also omit the `$` prefix: `user.name` works too!

## 🏗️ Project Structure

```
├── app/
│   ├── page.tsx          # Main component (this file)
│   ├── layout.tsx        # Layout wrapper
│   └── globals.css       # Global styles
├── public/               # Static assets
├── package.json          # Dependencies
└── README.md            # This file
```

## 🛠️ Technologies Used

- **React 18**: UI library
- **TypeScript**: Type-safe JavaScript
- **Next.js 14**: React framework
- **React Flow**: Node-based graph visualization
- **Tailwind CSS**: Utility-first CSS framework

## 💭 Challenges I Faced

### 1. Understanding Recursion
The hardest part was building the tree recursively. 

### 2. React Flow Learning Curve
The documentation was helpful.

### 3. Layout Algorithm
- `x = depth * 180` for horizontal spacing
- `y = counter * 90` for vertical stacking

This works well enough for most JSON structures. 

### 4. Search Path Normalization
Users might enter paths in different formats:
- `$.user.name` (correct format)
- `user.name` (missing $)
- `.user.name` (missing $ but has .)

### 5. TypeScript Types
Still learning TypeScript, so I used `any` in some places where I wasn't sure about the exact type. The JSON data can be so many different things (objects, arrays, strings, numbers, booleans, null) that defining exact types was tricky.

### 6. Dark Mode Implementation
The toggle itself was straightforward, but making sure all the colors looked good in both light and dark modes required testing and adjusting Tailwind classes. The `dark:` prefix in Tailwind made this easier than I expected.

## Future Improvements

- [ ] Export tree as PNG/SVG image
- [ ] Copy JSON path on node click

