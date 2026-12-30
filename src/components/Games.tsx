import type { ReactNode } from "react";
import ExtLink from "./ExtLink";
import { KICKSTARTER_URL, TMOB_STEAM_URL } from "./Cv";

interface Game {
  title: string;
  studio: string;
  role: string;
  meta: string;
  blurb: ReactNode;
  points: ReactNode[];
  links: { label: string; href: string }[];
  note?: string;
}

// Copy adapted from each game's Steam page
const games: Game[] = [
  {
    title: "The Matter of Being",
    studio: "Common Logic",
    role: "Solo developer",
    meta: "Relationship & resource management · Windows, macOS · Demo on Steam",
    blurb: (
      <>
        Set in the world of <em>Cultist Simulator</em>: haunt mortals, strike
        Faustian pacts, and escape divine punishment by being born into the
        mortal world.
      </>
    ),
    points: [
      "Manipulate mortals through a mixture of visual novel and resource management gameplay to escape a fate worse than death.",
      "Befriend, beguile and blackmail occult adepts in an alternate-history Boston.",
      "Explore the story through the eyes of distinct spirits with different abilities and win conditions.",
    ],
    links: [
      { label: "Steam", href: TMOB_STEAM_URL },
      { label: "Kickstarter", href: KICKSTARTER_URL },
      { label: "Common Logic", href: "https://www.commonlogic.co/" },
    ],
  },
  {
    title: "Forum Mortuorum",
    studio: "Without Fail",
    role: "Writer",
    meta: "Gladiator school management · Windows · Demo on Steam",
    blurb:
      "Take the reins of a Roman gladiator school. Hire and equip your team, then watch them find glory and death in the arena.",
    points: [
      "A challenging sports manager with a twist: your athletes can die.",
      "Hands-off arena matches across a variety of Mediterranean arenas.",
      "A character-driven story: merchants, match sponsors, and gods who still play in these lands.",
      "A surprising but not unwelcome amount of Latin (translations mostly provided).",
    ],
    links: [
      {
        label: "Steam",
        href: "https://store.steampowered.com/app/2368530/Forum_Mortuorum/",
      },
      { label: "Website", href: "https://forummortuorum.com" },
    ],
  },
];

function Games() {
  return (
    <div className="cv">
      <section>
        <h2 className="cv-section-title">Games</h2>
        {games.map((game) => (
          <article className="cv-job" key={game.title}>
            <h3 className="cv-role">
              {game.title} <span className="cv-org">@ {game.studio}</span>
            </h3>
            <div className="cv-meta">
              {game.role} · {game.meta}
            </div>
            <p className="cv-blurb">{game.blurb}</p>

            <p className="cv-links">
              {game.links.map((link, i) => (
                <span key={link.href}>
                  {i > 0 && " · "}
                  <ExtLink href={link.href}>{link.label}</ExtLink>
                </span>
              ))}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}

export default Games;
