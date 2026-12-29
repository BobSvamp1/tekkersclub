# Sweden & England 2026/27 — test database

**Data snapshot checked 29 December 2026.** Import the [combined database](Sverige-England-2026-27.tekkers.json) in the existing career database editor, under Import. Select it when creating a **new** career. Existing career snapshots are untouched. This is an optional custom database, not an update to the fictional default or the card catalog. No game code changes.

The original `Sverige-2026-tranare.tekkers.json` (27 December 2026) is the base. Its 1 country, 32 clubs, 856 players and 32 managers are byte-for-byte unchanged as JSON records. The new England country is appended. IDs are allocated separately: `n1` and `n1d1–n1d4`, `c101–c192`, `m101–m192`, and `p20001–p29130` (gaps intentional). Do not renumber these IDs on future roster updates. The combined database has its own ID; the normal import/editor/career snapshot logic still applies.

| Division | Clubs | Players | Managers |
|---|---:|---:|---:|
| Allsvenskan | 16 | 440 | 16 |
| Superettan | 16 | 416 | 16 |
| Premier League | 20 | 600 | 20 |
| Championship | 24 | 693 | 24 |
| League One | 24 | 685 | 24 |
| League Two | 24 | 663 | 24 |
| **Total** | **124** | **3497** | **124** |

## Source and simulation notes

- Club membership and player roster facts: FootballSquads season 2026/27 (current players section, excluding departure rows), or True Highlights for five Championship teams whose primary source page could not be opened. [Premier League's official September 2026 registration list](https://www.premierleague.com/en/news/4706139/see-all-the-202627-premier-league-squad-lists) provides a season-level cross-check of memberships and names. The [EFL's official September 2026 registration announcement](https://www.efl.com/news/2026/september/08/efl-squad-list--season-2026-27/) confirms the registration period, but its downloadable attachment was not available via the source browser; the EFL teams therefore use the accessible roster sources listed below.
- [Match Later Premier League player list](https://match-later.com/en/league/pl/players) supplies detailed position/foot for matching players whose broad group agrees with FootballSquads. 407 precise positions; other English players use game-role estimates within their sourced goalkeeper/defender/midfielder/forward group, to provide balanced squads. These are not verified exact positions. Most ages are calculated on 1 July 2026 from birth dates; the five fallback Championship squads have published December ages. Player ratings, potential, attributes, club strengths, colours and formation are game estimates, not official ratings or measured performance. No real player faces or club logos are distributed.
- Managers: [cross-check list](https://en.wikipedia.org/wiki/List_of_current_Premier_League_and_English_Football_League_managers), club roster pages, and recent reports for interim cases. The engine allows one manager per club, so Mike Dodds represents Blackburn's joint caretaker staff (with Damien Johnson). Sone Aluko (Ipswich) and Kevin Nancekivell (Plymouth) are the current caretakers; Jon Dahl Tomasson is interim at Norwich. Dates of birth used where reported; for Tomasson the [Danish FA](https://www.dbu.dk/landshold/landsholdsdatabasen/playerInfo/1571) corrects the inconsistent aggregate list. Profiles use estimated reputation and neutral style; contracts, specific tactics and career history are not asserted as verified. Grimsby head coach David Artell has no nationality field because Gibraltar is not supported by the current game's nationality table.
- 30-player maximum per squad, prioritising senior/numbered players with position coverage. 747 otherwise eligible records beyond the cap were excluded, along with 335 missing/out-of-range dates/ages (many academy players), 45 unsupported nationalities, 7 missing nationality rows, and one conflicting George Evans listing (the [club confirms Burton Albion](https://www.burtonalbionfc.co.uk/news/2026/may/08/evans-and-armer-extend-albion-deals/)). No fabricated nationality or youth age was inserted. Therefore this is a playable roster snapshot, not an exhaustive registration database; clubs have 22–30 English players.
- The current engine models two meetings per opponent (38 or 46 rounds). Promotions: Championship 3, League One 3, League Two 4; game uses existing promotion mechanics, not separate real-life play-off rules. FA Cup uses the existing cup system. The game has no lower tier under League Two in this file.
- A snapshot is inherently time-sensitive; each manager row has sources and a checked date. The December roster sources are not independently verified player by player.

## Per-club sources

| Club | Players | Manager | Squad source |
|---|---:|---|---|
| Arsenal | 30 | Mikel Arteta | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/arsenal.htm) |
| Aston Villa | 30 | Unai Emery | [Roster](https://footballsquads.co.uk/eng/2026-2027/engprem/avilla.htm) |
| Bournemouth | 30 | Marco Rose | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/bourne.htm) |
| Brentford | 30 | Keith Andrews | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/brentf.htm) |
| Brighton & Hove Albion | 30 | Fabian Hürzeler | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/brighton.htm) |
| Chelsea | 30 | Xabi Alonso | [Roster](https://footballsquads.co.uk/eng/2026-2027/engprem/chelsea.htm) |
| Coventry City | 30 | Frank Lampard | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/coventry.htm) |
| Crystal Palace | 30 | Thomas Frank | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/cpalace.htm) |
| Everton | 30 | David Moyes | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/everton.htm) |
| Fulham | 30 | Álvaro Arbeloa | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/fulham.htm) |
| Hull City | 30 | Sergej Jakirović | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/hullc.htm) |
| Ipswich Town | 30 | Sone Aluko | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/ipswich.htm) |
| Leeds United | 30 | Daniel Farke | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/leeds.htm) |
| Liverpool | 30 | Andoni Iraola | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/liverpool.htm) |
| Manchester City | 30 | Enzo Maresca | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/mancity.htm) |
| Manchester United | 30 | Mauricio Pochettino | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/manutd.htm) |
| Newcastle United | 30 | Matthias Jaissle | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/newcas.htm) |
| Nottingham Forest | 30 | Oliver Glasner | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/nottmf.htm) |
| Sunderland | 30 | Régis Le Bris | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/sunder.htm) |
| Tottenham Hotspur | 30 | Roberto De Zerbi | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/engprem/tottenha.htm) |
| Birmingham City | 30 | Chris Davies | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/birmin.htm) |
| Blackburn Rovers | 30 | Mike Dodds | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/blackbrn.htm) |
| Bolton Wanderers | 27 | Steven Schumacher | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/bolton.htm) |
| Bristol City | 28 | Louis Carey | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/bristolc.htm) |
| Burnley | 30 | Fabio Celestini | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/burnley.htm) |
| Cardiff City | 28 | Brian Barry-Murphy | [Roster](https://truehighlights.com/championship-2026-27/team/cardiff-city) |
| Charlton Athletic | 30 | Nathan Jones | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/charlton.htm) |
| Derby County | 30 | John Eustace | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/derby.htm) |
| Lincoln City | 24 | Alan Sheehan | [Roster](https://truehighlights.com/championship-2026-27/team/lincoln-city) |
| Middlesbrough | 30 | Kim Hellberg | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/middles.htm) |
| Millwall | 30 | Alex Neil | [Roster](https://truehighlights.com/championship-2026-27/team/millwall) |
| Norwich City | 30 | Jon Dahl Tomasson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/norwich.htm) |
| Portsmouth | 30 | John Mousinho | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/portsm.htm) |
| Preston North End | 30 | Graham Alexander | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/preston.htm) |
| Queens Park Rangers | 30 | Julien Stéphan | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/qpr.htm) |
| Sheffield United | 25 | Chris Wilder | [Roster](https://truehighlights.com/championship-2026-27/team/sheffield-united) |
| Southampton | 30 | Tonda Eckert | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/southam.htm) |
| Stoke City | 30 | Mark Robins | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/stoke.htm) |
| Swansea City | 29 | Freyr Alexandersson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/swansea.htm) |
| Watford | 30 | Edward Iordănescu | [Roster](https://footballsquads.co.uk/eng/2026-2027/flcham/watford.htm) |
| West Bromwich Albion | 22 | James Morrison | [Roster](https://truehighlights.com/championship-2026-27/team/west-bromwich-albion) |
| West Ham United | 30 | Scott Parker | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/westham.htm) |
| Wolverhampton Wanderers | 30 | César Peixoto | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/wolves.htm) |
| Wrexham | 30 | Phil Parkinson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flcham/wrexham.htm) |
| Barnsley | 27 | Daniel Stendel | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/barnsley.htm) |
| Blackpool | 24 | Travis Binnion | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/blackpo.htm) |
| Bradford City | 28 | Michael Duff | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/bradford.htm) |
| Bromley | 30 | Karl Robinson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/bromley.htm) |
| Burton Albion | 25 | Gary Bowyer | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/burton.htm) |
| Cambridge United | 25 | Neil Harris | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/cambr.htm) |
| Doncaster Rovers | 30 | Grant McCann | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/doncast.htm) |
| Huddersfield Town | 30 | Martin Drury | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/hudders.htm) |
| Leicester City | 30 | Russell Martin | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/leicester.htm) |
| Leyton Orient | 30 | Richie Wellens | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/leyton.htm) |
| Luton Town | 30 | Jack Wilshere | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/luton.htm) |
| Mansfield Town | 24 | Nigel Clough | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/mansfield.htm) |
| Milton Keynes Dons | 28 | Paul Warne | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/mkdons.htm) |
| Notts County | 30 | Martin Paterson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/nottsco.htm) |
| Oxford United | 30 | Aaron Ramsey | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/oxfordu.htm) |
| Peterborough United | 30 | Robbie Savage | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/peterb.htm) |
| Plymouth Argyle | 30 | Kevin Nancekivell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/plymouth.htm) |
| Reading | 30 | Leam Richardson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/reading.htm) |
| Sheffield Wednesday | 30 | Dave Challinor | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/sheffwed.htm) |
| Stevenage | 29 | Alex Revell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/stevenage.htm) |
| Stockport County | 30 | Jimmy McNulty | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/stockprt.htm) |
| Wigan Athletic | 29 | Gary Caldwell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/wigan.htm) |
| AFC Wimbledon | 26 | Johnnie Jackson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/afcwimb.htm) |
| Wycombe Wanderers | 30 | Tom Hounsell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/flone/wycombe.htm) |
| Accrington Stanley | 28 | John Doolan | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/accring.htm) |
| Barnet | 24 | Dean Brennan | [Roster](https://footballsquads.co.uk/eng/2026-2027/fltwo/barnet.htm) |
| Bristol Rovers | 29 | Ian Evatt | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/bristolr.htm) |
| Cheltenham Town | 24 | Steve Cotterill | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/chelt.htm) |
| Chesterfield | 30 | Paul Cook | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/chestrf.htm) |
| Colchester United | 30 | Danny Cowley | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/colches.htm) |
| Crawley Town | 30 | Kevin Blackwell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/crawley.htm) |
| Crewe Alexandra | 26 | Lee Bell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/crewe.htm) |
| Exeter City | 30 | Matt Taylor | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/exeter.htm) |
| Fleetwood Town | 30 | Matt Lawlor | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/fleetwood.htm) |
| Gillingham | 25 | Gareth Ainsworth | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/gilling.htm) |
| Grimsby Town | 30 | David Artell | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/grimsby.htm) |
| Newport County | 30 | Hayden Mullins | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/newport.htm) |
| Northampton Town | 27 | Stuart Maynard | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/northam.htm) |
| Oldham Athletic | 24 | Micky Mellon | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/oldham.htm) |
| Port Vale | 27 | Jon Brady | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/portv.htm) |
| Rochdale | 30 | Ian Henderson | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/rochdale.htm) |
| Rotherham United | 28 | Steve McClaren | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/rother.htm) |
| Salford City | 30 | Peter Cklamovski | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/salford.htm) |
| Shrewsbury Town | 24 | Gavin Cowan | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/shrews.htm) |
| Swindon Town | 30 | Andy Woodman | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/swindon.htm) |
| Tranmere Rovers | 30 | Darrell Clarke | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/tranmere.htm) |
| Walsall | 25 | Lee Grant | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/walsall.htm) |
| York City | 22 | Scott Lindsey | [Roster](https://www.footballsquads.co.uk/eng/2026-2027/fltwo/york.htm) |

## Regression tests

Run `node --test england-database.test.mjs` from repository root with Node 24. Tests exercise actual game parser, ID uniqueness/references, Swedish record hashes, career creation for both countries, save serialisation, import isolation, and a 46-round Championship season including promotion and relegation.
