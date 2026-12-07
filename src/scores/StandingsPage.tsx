import { useEffect, useRef, useState } from "react";
import { usePeople } from "../shared/people";
import type { Activity, Event, Member } from "../shared/types";
import type { PhotoVersions } from "../profiles/memberPhotos";
import { MemberAvatar } from "../ui/MemberAvatar";
import type { PointAward } from "./scoring";

export function StandingsPage({
  ranking,
  member,
  photoVersions,
  awards,
  events,
  activities,
  onOpenProfile,
}: {
  ranking: { name: Member; points: number }[];
  member: Member;
  photoVersions: PhotoVersions;
  awards: PointAward[];
  events: Event[];
  activities: Activity[];
  onOpenProfile: (member: Member) => void;
}) {
  const { nameOf } = usePeople();
  const [overview, setOverview] = useState<Member | "all" | null>(null);
  const overviewRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (overview && overview !== "all")
      overviewRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }, [overview]);
  const format = (points: number) =>
    new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(points);
  const eventNames = new Map(events.map((item) => [item.id, item.name]));
  const activityNames = new Map(activities.map((item) => [item.id, item.name]));
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEN UOFFICIELLE SANDHED</span>
          <h1>
            Stillingen<span className="accent">.</span>
          </h1>
          <p>Det er jo ikke en konkurrence. Men kig lige alligevel.</p>
        </div>
      </div>
      <div className="leaderboard">
        {ranking.map((entry, index) => (
          <div className="leader-row" key={entry.name}>
            <button
              type="button"
              className="leader-row-overview"
              aria-label={`Se pointoversigt for ${nameOf(entry.name)}`}
              aria-expanded={overview === entry.name}
              onClick={() => setOverview(entry.name)}
            />
            <span className="rank">{String(index + 1).padStart(2, "0")}</span>
            <button
              type="button"
              className="score-avatar-link"
              aria-label={`Se ${nameOf(entry.name)}s profil`}
              onClick={() => onOpenProfile(entry.name)}
            >
              <MemberAvatar
                member={entry.name}
                small
                version={photoVersions[entry.name]?.app}
              />
            </button>
            <button
              className="score-profile-link"
              onClick={() => onOpenProfile(entry.name)}
            >
              {nameOf(entry.name)}
              {entry.name === member && <small> · dig</small>}
            </button>
            <span className="points">
              {format(entry.points)} <small>point</small>
            </span>
          </div>
        ))}
      </div>
      <section ref={overviewRef} className="panel score-awards">
        <button
          className="text-button"
          aria-expanded={overview !== null}
          onClick={() => setOverview((value) => (value ? null : "all"))}
        >
          {overview ? "Skjul pointoversigt" : "Se pointoversigt"}
        </button>
        {overview && (
          <div className="score-award-list">
            {ranking
              .filter((entry) => overview === "all" || entry.name === overview)
              .map((entry) => {
                const items = awards.filter(
                  (item) => item.member === entry.name,
                );
                const eventGroups = [
                  ...items
                    .reduce((map, item) => {
                      const group =
                        map.get(item.eventId) ??
                        new Map<string, PointAward[]>();
                      const activity = group.get(item.activityId) ?? [];
                      activity.push(item);
                      group.set(item.activityId, activity);
                      map.set(item.eventId, group);
                      return map;
                    }, new Map<string, Map<string, PointAward[]>>())
                    .entries(),
                ];
                return (
                  <section className="score-member-awards" key={entry.name}>
                    <h2>
                      <button
                        className="score-profile-link"
                        onClick={() => onOpenProfile(entry.name)}
                      >
                        {nameOf(entry.name)}
                      </button>
                      <span>{format(entry.points)} point</span>
                    </h2>
                    {items.length ? (
                      <ul>
                        {eventGroups.map(([eventId, activityGroups]) => {
                          const eventItems = [
                            ...activityGroups.values(),
                          ].flat();
                          return (
                            <li
                              className="score-award-group"
                              key={eventId || "group"}
                            >
                              <details>
                                <summary>
                                  <span>
                                    {eventId
                                      ? (eventNames.get(eventId) ??
                                        "Ukendt event")
                                      : "Hele gruppen"}
                                  </span>
                                  <strong>
                                    {format(
                                      eventItems.reduce(
                                        (sum, item) => sum + item.points,
                                        0,
                                      ),
                                    )}{" "}
                                    point
                                  </strong>
                                </summary>
                                <ul>
                                  {[...activityGroups.entries()].map(
                                    ([activityId, group]) => {
                                      const wineGroups = [
                                        ...group
                                          .reduce((map, item) => {
                                            const wine =
                                              map.get(item.wine) ?? [];
                                            wine.push(item);
                                            map.set(item.wine, wine);
                                            return map;
                                          }, new Map<string, PointAward[]>())
                                          .entries(),
                                      ];
                                      return (
                                        <li
                                          className="score-award-group"
                                          key={activityId || "no-activity"}
                                        >
                                          <details>
                                            <summary>
                                              <span>
                                                {activityId
                                                  ? (activityNames.get(
                                                      activityId,
                                                    ) ?? "Ukendt aktivitet")
                                                  : "Ingen bestemt aktivitet"}
                                              </span>
                                              <strong>
                                                {format(
                                                  group.reduce(
                                                    (sum, item) =>
                                                      sum + item.points,
                                                    0,
                                                  ),
                                                )}{" "}
                                                point
                                              </strong>
                                            </summary>
                                            <ul>
                                              {wineGroups.map(
                                                ([label, wineAwards]) => (
                                                  <li key={label}>
                                                    <details>
                                                      <summary>
                                                        <span>{label}</span>
                                                        <strong>
                                                          {format(
                                                            wineAwards.reduce(
                                                              (sum, item) =>
                                                                sum +
                                                                item.points,
                                                              0,
                                                            ),
                                                          )}{" "}
                                                          point
                                                        </strong>
                                                      </summary>
                                                      <ul>
                                                        {wineAwards.map(
                                                          (item, index) => (
                                                            <li
                                                              key={`${item.category}-${index}`}
                                                            >
                                                              <details>
                                                                <summary>
                                                                  <span>
                                                                    {
                                                                      item.category
                                                                    }
                                                                  </span>
                                                                  <strong>
                                                                    {format(
                                                                      item.points,
                                                                    )}{" "}
                                                                    point
                                                                  </strong>
                                                                </summary>
                                                                <p>
                                                                  {
                                                                    item.explanation
                                                                  }
                                                                </p>
                                                              </details>
                                                            </li>
                                                          ),
                                                        )}
                                                      </ul>
                                                    </details>
                                                  </li>
                                                ),
                                              )}
                                            </ul>
                                          </details>
                                        </li>
                                      );
                                    },
                                  )}
                                </ul>
                              </details>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="muted">Ingen point tildelt endnu.</p>
                    )}
                  </section>
                );
              })}
          </div>
        )}
      </section>
      <div className="panel rules">
        <span className="eyebrow">SÅDAN TÆLLES DER</span>
        <h2>Point med måde</h2>
        <p>
          <strong>Faktapoint:</strong> De rigtige gæt deler pointene: type 1,
          land 3, region 5, producent 10 og NV 3 point. Forkerte gæt giver 0.
        </p>
        <p>
          <strong>Druer:</strong> En enkelt drue eller et korrekt gængs blend
          giver 5 point til deling. For andre vine med flere druer giver den
          første rigtige drue 3 point og hver ekstra rigtig drue 1 point.
          Forkerte druer reducerer pointene. Ekstra druer uden for et korrekt
          blend kan også give point.
        </p>
        <p>
          <strong>Afstandspoint:</strong> For årgang, fadlagring, pris og smag
          får du 1 placeringspoint for hvert medlem, der er længere fra facit
          eller gennemsnittet. Dertil kommer forskellen mellem den største
          afstand og din egen afstand. Tilsammen gives højst 10 point. Rammer
          alle præcist, eller vurderer alle smagen ens, får hver 5 point ved
          mindst to svar.
        </p>
        <p>
          <strong>Årgang og fadlagring:</strong> Der kræves mindst to gæt.
          Fadlagring tælles i måneder til 36 måneder og derefter i år.
        </p>
        <p>
          <strong>Pris:</strong> Mindst to gæt og en positiv pris kræves.
          Afstandspoint er 10 gange forskellen på største og egen afvigelse
          divideret med vinens pris.
        </p>
        <p>
          <strong>Smag:</strong> Afstanden måles til gennemsnittet. Ved
          forskellige vurderinger kræves mindst tre for placerings- og
          afstandspoint. For en valgt smagsnote tæller alle indsendte
          smagsvurderinger: mindst to valg giver +1, hvis de udgør mindst en
          tredjedel; hvis mindst tre har svaret, giver under en tredjedel -1 til
          dem, der valgte noten. Præcis en ud af tre er neutral (0 point for
          noten). Styrkevurdering er valgfri; kun vurderede styrker indgår i
          afstandspoint.
        </p>
      </div>
    </>
  );
}
