# Laimīgi bērni · Digital art guide

## The river world

The club, family portal and Discovery Atlas share a Latvian river valley, nine companions and a [fox mark](../static/brand/fox.png). Write **Laimīgi bērni** in all three languages. Use **Kopā augam** above **Растём вместе** on the bilingual club homepage. The illustrations depict fictional characters and places.

Use the [local artwork](../static/world/) as the reference for future illustrations. Build the silhouette first, with deep teal shadow shapes, a warm rim of sunlight and a few bright accents. Keep the river turquoise, treetops layered and the roofs warm. Reserve quiet space for text and put labels in the application so they can be translated. The atlas has a 3:2 aspect ratio. Adjust map stops and walking paths together if the composition changes.

### Interface

Use locally hosted [Nunito ExtraBold](../static/brand/OFL-Nunito.txt) for display text and [Rubik](../static/brand/OFL-Rubik.txt) for reading text. The palette and motion preferences live in [app.css](../src/app.css). Use Ink (#113343) on Cream (#FFF8EC) for family and staff pages, with dark teal (#104755) actions. Use warm cream on deep blue (#122A3A) and gold (#FFCF61) for primary game actions. Pair feedback colours with text and shapes. Keep forms conventional and show illustrations where they identify the activity or hero.

### Companions

| Saved avatar | LV       | RU       | EN     | Silhouette                       |
| ------------ | -------- | -------- | ------ | -------------------------------- |
| leaf         | Asniņš   | Росток   | Sprout | Mint cat with a sprout           |
| compass      | Pēdiņa   | Следопыт | Scout  | Fox with a compass clasp         |
| crystal      | Prizma   | Призма   | Prism  | Violet dragon with crystal horns |
| otter        | Vilnītis | Волна    | Ripple | River otter in a sailor’s cap    |
| owl          | Zvaigzne | Искра    | Nova   | Indigo owl with a star clasp     |
| hare         | Žiglis   | Вжик     | Dash   | Golden hare with flight goggles  |
| panda        | Piks     | Пик      | Pip    | Red panda pilot                  |
| griffin      | Vējiņš   | Ветерок  | Gust   | Winged griffin                   |
| hedgehog     | Magone   | Маки     | Poppy  | Hedgehog engineer                |

The [forest sheet](../static/world/companions.webp) contains the first three companions and the [river sheet](../static/world/companions-river.webp) contains the next three. The [sky sheet](../static/world/sky-crew.webp) contains the final three, with a matching [action sheet](../static/world/sky-actions.webp) for waves and magnifying glasses. The three companion sheets use three equal columns in table order and two rows for resting and celebrating. Use Emblem for the hero, including the atlas, lessons, ranger patrols and reward panels. Guest selections use session storage in the current tab. Family selections keep the existing profile identifiers. Motion responds to choosing, travelling, arriving and earning a reward. Respect reduced motion, keep keyboard focus visible and retain the result when animation is disabled.

The moon button switches the atlas to [night](../static/world/discovery-night.webp). Keep both maps aligned with the same pins and paths. Pair each location with its night illustration through `useWorldLight` so lessons and games share the tab’s lighting. TrailGuide offers a short, optional clue in the content language. Keep the controls in the interface language and leave the puzzle visible when a clue opens.

## Digital game chapter

The illustrated atlas is the setting. Keep the workspace for decisions clear of scenery. After a successful ferry crossing in the current age band, players can visit the **Signal Workshop** from the arrival screen, map pin or workshop panel. Calm feedback asks the player to reread a specific clue and preserves the board for another try. The river expedition log groups the two shore quests, ferry, workshop and archive in one view. It shows supplies still to find and leads directly to the next activity. Signed-in explorers carry earned chapter marks between devices, and the family cards show each hero’s current age-band progress. The Cartographer artwork marks a completed expedition for the selected age band.

| Age band | What the player does                                                                 |
| -------- | ------------------------------------------------------------------------------------ |
| 4–6      | Copy three visible symbols from left to right                                        |
| 7–9      | Arrange four symbols using a fixed position, matching ends and an adjacent pair      |
| 10–12    | Deduce a five-symbol signal from position, matching ends, exact counts and adjacency |

Each band has six blueprints and its own **Signal Maker** completion mark. Guest completion is stored in this browser. Signed-in heroes carry earned marks between devices, while unfinished blueprints are resumed on the device where they were started. Interface controls follow the selected UI language. A hero’s learning content, including puzzle instructions, follows the learning language on the hero profile.

Keep interactive text in LV, RU and EN dictionaries. Pair colour with shape and a readable name, use clear keyboard focus, and make core controls operable with a tap, Enter or Space. A chapter should give the child time to read, check and revise.

## River Archive

The archive opens after the Signal Workshop. Explorers fit map pieces on a sheet. Ages 4–6 match printed symbols, ages 7–9 rotate pieces to fill the outline, and ages 10–12 also align pieces with fixed landmarks. Each piece has a symbol and colour, and the same controls work with touch or a keyboard. Archived maps contribute a Cartographer mark for that age band.

## River Survey

The filed map opens three wildlife surveys for the explorer’s age band. Ages 4–6 count repeated animal drawings with totals available to screen readers. Ages 7–9 compare counts taken over equal observation periods. Ages 10–12 select a site and two field records to justify a comparison. The trays use Cream with Ink text, Sky for the selected site and Mint for checked evidence. Each selected site and field record also has a native checked control. The journal stores filed cases on the current device, separately for each hero and age band.

## Production assets

The illustrations, mark and sprites were generated specifically for the portal with OpenAI image generation and exported locally. No external image service is needed at runtime.

- The club uses the group portrait and family workshop illustration under [brand](../static/brand/).
- The platform layers the companions and grassy ledge over the river panorama. The six [places](../static/world/places/) also illustrate lesson cards.
- The [study sheet](../static/world/studies.webp) is four columns wide. Its first row covers classic, lab, field and garden. The second covers data, balance, spinners and the notebook.
- Ranger patches and [mail delivery](../static/world/mail-run/) use four equal quadrants per sheet, ordered left to right then top to bottom. Keep tile symbols and the legend synchronized. Test collected states for the sack and star buoy.
- Include new child-facing assets in the explicit read-only route list and test them in child mode. Keep session choices separate from authenticated profile settings.
