import type { ReactNode } from "react";
import ExtLink from "./ExtLink";

export const KICKSTARTER_URL =
  "https://www.kickstarter.com/projects/tmob/the-matter-of-being";
export const TMOB_STEAM_URL =
  "https://store.steampowered.com/app/3869880/The_Matter_of_Being/";

interface Job {
  role: string;
  org: string;
  url?: string;
  dates: string;
  points: ReactNode[];
}

const jobs: Job[] = [
  {
    role: "Game Developer",
    org: "Common Logic Games",
    url: "https://www.commonlogic.co/",
    dates: "Apr 2025 – Present",
    points: [
      <>
        Developer, writer and designer on{" "}
        <ExtLink href={TMOB_STEAM_URL}>
          <em>The Matter of Being</em>
        </ExtLink>
        , a UI-driven narrative game about complex systems. The demo sits at 100%
        “very positive” reviews; launch is est. June 2027.
      </>,
      "Building in Godot and Unity, on TMOB and co-dev projects.",
      "Run a 400+ member fan community on the studio Discord.",
      <>
        Raised USD $30k on <ExtLink href={KICKSTARTER_URL}>Kickstarter</ExtLink>{" "}
        to fund the project.
      </>,
    ],
  },
  {
    role: "GTFS Engineer (Engineer III)",
    org: "MBTA",
    url: "https://www.mbta.com/",
    dates: "May 2024 – Apr 2025 · Contract",
    points: [
      "Extended and maintained the system that produces the MBTA’s GTFS data, the schedule and geospatial feed that apps like Google Maps consume.",
      "Added multiprocessing and other fixes so the V3 API serves data faster.",
      "Maintained geospatial analysis and forecasting tools, with Elixir and Phoenix LiveView dashboards on top.",
    ],
  },
  {
    role: "Programming Specialist",
    org: "Arcadis",
    url: "https://www.arcadis.com/",
    dates: "Jun 2023 – May 2024",
    points: [
      "Wrote a multiprocessing library for GIS tasks that made colleagues up to 8x faster.",
      "Built dashboards and reports that turned complex data into business insight.",
      "Set GitHub standards for internal teams and DoT client teams.",
      "Developed geospatial tools and automations, such as intersection identification.",
    ],
  },
  {
    role: "Software Engineer",
    org: "Takeda",
    url: "https://www.takeda.com/",
    dates: "Jan 2023 – Jun 2023 · Freelance",
    points: [
      "Built FastAPI and SQL APIs over 3M+ row databases, tuned with concurrency and Postgres EXPLAIN, and tested against real and fake data.",
      "Designed D3 and Angular data browsers and visualizations on top of them.",
      "Parsed and organized output from bioreactors and tools like Labkey.",
    ],
  },
  {
    role: "Technical Project Manager, Data Warehouse",
    org: "MBTA",
    url: "https://www.mbta.com/",
    dates: "Jan 2021 – Jan 2023",
    points: [
      "Designed and led a data warehouse, ServiceNow rollout, website and mobile app, balancing privacy (including depersonalization) with usability for policy makers and researchers.",
      "Cut my team’s spreadsheet time by automating data flows between Asana, Jira and TestRail with Python.",
    ],
  },
  {
    role: "Marketing Lead",
    org: "Mainstage.pro",
    url: "https://mainstage.pro",
    dates: "Sep 2019 – Jan 2021",
    points: [
      "Built materials and sites that engage the public in local climate action, chiefly the KLA “Community Dashboard”.",
        "Created custom widgets for other clients, such as ad displays and video management.",
        "Wrote copy and campaigns for brands like Blackbox Meats, JBSales, and AutoNation",
       "Integrated WordPress with HubSpot, WooCommerce, Salesforce and analytics pixels to drive conversions.",
    ],
  },
  {
    role: "Communications Officer",
    org: "ICLEI – Local Governments for Sustainability",
    url: "https://iclei.org/",
    dates: "Jun 2017 – Jul 2019",
    points: [
      "Built expertise in carbon emission trading, climate mitigation and urban planning.",
      "Reviewed and contributed to reports and tools, often for UN- and GIZ-backed tenders.",
      "Coached teams on grant writing and fundraising to move beyond project-to-project funding.",
    ],
  },
];

const technicalSkills = [
  "Godot",
  "GDScript",
  "GTFS",
  "ArcGIS",
  "Leaflet",
  "OpenStreetMap",
  "Arcpy",
  "React",
  "MongoDB",
  "Express",
  "Node",
  "FastAPI",
  "TypeScript",
  "JavaScript",
  "Python",
  "Elixir",
  "SQL (Postgres)",
  "PHP",
  "WordPress",
  "TestRail",
  "Django",
  "Three.js",
];

const softSkills = [
  "Game Development",
  "Game Design",
  "Fiction Writing",
  "UX Design",
  "Stakeholder Management",
  "Team Leadership",
  "Business Development",
  "Community Management",
];

function Tags({ items }: { items: string[] }) {
  return (
    <ul className="cv-tags">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function CV() {
  return (
      <div className="cv">
          <section>
            <h2 className="cv-section-title">Languages</h2>
            <Tags
              items={[
                "English (fluent)",
                "Spanish (B2)",
                "French (B2)",
                "German (A1)",
              ]}
            />
          </section>
      <section>
        <h2 className="cv-section-title">Experience</h2>
        {jobs.map((job) => (
          <article className="cv-job" key={`${job.role}-${job.org}`}>
            <h3 className="cv-role">
              {job.role}{" "}
              <span className="cv-org">
                @ {job.url ? <ExtLink href={job.url}>{job.org}</ExtLink> : job.org}
              </span>
            </h3>
            <div className="cv-meta">{job.dates}</div>
            <ul>
              {job.points.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>


      <section>
        <h2 className="cv-section-title">Education</h2>
        <article className="cv-job">
          <h3 className="cv-role">
            Master’s in Publishing{" "}
            <span className="cv-org">
              @ <ExtLink href="https://www.emerson.edu/">Emerson College</ExtLink>,
              Boston, MA
            </span>
          </h3>
          <div className="cv-meta">2017</div>
          <ul>
            <li>Coursework: Web Development, Game Development, Creative Writing.</li>
          </ul>
        </article>
        <article className="cv-job">
          <h3 className="cv-role">
            B.S. in Linguistics{" "}
            <span className="cv-org">
              @{" "}
              <ExtLink href="https://www.fau.edu/">
                Florida Atlantic University
              </ExtLink>
              , Boca Raton, FL
            </span>
          </h3>
          <div className="cv-meta">2015</div>
        </article>
      </section>



      <section>
        <h2 className="cv-section-title">Elsewhere</h2>
        <ExtLink href="https://www.linkedin.com/in/rowan-meyer-259596b7/">
          LinkedIn
        </ExtLink>
      </section>
    </div>
  );
}

export default CV;
