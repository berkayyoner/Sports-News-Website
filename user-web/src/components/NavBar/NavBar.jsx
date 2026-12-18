import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../../store/settingsSlice";
import useT from "../../i18n/useT";
import BrandLogo from "../BrandLogo/BrandLogo";
import SearchIcon from "../Icons/SearchIcon";
import SunIcon from "../Icons/SunIcon";
import MoonIcon from "../Icons/MoonIcon";
import LoginIcon from "../Icons/LoginIcon";
import LanguageSelector from "../LanguageSelector/LanguageSelector";
import ProfileMenu from "../ProfileMenu/ProfileMenu";
import "./NavBar.css";

// The search box collapses back to its icon after this long with no interaction.
const SEARCH_IDLE_MS = 10000;
// Must match the collapse animation duration in NavBar.css.
const SEARCH_CLOSE_ANIMATION_MS = 300;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function NavBar() {
  const t = useT();
  const dispatch = useDispatch();
  const colorMode = useSelector((s) => s.settings.theme);
  const user = useSelector((s) => s.auth.user);
  const token = useSelector((s) => s.auth.token);
  // a stored token whose user has not arrived yet
  const isLoading = Boolean(token) && !user;
  const isAuthenticated = Boolean(user);
  const toggleColorMode = () => dispatch(toggleTheme());
  const navigate = useNavigate();

  const [searchValue, setSearchValue] = useState("");
  // "closed": icon only. "open": expanded and interactive.
  // "closing": expanded form playing its collapse animation before unmounting.
  const [searchPhase, setSearchPhase] = useState("closed");

  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchToggleRef = useRef(null);
  const searchIdleTimerRef = useRef(null);
  const searchCloseTimerRef = useRef(null);

  const closeSearch = useCallback(() => {
    clearTimeout(searchIdleTimerRef.current);
    clearTimeout(searchCloseTimerRef.current);
    if (searchInputRef.current) searchInputRef.current.blur();
    if (prefersReducedMotion()) {
      setSearchPhase("closed");
      return;
    }
    setSearchPhase("closing");
    searchCloseTimerRef.current = setTimeout(() => setSearchPhase("closed"), SEARCH_CLOSE_ANIMATION_MS);
  }, []);

  const resetSearchIdleTimer = useCallback(() => {
    clearTimeout(searchIdleTimerRef.current);
    searchIdleTimerRef.current = setTimeout(closeSearch, SEARCH_IDLE_MS);
  }, [closeSearch]);

  const openSearch = useCallback(() => {
    clearTimeout(searchCloseTimerRef.current);
    setSearchPhase("open");
    resetSearchIdleTimer();
  }, [resetSearchIdleTimer]);

  // Any interaction inside the open search box (typing, focus, pointer, keys)
  // restarts the 10 second idle countdown.
  const handleSearchActivity = () => {
    if (searchPhase === "open") resetSearchIdleTimer();
  };

  const handleSearchToggle = () => {
    if (searchPhase === "open") closeSearch();
    else openSearch();
  };

  // Focus the input whenever the box opens.
  useEffect(() => {
    if (searchPhase === "open" && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchPhase]);

  // While open: collapse on an outside click/tap or Escape.
  useEffect(() => {
    if (searchPhase !== "open") return undefined;

    function handlePointerDownOutside(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        closeSearch();
      }
    }
    function handleKeyDown(e) {
      if (e.key !== "Escape") return;
      if (searchWrapRef.current && searchWrapRef.current.contains(document.activeElement)) {
        if (searchToggleRef.current) searchToggleRef.current.focus();
      }
      closeSearch();
    }

    document.addEventListener("mousedown", handlePointerDownOutside);
    document.addEventListener("touchstart", handlePointerDownOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDownOutside);
      document.removeEventListener("touchstart", handlePointerDownOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchPhase, closeSearch]);

  // Clear pending timers on unmount.
  useEffect(() => {
    return () => {
      clearTimeout(searchIdleTimerRef.current);
      clearTimeout(searchCloseTimerRef.current);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    // an empty search lands on the list of all recent news
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setSearchValue("");
    closeSearch();
  };

  const isSearchOpen = searchPhase === "open";
  const searchToggleLabel = t(isSearchOpen ? "nav.searchClose" : "nav.searchOpen");

  return (
    <nav className="navbar">
      {/* Logo - Left */}
      <div className="navbar-logo">
        <Link to="/" className="navbar-logo-link">
          <BrandLogo size="small" />
          <span className="navbar-brand-text">
            <span className="navbar-brand-name">Sports News</span>
          </span>
        </Link>
      </div>

      {/* Right section - Search icon, Login/Profile, Color Mode, Language */}
      <div className="navbar-actions">
        {/* Search: icon by default; expands to the middle (desktop) or down (mobile).
            The form is absolutely positioned, so it never shifts the other actions. */}
        <div className="navbar-search-wrap" ref={searchWrapRef}>
          <button
            type="button"
            ref={searchToggleRef}
            className="navbar-action-btn navbar-search-toggle"
            onClick={handleSearchToggle}
            aria-expanded={isSearchOpen}
            aria-controls={searchPhase !== "closed" ? "navbar-search-form" : undefined}
            aria-label={searchToggleLabel}
            title={searchToggleLabel}
          >
            <SearchIcon className="search-icon" color="var(--color-text-primary)" />
          </button>

          {searchPhase !== "closed" && (
            <form
              id="navbar-search-form"
              className={`navbar-search${searchPhase === "closing" ? " is-closing" : ""}`}
              onSubmit={handleSearchSubmit}
              onPointerDown={handleSearchActivity}
              onPointerMove={handleSearchActivity}
              onKeyDown={handleSearchActivity}
              onFocus={handleSearchActivity}
            >
              <input
                ref={searchInputRef}
                type="text"
                className="navbar-search-input"
                placeholder={t("nav.searchPlaceholder")}
                value={searchValue}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  handleSearchActivity();
                }}
                aria-label={t("nav.searchInput")}
              />
              <button type="submit" className="navbar-search-btn" aria-label={t("nav.search")}>
                <SearchIcon className="search-icon" color="var(--color-text-primary)" />
              </button>
            </form>
          )}
        </div>

        {!isLoading && isAuthenticated ? (
          <>
            <ProfileMenu />
          </>
        ) : !isLoading ? (
          <button
            className="navbar-action-btn navbar-login-btn"
            onClick={() => navigate("/login")}
            aria-label={t("nav.login")}
            title={t("nav.login")}
          >
            <LoginIcon className="login-icon" color="var(--color-text-primary)" />
          </button>
        ) : null}

        <button
          className="navbar-action-btn navbar-color-toggle"
          onClick={toggleColorMode}
          aria-label={t(colorMode === "light" ? "nav.colorDark" : "nav.colorLight")}
          title={t(colorMode === "light" ? "nav.colorDark" : "nav.colorLight")}
        >
          {colorMode === "light" ? (
            <MoonIcon className="color-mode-icon" color="var(--color-text-primary)" />
          ) : (
            <SunIcon className="color-mode-icon" color="var(--color-text-primary)" />
          )}
        </button>

        <LanguageSelector />
      </div>
    </nav>
  );
}

export default NavBar;
