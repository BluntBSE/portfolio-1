import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

interface NavigationProps {
  font_color: string;
  panel_color: string;
  navcallback: (panel: string) => void;
}

function Navigation({ font_color, panel_color, navcallback }: NavigationProps) {
  const navigate = useNavigate(); // Hook to programmatically navigate
  const [isProjectsActive, setIsProjectsActive] = useState(false); // Track if "Projects" is active

  return (
    <div
      className={`overlay ${isProjectsActive ? "expanded" : ""}`} // Add a class when expanded
      style={{ color: font_color, backgroundColor: panel_color }}
    >
      <h1>Rowan Meyer</h1>
          <h2>Developer | Writer | Marketer </h2>
          <h2><a href="mailto:to.rowan.meyer@gmail.com">to.rowan.meyer@gmail.com</a></h2>
      <Link
        to="#"
        className="nav-link"
        onClick={(e) => {
          e.preventDefault();
          navcallback("about");
          navigate("/");
          setIsProjectsActive(false); // Collapse if navigating away
        }}
      >
        About
      </Link>
      <Link
        to="#"
        className="nav-link"
        onClick={(e) => {
          e.preventDefault();
          navcallback("games");
          navigate("/games");
          setIsProjectsActive(false); // Collapse if navigating away
        }}
      >
        Games
      </Link>

      <Link
        to="#"
        className="nav-link"
        onClick={(e) => {
          e.preventDefault();
          navcallback("cv");
          navigate("/cv");
          setIsProjectsActive(false); // Collapse if navigating away
        }}
      >
        CV
      </Link>
    </div>
  );
}

export default Navigation;
