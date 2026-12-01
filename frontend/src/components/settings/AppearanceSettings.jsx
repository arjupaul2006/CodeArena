import { useEffect } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { SelectControl, SettingRow, Toggle } from "./SettingsControls";
import { useTheme } from "../../context/ThemeContext";

const densityOptions = [
  {
    value: "compact",
    label: "Compact",
    description: "More content, less spacing",
  },
  {
    value: "standard",
    label: "Standard",
    description: "Balanced layout",
  },
  {
    value: "comfortable",
    label: "Comfortable",
    description: "More whitespace",
  },
];

export default function AppearanceSettings({
  appearanceData,
  setAppearanceData,
}) {
  const { theme, setTheme, setAccent } = useTheme();
  const density =
    typeof appearanceData.density === "string"
      ? appearanceData.density.toLowerCase()
      : "standard";

  // Update the document's data-density attribute whenever the density changes
  useEffect(() => {
    const validDensity = densityOptions.some(
      (option) => option.value === density,
    )
      ? density
      : "standard";
    document.documentElement.dataset.density = validDensity;
  }, [density]);

  const updateAppearance = (key, value) => {
    // Handle theme changes
    if (key === "theme") {
      setTheme(
        value === "system"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : value,
      );
    }

    // Handle accent color changes
    if (key === "accentColor") {
      setAccent(value);
    }

    // Handle sidebar collapsed state changes
    if (key === "sidebarCollapsed") {
      const isCollapsed = value === "Collapsed";
      localStorage.setItem("sidebarCollapsed", String(isCollapsed));
      document.documentElement.classList.toggle(
        "sidebar-collapsed",
        isCollapsed,
      );
      setAppearanceData((current) => ({
        ...current,
        [key]: value === "Collapsed",
      }));
      return;
    }

    if (key === "density") {
      const selectedDensity = densityOptions.some(
        (option) => option.value === value,
      )
        ? value
        : "standard";
      localStorage.setItem("density", selectedDensity);
      setAppearanceData((current) => ({
        ...current,
        [key]: selectedDensity,
      }));
      return;
    }

    if (key === "animations") {
      localStorage.setItem("animations", String(value));
      document.documentElement.classList.toggle(
        "animations-enabled",
        value,
      );
      document.documentElement.classList.toggle("animations-disabled", !value);
    }

    setAppearanceData((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="divide-y divide-[#d5e7d7] dark:divide-[#405747]">
      {/* Theme */}
      <SettingRow
        label="Application Theme"
        description="Choose how CodeArena looks"
      >
        <div className="flex gap-2">
          {[
            ["Dark", Moon, "dark"],
            ["Light", Sun, "light"],
            ["System", Monitor, "system"],
          ].map(([value, Icon, themeValue]) => (
            <button
              type="button"
              key={value}
              onClick={() => updateAppearance("theme", themeValue)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${theme === themeValue ? "border-[#3f7d55] bg-[#dcecdf] dark:bg-[#24382b] text-[#2f6b45] dark:text-[#86c79a]" : "border-[#b7d2bb] dark:border-[#405747] text-[#668170] dark:text-[#aabdaf]"}`}
            >
              <Icon className="h-3.5 w-3.5" /> {value}
            </button>
          ))}
        </div>
      </SettingRow>

      {/* Accent Color */}
      <SettingRow
        label="Accent Color"
        description="Keep the green CodeArena identity or choose another accent"
      >
        <div className="flex gap-2">
          {["Green", "Blue", "Purple", "Orange"].map((value) => (
            <button
              type="button"
              key={value}
              onClick={() => updateAppearance("accentColor", value)}
              className={`h-7 w-7 rounded-full border-2 ${value === "Green" ? "bg-[#16a34a]" : value === "Blue" ? "bg-blue-500" : value === "Purple" ? "bg-purple-500" : "bg-orange-500"} ${appearanceData.accentColor === value ? "border-[#183226] ring-2 ring-[#c5dfc9] dark:border-white" : "border-transparent"}`}
              aria-label={`${value} accent`}
            />
          ))}
        </div>
      </SettingRow>

      {/* Sidebar */}
      <SettingRow label="Sidebar" description="Set the default sidebar state">
        <SelectControl
          value={
            localStorage.getItem("sidebarCollapsed") === "true"
              ? "Collapsed"
              : "Expanded"
          }
          onChange={(value) => updateAppearance("sidebarCollapsed", value)}
          ariaLabel="Sidebar state"
        >
          <option>Expanded</option>
          <option>Collapsed</option>
        </SelectControl>
      </SettingRow>

      {/* UI Density */}
      <SettingRow
        label="UI Density"
        description="Choose how much content fits on screen"
      >
        <div className="grid w-full max-w-2xl grid-cols-1 gap-2 sm:grid-cols-3">
          {densityOptions.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => updateAppearance("density", option.value)}
              aria-pressed={density === option.value}
              className={`rounded-lg border p-3 text-left transition-colors ${
                density === option.value
                  ? "border-[#3f7d55] bg-[#dcecdf] dark:bg-[#24382b]"
                  : "border-[#b7d2bb] dark:border-[#405747] hover:bg-[#e8f3e8] dark:hover:bg-[#1a241d]"
              }`}
            >
              <span className="block text-sm font-semibold text-[#244333] dark:text-[#edf4ef]">
                {option.label}
              </span>
              <span className="mt-1 block text-xs text-[#668170] dark:text-[#aabdaf]">
                {option.description}
              </span>
            </button>
          ))}
        </div>
      </SettingRow>

      {/* Animations */}
      <SettingRow
        label="Animations"
        description="Use motion effects across the interface"
      >
        <Toggle
          checked={appearanceData.animations}
          onChange={(value) => updateAppearance("animations", value)}
          label="Animations"
        />
      </SettingRow>
    </div>
  );
}
