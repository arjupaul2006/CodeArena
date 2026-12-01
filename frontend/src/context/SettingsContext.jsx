import axios from "axios";
import React, { useEffect, useState } from "react";
import { createContext } from "react";

export const SettingsDataContext = createContext();

const SettingsContext = ({ children }) => {
  const [settings, setSettings] = useState(() => {
    const cachedTheme = localStorage.getItem("theme");
    const cachedSidebarCollapsed =
      localStorage.getItem("sidebarCollapsed") === "true";
    const cachedAccentColor = localStorage.getItem("accentColor");
    const cachedAnimations = localStorage.getItem("animations");
    const cachedDensity = localStorage.getItem("density")?.toLowerCase();
    const density = ["compact", "standard", "comfortable"].includes(
      cachedDensity,
    )
      ? cachedDensity
      : "standard";
    return {
      editor: {
        theme: "vs-dark",
        fontFamily: "Fira Code",
        fontSize: 16,
        fontWeight: "400",
        lineHeight: 24,
        letterSpacing: 0,
        tabSize: 4,
        wordWrap: "off",
        minimap: false,
        lineNumbers: "on",
        folding: true,
        autoIndent: "full",
        autoClosingBrackets: "always",
        formatOnPaste: true,
        formatOnType: false,
        matchBrackets: "always",
        cursorStyle: "line",
        smoothScrolling: true,
        fontLigatures: true,
        defaultLanguage: "cpp",
      },
      appearance: {
        theme: cachedTheme === "light" ? "light" : "dark",
        accentColor: cachedAccentColor || "green",
        density,
        sidebarCollapsed: cachedSidebarCollapsed,
        animations: cachedAnimations !== "false",
      },
      notifications: {
        contestReminders: true,
        contestAnnouncements: true,
        contestResults: true,
        leaderboardUpdates: false,
        newProblems: true,
        platformAnnouncements: true,
        securityAlerts: true,
        weeklyProgressReport: false,
        productUpdates: false,
      },
    };
  });

  // get all settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const backendUrl =
          import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
        const response = await axios.get(
          `${backendUrl}/api/settings/getAllSettings`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          },
        );
        console.log("Fetched settings:", response.data);
        const fetchedPreferences = response.data || {};
        setSettings(fetchedPreferences);       
      } catch (error) {
        console.error("Error fetching settings:", error);
      }
    };

    fetchSettings();
  }, []);

  useEffect(() => {
    const cachedDensity = localStorage.getItem("density")?.toLowerCase();
    const savedDensity =
      typeof settings?.appearance?.density === "string"
        ? settings.appearance.density.toLowerCase()
        : "";
    const density = ["compact", "standard", "comfortable"].includes(
      cachedDensity,
    )
      ? cachedDensity
      : ["compact", "standard", "comfortable"].includes(savedDensity)
        ? savedDensity
        : "standard";

    document.documentElement.dataset.density = density;
  }, [settings?.appearance?.density]);

  useEffect(() => {
    const cachedAnimations = localStorage.getItem("animations");
    const savedAnimations = settings?.appearance?.animations;
    const animationsEnabled =
      cachedAnimations === null
        ? savedAnimations !== false
        : cachedAnimations === "true";

    document.documentElement.classList.toggle(
      "animations-enabled",
      animationsEnabled,
    );
    document.documentElement.classList.toggle(
      "animations-disabled",
      !animationsEnabled,
    );
  }, [settings?.appearance?.animations]);

  // Update the document's class and localStorage when sidebarCollapsed changes
  useEffect(() => {
    const isCollapsed = settings?.appearance?.sidebarCollapsed;
    if (typeof isCollapsed !== "boolean") return;

    document.documentElement.classList.toggle(
      "sidebar-collapsed",
      isCollapsed,
    );
    localStorage.setItem("sidebarCollapsed", String(isCollapsed));
  }, [settings?.appearance?.sidebarCollapsed]);

  return (
    <SettingsDataContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsDataContext.Provider>
  );
};

export default SettingsContext;
