
import { useEffect } from "react";
import { seasonalThemes, ACTIVE_THEME } from "./seasonalThemes";
import Snowfall from "./Snowfall";
import FallingGift from "./FallingGift";

function SeasonalTheme({ children }) {
  const currentTheme =
    seasonalThemes[ACTIVE_THEME] || seasonalThemes.default;

  useEffect(() => {
    document.body.classList.add(`theme-${ACTIVE_THEME}`);

    if (currentTheme.background) {
      document.body.style.setProperty(
        "--theme-background",
        `url("${currentTheme.background}")`
      );
    }

    return () => {
      document.body.classList.remove(`theme-${ACTIVE_THEME}`);
      document.body.style.removeProperty("--theme-background");
    };
  }, [currentTheme]);

  return (
    <>
      {currentTheme.effect === "snow" && <Snowfall />}

      {ACTIVE_THEME === "christmas" && <FallingGift />}

      <div className="app">{children}</div>
    </>
  );
}

export default SeasonalTheme;
