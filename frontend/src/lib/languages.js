// Colours follow GitHub linguist so they're familiar at a glance
const COLORS = {
    JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", Java: "#b07219",
    Go: "#00ADD8", Rust: "#dea584", "C++": "#f34b7d", C: "#555555", "C#": "#178600",
    Ruby: "#701516", PHP: "#4F5D95", Swift: "#F05138", Kotlin: "#A97BFF", Dart: "#00B4AB",
    Shell: "#89e051", HTML: "#e34c26", CSS: "#663399", Vue: "#41b883", Svelte: "#ff3e00",
    Lua: "#000080", Zig: "#ec915c", Elixir: "#6e4a7e", Haskell: "#5e5086", Scala: "#c22d40",
    "Jupyter Notebook": "#DA5B0B", MDX: "#fcb32c", Nix: "#7e7eff", OCaml: "#ef7a08",
};

export const languageColor = (lang) => COLORS[lang] || "#8b8b84";

export const LANGUAGES = [
    "JavaScript", "TypeScript", "Python", "Go", "Rust", "Java", "Kotlin", "C++", "C", "C#",
    "Ruby", "PHP", "Swift", "Dart", "Shell", "Zig", "Elixir", "Haskell", "Lua", "Scala",
];
