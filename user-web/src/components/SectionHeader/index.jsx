import { Link } from "react-router-dom";
import ArrowRightIcon from "../Icons/ArrowRightIcon";
import "./SectionHeader.css";

/**
 * Homepage section heading: red accent bar, bold uppercase title, and a small
 * uppercase link with an arrow on the right. Used by the latest-news and
 * gallery sections.
 */
function SectionHeader({ title, linkTo, linkLabel }) {
  return (
    <div className="section-header">
      <h2 className="section-header-title">
        <span className="section-header-bar" aria-hidden="true" />
        {title}
      </h2>
      <Link to={linkTo} className="section-header-link">
        {linkLabel}
        <ArrowRightIcon />
      </Link>
    </div>
  );
}

export default SectionHeader;
