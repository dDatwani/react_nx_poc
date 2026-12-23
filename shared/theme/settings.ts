export const themeStorageKey = "react-nx-theme";
export const darkColorScheme = "(prefers-color-scheme: dark)";

// This fixed script runs in the document head before styles or hydration.
export const themeInitScript = `(() => {
  let preference;
  try {
    preference = localStorage.getItem(${JSON.stringify(themeStorageKey)});
  } catch {}
  const dark = preference === "dark" ||
    (preference !== "light" && matchMedia(${JSON.stringify(darkColorScheme)}).matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})();`;
