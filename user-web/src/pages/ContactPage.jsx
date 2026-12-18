import { useSelector } from "react-redux";
import contact from "../content/contact.json";
import "./ContactPage.css";

function ContactPage() {
  const lang = useSelector((s) => s.settings.lang);
  const content = contact[lang] || contact.tr;

  return (
    <div className="content-page contact-page">
      <div className="content-wrapper">
        <div className="content-body">
          <h1 className="content-title">{content.title}</h1>
          <div className="content-text">
            <p>{content.intro}</p>
            <div className="contact-info">
              {content.rows.map((row) => (
                <p key={row.label}>
                  <strong>{row.label}:</strong> <a href={row.href}>{row.value}</a>
                </p>
              ))}
            </div>
            <p>{content.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
