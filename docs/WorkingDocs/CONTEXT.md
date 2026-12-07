# Shared Context

This glossary records stable Vinklubben terms. Product direction and open choices are in [design.md](design.md); current implementation facts are in [PROJECT_INFO.md](PROJECT_INFO.md).

| Term | Meaning |
|---|---|
| App name | Vinklubben is the name of the app, not a group. |
| Original group | The initial group has the stable ID `vinklubben` and the display name Vinklubben LKGS. |
| Person | A shared record with a stable ID and editable display name. A person record does not verify who is using the browser. |
| Group | A shared-data scope with a stable ID. Different groups may have the same display name. |
| Membership | A link between a person and a group. A person may belong to multiple groups; membership is not an access boundary. |
| Member | A person who is linked to the selected group by a membership record. It does not imply authentication. |
| Member selection | Choosing a person in the browser. It selects whose guesses or profile are being edited, but does not authenticate the person or restrict access. |
| Group selection | Choosing which group's events, wines, tastings, cellar, and profiles to load. It is not authorization and is selected on each visit. |
| Event | A shared occasion with a type, date range, optional time range, participants, and related activities. |
| Activity | A dated or timed item within an event, such as a visit, tasting, meal, or break. An activity may give ranking points. |
| Wine facts | Shared information treated as the answer for a wine. |
| Guess | A member's separate estimate of wine facts or price. A guess is not a wine fact. |
| Tasting | A member's ratings, selected tasting notes, and comment about a wine. |
| Characteristic | One of six wine dimensions rated numerically under Karakteristika. The same submitted guesses are used for the average and score. |
| Tasting note | A selected flavor or aroma note. Its intensity is separate from whether it was selected. |
| Blind wine | A wine marked for the blind-wine presentation. Entered facts remain visible and a person's guesses are shown separately; whether or when to hide or reveal them remains a product choice. |
| Group-level wine | A wine record attached to the selected group without an event or activity link. |
| Point-giving activity | An activity whose member places contribute to the standings. Current awards are described in [PROJECT_INFO.md](PROJECT_INFO.md). |
| Shared cellar | The selected group's list of wines in stock or requested for a future group tasting. Stock quantity and tasting intent are independent. |
| Wine profile | A profile for a person in the selected group, describing background and preferences through text and optional named taste charts. |
| Trip plan | The events and activities currently saved for the selected group. A dated trip-planning document is a separate reference, not the live plan. |
| Price guess | A member's numeric estimate of a wine's price. Current scoring behavior is documented in [PROJECT_INFO.md](PROJECT_INFO.md). |

Do not treat examples, proposals, personal reference documents, or code behavior as new product decisions without checking their owner and status.
