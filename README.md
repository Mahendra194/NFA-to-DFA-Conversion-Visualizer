# ⚡ NFA to DFA Conversion Visualizer

🌐 **Live Demo:** 
   **Vercel:** https://nfa-to-dfa-conversion-visualizer-psi.vercel.app/  
   **Firebase:** https://nfa-dfa-visualizer-420ec.web.app
📂 **GitHub Repo:** https://github.com/Mahendra194/NFA-to-DFA-Conversion-Visualizer

An interactive web app that visually walks you through the **Subset Construction Algorithm** — the technique used to convert a Nondeterministic Finite Automaton (NFA) into a Deterministic Finite Automaton (DFA).

I built this as a learning tool because, honestly, I found it hard to follow the algorithm on paper. Seeing each step animate on screen made everything click. Hopefully it helps you too.

![NFA to DFA Visualizer — Step-by-step conversion](screenshots/03-visualization.png)

---

## ✨ What It Does

You define an NFA (states, alphabet, transitions, start/final states), hit **Convert to DFA**, and the app breaks the entire conversion into bite-sized steps you can walk through one by one:

- **ε-Closure Computation** — see exactly which states are reachable through epsilon transitions
- **Subset Formation** — watch how groups of NFA states become individual DFA states
- **Transition Mapping** — follow `move()` and `ε-closure()` calculations as they happen
- **Final State Identification** — understand why certain DFA states are marked as accept states

Every step comes with a plain-English explanation and the corresponding mathematical formula, so you always know *what* is happening and *why*.

---

## 🖼️ Screenshots

### Defining an NFA

Enter your states, alphabet, start/final states, and fill in the transition table. You can toggle ε-transitions on or off.

![Input form with example NFA loaded](screenshots/01-input-form.png)

### ε-Transitions Support

NFAs with epsilon moves are fully supported — the transition table adds an extra ε column.

![Input form with epsilon transitions enabled](screenshots/02-epsilon-input.png)

### Step-by-Step Visualization

Walk through the algorithm at your own pace. The NFA graph (purple) stays on the left while the DFA (cyan) builds incrementally on the right. Active states glow so you can track exactly what's being processed.

![Visualization with graphs and controls](screenshots/03-visualization.png)

---

## 🚀 Getting Started

### Prerequisites

You'll need [Node.js](https://nodejs.org/) (v18 or higher) installed on your machine.

### Installation

```bash
# Clone the repo
git clone https://github.com/Mahendra194/NFA-to-DFA-Conversion-Visualizer.git
cd NFA-to-DFA-Conversion-Visualizer

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be running at `http://localhost:5173` — open that in your browser and you're good to go.

### Building for Production

```bash
npm run build
```

The optimized files will be in the `dist/` folder, ready to deploy anywhere (Vercel, Netlify, GitHub Pages, etc.).

---

## 🧭 How to Use

1. **Enter your NFA** — type in states (comma-separated), alphabet symbols, start state, and final states
2. **Fill the transition table** — for each state and symbol, enter the destination states (comma-separated). Leave a cell empty for no transition
3. **Toggle ε-transitions** if your NFA uses them
4. **Click "Convert to DFA"**
5. **Step through the algorithm** — use the playback controls to go forward, backward, or auto-play at your preferred speed
6. **Explore the graphs** — zoom, pan, and drag nodes around in both the NFA and DFA graph panels
7. **Export your results** — download the DFA as JSON or capture a PNG screenshot

> 💡 **Tip:** Don't want to type everything manually? Click **"Load Example"** in the top-right to pick from three preloaded NFAs of increasing difficulty.

---

## 🎨 Features at a Glance

| Feature | Description |
|---------|-------------|
| **Interactive Input** | Dynamic form with a transition table that adapts to your states and alphabet |
| **3 Preloaded Examples** | Beginner (no ε), Intermediate (with ε), and Advanced NFAs ready to go |
| **Step-by-Step Walkthrough** | Every step shows the explanation, formula, and which states are involved |
| **Dual Graph View** | NFA (purple) and DFA (cyan) rendered side-by-side with Cytoscape.js |
| **Animated Highlighting** | Active states glow gold, new states glow green during processing |
| **Playback Controls** | First / Previous / Next / Last / Auto-Play with adjustable speed (0.5× to 2×) |
| **Transition Tables** | Both NFA and DFA tables with real-time row highlighting |
| **Export Options** | Download DFA as JSON or capture the visualization as a PNG |
| **Input Validation** | Clear error messages if something is off with your NFA definition |
| **Dark Theme** | Glassmorphism-inspired UI that's easy on the eyes |

---

## 🛠️ Tech Stack

| Technology | What It's Used For |
|---|---|
| [React 18](https://react.dev/) | UI components and state management |
| [Vite](https://vitejs.dev/) | Fast build tool and dev server |
| [Tailwind CSS 3](https://tailwindcss.com/) | Styling and responsive design |
| [Cytoscape.js](https://js.cytoscape.org/) | Interactive graph rendering (NFA & DFA diagrams) |
| [html2canvas](https://html2canvas.hertzen.com/) | PNG export of the visualization |

---

## 📂 Project Structure

```
src/
├── algorithms/
│   └── subsetConstruction.js   # Core algorithm (ε-closure, move, subset construction)
├── components/
│   ├── Layout.jsx              # App shell with header and footer
│   ├── NFAInput.jsx            # NFA definition form
│   ├── GraphVisualization.jsx  # Dual Cytoscape graph panels
│   ├── TransitionTable.jsx     # NFA & DFA transition tables
│   ├── StepExplanation.jsx     # Step-by-step explanation cards
│   ├── ControlPanel.jsx        # Playback and export controls
│   └── ExampleLoader.jsx       # Preloaded example dropdown
├── context/
│   └── AutomataContext.jsx     # Global state (React Context + useReducer)
├── data/
│   └── examples.js             # Three preloaded NFA definitions
├── utils/
│   ├── validation.js           # Input validation logic
│   └── export.js               # JSON and PNG export utilities
├── App.jsx                     # Root component
├── main.jsx                    # Entry point
└── index.css                   # Global styles, dark theme, glassmorphism
```

---

## 📖 The Algorithm (Quick Overview)

The **Subset Construction** (also called the Powerset Construction) works like this:

1. Start with the ε-closure of the NFA's start state — that becomes your first DFA state
2. For each unprocessed DFA state and each input symbol:
   - Compute `move(T, a)` — the set of NFA states reachable from the current subset `T` on input `a`
   - Compute `ε-closure(move(T, a))` — that gives you the next DFA state
   - If this subset hasn't been seen before, add it as a new DFA state
3. A DFA state is an accept state if it contains at least one NFA accept state
4. Repeat until all DFA states have been processed

The result? A DFA that recognizes exactly the same language as the original NFA, but with completely deterministic transitions — exactly one destination for every (state, symbol) pair.

---

## 🤝 Contributing

Found a bug? Have an idea for an improvement? Feel free to open an issue or submit a pull request. All contributions are welcome.

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- Built for the **Theory of Automata and Formal Languages** course
- Algorithm reference: *Introduction to Automata Theory, Languages, and Computation* by Hopcroft, Motwani & Ullman
- Graph visualization powered by [Cytoscape.js](https://js.cytoscape.org/)
