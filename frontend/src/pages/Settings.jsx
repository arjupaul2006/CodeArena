import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Save,
  Settings as SettingsIcon,
} from "lucide-react";
import Sidebar from "../components/problems/SideBar";
import TopNav from "../components/problems/TopNav";
import AccountSettings from "../components/settings/AccountSettings";
import AppearanceSettings from "../components/settings/AppearanceSettings";
import EditorPreferences from "../components/settings/EditorPreferences";
import NotificationSettings from "../components/settings/NotificationSettings";
import SettingsSidebar from "../components/settings/SettingsSidebar";
import {
  defaultPreferences,
  notificationKeys,
  settingsSections,
} from "../components/settings/settingsData";
import { UserDataContext } from "../context/UserContext";
import axios from "axios";
import { SettingsDataContext } from "../context/SettingsContext";

export default function Settings() {
  const { user, setUser } = useContext(UserDataContext);

  const [activeSection, setActiveSection] = useState("account");

  const [profile, setProfile] = useState({
    username: user?.username || "",
    fullName: user?.fullName || user?.name || "",
    name: user?.fullName || user?.name || "",
    email: user?.email || "",
    profileImage: user?.profileImage || "",
    role: user?.role || "",
    linkedin: user?.linkedin || "",
    github: user?.github || "",
    gender: user?.gender || "",
    xLink: user?.xLink || "",
    birthday: user?.birthday
      ? new Date(user.birthday).toISOString().slice(0, 10)
      : "",
    location: user?.location || "",
    bio: user?.bio || "",
  });
  const [saved, setSaved] = useState(false);
  const currentSection = useMemo(
    () =>
      settingsSections.find((section) => section.id === activeSection) ||
      settingsSections[0],
    [activeSection],
  );

  // for editor preferences
  const { settings, setSettings } = useContext(SettingsDataContext);
  const [preferences, setPreferences] = useState(settings || defaultPreferences);
  const [editorData, setEditorData] = useState(
    settings?.editor || {
      theme: defaultPreferences.theme,
      fontSize: defaultPreferences.fontSize,
      fontWeight: defaultPreferences.fontWeight,
      lineHeight: defaultPreferences.lineHeight,
      letterSpacing: defaultPreferences.letterSpacing,
      tabSize: defaultPreferences.tabSize,
      wordWrap: defaultPreferences.wordWrap,
      minimap: defaultPreferences.minimap,
      lineNumbers: defaultPreferences.lineNumbers,
      folding: defaultPreferences.folding,
      autoIndent: defaultPreferences.autoIndent,
      autoClosingBrackets: defaultPreferences.autoClosingBrackets,
      formatOnPaste: defaultPreferences.formatOnPaste,
      formatOnType: defaultPreferences.formatOnType,
      matchBrackets: defaultPreferences.matchBrackets,
      cursorStyle: defaultPreferences.cursorStyle,
      smoothScrolling: defaultPreferences.smoothScrolling,
      fontLigatures: defaultPreferences.fontLigatures,
      defaultLanguage: defaultPreferences.defaultLanguage,
    },
  );

  // appearance preferences
  const [appearanceData, setAppearanceData] = useState(
    settings?.appearance || {
      theme: defaultPreferences.theme,
      accentColor: defaultPreferences.accentColor,
      density: defaultPreferences.density,
      sidebarCollapsed: defaultPreferences.sidebarCollapsed,
      animations: defaultPreferences.animations,
    },
  );

  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  // update profile state when user context changes
  useEffect(() => {
    if (!user) return;
    setProfile({
      username: user.username || "",
      fullName: user.fullName || user.name || "",
      name: user.fullName || user.name || "",
      email: user.email || "",
      profileImage: user.profileImage || "",
      role: user.role || "",
      linkedin: user.linkedin || "",
      github: user.github || "",
      gender: user.gender || "",
      xLink: user.xLink || "",
      birthday: user.birthday
        ? new Date(user.birthday).toISOString().slice(0, 10)
        : "",
      location: user.location || "",
      bio: user.bio || "",
    });
  }, [user]);

  // get all settings
  // useEffect(() => {
  //   const fetchSettings = async () => {
  //     try {
  //       const backendUrl =
  //         import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
  //       const response = await axios.get(
  //         `${backendUrl}/api/settings/getAllSettings`,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${localStorage.getItem("token")}`,
  //           },
  //         },
  //       );
  //       console.log("Fetched settings:", response.data);
  //       const fetchedPreferences = response.data || {};
  //       setPreferences(fetchedPreferences);
  //       setSettings(fetchedPreferences);
  //       if (fetchedPreferences.editor) {
  //         setEditorData((current) => ({
  //           ...current,
  //           ...fetchedPreferences.editor,
  //         }));
  //       }

  //       if (fetchedPreferences.appearance) {
  //         setAppearanceData((current) => ({
  //           ...current,
  //           ...fetchedPreferences.appearance,
  //         }));
  //       }
  //     } catch (error) {
  //       console.error("Error fetching settings:", error);
  //     }
  //   };

  //   fetchSettings();
  // }, []);

  const updatePreference = (key, value) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const setNotificationGroup = (enabled) => {
    setPreferences((current) => ({
      ...current,
      ...Object.fromEntries(notificationKeys.map((key) => [key, enabled])),
    }));
    setSaved(false);
  };

  // Save settings to mongodb and update user context
  const handleSave = async () => {
    if (typeof profile.username === "string" && /\s/.test(profile.username)) {
      showToast("error", "Username cannot contain spaces.");
      return;
    }

    try {
      setPreferences((current) => ({
        ...current,
        editor: editorData,
        appearance: appearanceData,
      }));
      setSettings((current) => ({
        ...current,
        editor: editorData,
        appearance: appearanceData,
      }));
      setUser((current) => ({ ...current, ...profile }));

      const backendUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
      const profileData = {
        username: profile.username,
        fullName: profile.fullName,
        email: profile.email,
        profileImage: profile.profileImage,
        linkedin: profile.linkedin,
        github: profile.github,
        gender: profile.gender,
        xLink: profile.xLink,
        birthday: profile.birthday,
        location: profile.location,
        bio: profile.bio,
      };
      await axios.post(`${backendUrl}/api/update-profile`, profileData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      
      const response = await axios.post(
        `${backendUrl}/api/settings/updateSettings`,
        {
          preferences: {
            ...preferences,
            appearance: appearanceData,
            editor: editorData,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );
      console.log("Settings saved:", response.data);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      console.error("Unable to save settings:", error);
    }
  };

  const showToast = (type, message) => {
    setToast({ type, message });
    clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => setToast(null), 3500);
  };

  // Clear the toast timeout when the component unmounts
  useEffect(() => {
    return () => clearTimeout(toastTimeoutRef.current);
  }, []);

  // Update profile image to backend and context
  const handleProfileImageChange = async (file, profileImageUrl) => {
    const previousImageUrl = user?.profileImage || "";
    const formData = new FormData();
    formData.append("profileImage", file);
    setProfile((prev) => ({ ...prev, profileImage: profileImageUrl }));
    setUser((prevUser) => ({ ...prevUser, profileImage: profileImageUrl }));

    try {
      const backendUrl =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
      const response = await axios.patch(
        `${backendUrl}/api/update-profile-image`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );
      const savedImageUrl =
        response.data?.user?.profileImage || profileImageUrl;
      setProfile((prev) => ({ ...prev, profileImage: savedImageUrl }));
      setUser((prevUser) => ({ ...prevUser, profileImage: savedImageUrl }));
      showToast("success", "Profile image changed successfully.");
    } catch (error) {
      setProfile((prev) => ({ ...prev, profileImage: previousImageUrl }));
      setUser((prevUser) => ({ ...prevUser, profileImage: previousImageUrl }));
      console.error("Error updating profile image:", error);
      showToast("error", "Unable to change your profile image.");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#e8f3e8] dark:bg-[#111813] font-sans text-[#244333] dark:text-[#edf4ef] antialiased">
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-4 z-[70] flex max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-xl ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              toast.type === "success" ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-current/60 hover:text-current"
            aria-label="Dismiss notification"
          >
            Ã—
          </button>
        </div>
      )}
      <Sidebar />
      <div className="min-w-0 flex-1 pb-20 md:pl-64 md:pb-0">
        <TopNav />
        <main className="mx-auto w-full max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#3f7d55] dark:text-[#86c79a]">
              CodeArena Settings
            </p>
            <h1 className="text-2xl font-black tracking-tight text-[#183226] dark:text-[#edf4ef] sm:text-3xl">
              Make CodeArena yours
            </h1>
            <p className="mt-2 text-sm text-[#668170] dark:text-[#aabdaf]">
              Manage your account, editor, appearance, and notifications in one
              place.
            </p>
            <div
              role="note"
              className="mt-4 flex items-start gap-3 rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-3.5 text-amber-950 shadow-sm dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-100"
            >
              <Save className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wide">
                  Reminder: save your changes
                </p>
                <p className="mt-1 text-sm">
                  After updating your settings, click{" "}
                  <span className="font-bold underline underline-offset-2">
                    Save changes
                  </span>{" "}
                  to apply them.
                </p>
              </div>
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
            <SettingsSidebar
              sections={settingsSections}
              activeSection={activeSection}
              onSelect={setActiveSection}
            />
            <section className="rounded-2xl border border-[#b7d2bb] dark:border-[#405747] bg-[#f4faf1] dark:bg-[#172019] p-5 shadow-lg sm:p-7">
              <div className="mb-5 flex items-start gap-3 border-b border-[#d5e7d7] dark:border-[#405747] pb-5">
                <div className="rounded-xl bg-[#dcecdf] dark:bg-[#24382b] p-2 text-[#3f7d55] dark:text-[#86c79a]">
                  <SettingsIcon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#183226] dark:text-[#edf4ef]">
                    {currentSection.label}
                  </h2>
                  <p className="mt-1 text-sm text-[#668170] dark:text-[#aabdaf]">
                    {currentSection.description}
                  </p>
                </div>
              </div>
              {activeSection === "account" && (
                <AccountSettings
                  profile={profile}
                  setProfile={setProfile}
                  onProfileImageChange={handleProfileImageChange}
                  showToast={showToast}
                />
              )}
              {activeSection === "editor" && (
                <EditorPreferences
                  editorData={editorData}
                  setEditorData={setEditorData}
                />
              )}
              {activeSection === "appearance" && (
                <AppearanceSettings
                  appearanceData={appearanceData}
                  setAppearanceData={setAppearanceData}
                />
              )}
              {activeSection === "notifications" && (
                <NotificationSettings
                  preferences={preferences}
                  updatePreference={updatePreference}
                  setNotificationGroup={setNotificationGroup}
                />
              )}
              <div className="mt-7 flex items-center justify-end gap-3 border-t border-[#d5e7d7] dark:border-[#405747] pt-5">
                {saved && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-[#3f7d55] dark:text-[#86c79a]">
                    <CheckCircle2 className="h-4 w-4" /> Saved
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center gap-2 rounded-lg bg-[#3f7d55] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#326844]"
                >
                  {saved ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}{" "}
                  Save changes
                </button>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
