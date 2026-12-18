import { useSelector } from "react-redux";
import about from "../content/about.json";
import privacy from "../content/privacy.json";
import terms from "../content/terms.json";
import "./AboutPage.css";
import "./PrivacyPolicyPage.css";

// Static pages, the texts live in src/content so they can be changed without touching the code.
export const INFO_PAGES = { about, privacy, terms };

function InfoPage({ page }) {
  const lang = useSelector((s) => s.settings.lang);
  const content = INFO_PAGES[page][lang] || INFO_PAGES[page].tr;
  const isAbout = page === "about";

  return (
    <div className={`content-page ${isAbout ? "about-page" : "privacy-page"}`}>
      <div className="content-wrapper">
        <div className="content-body">
          <h1 className="content-title">{content.title}</h1>
          <div className="content-text">
            {content.sections.map((section) =>
              isAbout ? (
                <div key={section.heading}>
                  <h2 className="about-section-heading">{section.heading}</h2>
                  <p>{section.text}</p>
                </div>
              ) : (
                <section key={section.heading} className="privacy-section">
                  <h2>{section.heading}</h2>
                  <p>{section.text}</p>
                </section>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default InfoPage;
