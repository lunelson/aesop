import { useHotkeys } from "react-hotkeys-hook";

import { ThemeState, AddonProps, ActionType } from "../../../shared/types";
import config from "../get-config";
import { Bulb } from "../icons";

export const Button = ({ globalState, dispatch }: AddonProps) => {
  const darkText = "Switch to dark theme.";
  const lightText = "Switch to light theme.";
  const changeTheme = () => {
    const newTheme = globalState.theme === ThemeState.Light ? ThemeState.Dark : ThemeState.Light;
    document.documentElement.setAttribute("data-theme", newTheme);
    dispatch({ type: ActionType.UpdateTheme, value: newTheme });
  };
  useHotkeys(config.hotkeys.darkMode, changeTheme, {
    enabled: globalState.hotkeys && config.addons.mode.enabled,
  });
  return (
    <li>
      <button
        aria-label={globalState.theme === ThemeState.Light ? darkText : lightText}
        title={globalState.theme === ThemeState.Light ? darkText : lightText}
        onClick={changeTheme}
        type="button"
      >
        <Bulb />
        <span className="aesop-addon-tooltip">
          {globalState.theme === ThemeState.Light ? darkText : lightText}
        </span>
        <label>
          Switch to {globalState.theme === ThemeState.Light ? ThemeState.Dark : ThemeState.Light}{" "}
          theme
        </label>
      </button>
    </li>
  );
};
