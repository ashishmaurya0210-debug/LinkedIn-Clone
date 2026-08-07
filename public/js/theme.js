const html = document.documentElement;
const toggleBtn = document.getElementById("theme-toggle");

// Load saved theme
const savedTheme = localStorage.getItem("theme");

if (savedTheme) {
    html.setAttribute("data-bs-theme", savedTheme);
    updateButton(savedTheme);
}

toggleBtn.addEventListener("click", () => {
    const currentTheme = html.getAttribute("data-bs-theme");

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    html.setAttribute("data-bs-theme", newTheme);
    localStorage.setItem("theme", newTheme);

    updateButton(newTheme);
});

function updateButton(theme) {
    toggleBtn.innerHTML =
        theme === "dark"
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";
}