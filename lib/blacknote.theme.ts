import { darkDefaultTheme, type Theme } from "@blocknote/mantine";

// BlockNote's built-in "dark" theme ships its own (brownish) palette, not ours — override with
// the app's actual tokens from globals.css so the doc panel matches the rest of the UI exactly.
export const outpostDarkTheme: Theme = {
  ...darkDefaultTheme,
  textColor: {
    ...darkDefaultTheme.textColor,
    primary: "oklch(0.98 0 0)",
    menu: "oklch(0.98 0 0)",
    tooltip: "oklch(0.98 0 0)",
    hovered: "oklch(0.98 0 0)",
    selected: "oklch(0.98 0 0)",
    disabled: "oklch(0.72 0 0)",
  },
  backgroundColor: {
    ...darkDefaultTheme.backgroundColor,
    editor: "oklch(0.12 0 0)",
    menu: "oklch(0.17 0 0)",
    tooltip: "oklch(0.17 0 0)",
    hovered: "oklch(0.24 0 0)",
    selected: "oklch(0.32 0 0)",
    disabled: "oklch(0.24 0 0)",
  },
  border: {
    ...darkDefaultTheme.border,
    color: "oklch(1 0 0 / 10%)",
  },
  shadow: {
    ...darkDefaultTheme.shadow,
    default: "0 4px 16px oklch(0 0 0 / 30%)",
  },
  radius: {
    ...darkDefaultTheme.radius,
    medium: "8px",
  },
  fontFamily: {
    default: "var(--font-geist-sans)",
  },
  elements: {
    sideMenu: {
      iconColor: "oklch(0.72 0 0)",
    },
  },
};
