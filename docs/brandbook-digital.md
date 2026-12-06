# Laimīgi bērni · Digital brandbook

**Play Blocks for the Discovery Atlas · Digital supplement 1.0**

This supplement applies the [Picsart brandbook, Edition 1](https://gcdn.picsart.com/cloud-storage/9b53fed5-4800-441c-b94d-8c1b777c7dcd.pdf) to the multilingual learning portal and its illustrated game for ages 4–12. The club and the game share the same name and visual identity.

## Name and mark

Write **Laimīgi bērni** in Latvian, Russian and English interfaces. In bilingual material, place Latvian first and Russian directly below it. Use **Kopā augam** / **Растём вместе** for the paired signature.

The [primary lockup](../static/brand/primary-logo.webp) is for light surfaces. The [Big Block, Little Block mark](../static/brand/play-blocks-mark.png) belongs in compact navigation, as on the portal masthead. Retain the Sky and Tomato shapes and Sunflower heart at their original proportions. Leave the height of the small Tomato block clear on every side. The primary lockup has a 120 px minimum width on screen. The standalone mark has a 32 px minimum size.

## Colour and typography

| Play Blocks colour | Hex       | Digital role                                                  |
| ------------------ | --------- | ------------------------------------------------------------- |
| Cream              | `#FFF8EC` | Paper, cards and play surfaces                                |
| Ink                | `#253046` | Body text, labels, focus rings and primary controls           |
| Sky                | `#407FBC` | Discovery accents and the Wave tile                           |
| Tomato             | `#D33E35` | A strong accent in small amounts, including the original mark |
| Mint               | `#57C4AD` | The Leaf tile and positive accents                            |
| Sunflower          | `#F6BB3E` | The Sun tile and earned moments                               |
| Soft grey          | `#5A6377` | Secondary copy on Cream                                       |

Use **Nunito ExtraBold** for Play Blocks headings and **Rubik Regular** for controls, clues and reading text. The portal hosts both faces locally with Latvian, Cyrillic and English glyphs. The introductory brand surfaces and Signal Workshop use the `--play-*` and `--font-play-*` design tokens in [app.css](../src/app.css).

Computed contrast using the palette values is 12.51:1 for Ink on Cream, 6.23:1 for Ink on Mint, 7.61:1 for Ink on Sunflower and 4.66:1 for white on Tomato. White on Sky reaches 4.22:1 and needs large text. Signal Workshop keeps text labels off the coloured tiles and uses a distinct Wave, Leaf or Sun shape on every tile. Cream is the dominant game UI surface. Keep individual layouts to three field accent colours.

## Digital game chapter

The illustrated atlas is the setting. Play Blocks gives the explorer a clear workspace for decisions. After a successful ferry crossing in the current age band, players can visit the **Signal Workshop** from the arrival screen, map pin or workshop panel. Calm feedback asks the player to reread a specific clue and preserves the board for another try. The river expedition log groups the two shore quests, ferry, workshop and archive in one view. It shows supplies still to find and leads directly to the next activity. Signed-in explorers carry earned chapter marks between devices, and the family cards show each hero’s current age-band progress. The Cartographer artwork marks a completed expedition for the selected age band.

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

| Runtime file                                                 | Source and use                                                                                                                                                                          |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [play-blocks-mark.png](../static/brand/play-blocks-mark.png) | Original symbol paths isolated from the official Picsart primary SVG and rendered to a transparent PNG. Masthead and browser tab.                                                       |
| [primary-logo.webp](../static/brand/primary-logo.webp)       | Official [primary PNG](https://gcdn.picsart.com/cloud-storage/218ffd16-e56a-46fa-83aa-5817fd83ece3.png) with surplus canvas whitespace reduced. Presentations and light brand surfaces. |
| [signal-workshop.webp](../static/world/signal-workshop.webp) | Workshop illustration cropped from [2D Game · Five locations](https://gcdn.picsart.com/cloud-storage/07f501a4-b844-4967-9c32-0f748e509d25.png). Map feature and chapter panel.          |
| [signal-maker.webp](../static/world/signal-maker.webp)       | Puzzle emblem cropped from [2D Game · Achievement badges](https://gcdn.picsart.com/cloud-storage/8d16190b-617d-4523-b970-ca39dc84129d.jpg). Challenge completion.                       |
| [river-archive.webp](../static/world/river-archive.webp)     | Book tower cropped from [2D Game · Five locations](https://gcdn.picsart.com/cloud-storage/07f501a4-b844-4967-9c32-0f748e509d25.png). Archive map feature.                               |
| [cartographer.webp](../static/world/cartographer.webp)       | Star and magnifier cropped from [2D Game · Achievement badges](https://gcdn.picsart.com/cloud-storage/8d16190b-617d-4523-b970-ca39dc84129d.jpg). Archive and expedition completion.     |
| [river-survey.webp](../static/world/river-survey.webp)       | Meadow foreground cropped from [2D World · Layered demo scene](https://gcdn.picsart.com/cloud-storage/52db5824-19c9-4d19-9b61-22fc8587d8c9.png). River Survey entry card.               |
| [ranger-camp.webp](../static/world/ranger-camp.webp)         | [Original Picsart camp illustration](https://gcdn.picsart.com/pipeline-output/7093e498-dbba-4f65-b704-0a557295ce1d.webp) for the Daugava ranger patrols.                                |
| [ranger-patches.webp](../static/world/ranger-patches.webp)   | [Original Picsart patch sheet](https://gcdn.picsart.com/pipeline-output/f8f5ab0b-05ce-4c7c-a80e-aee99497cbef.webp) for the three roles and the Otter Guide rank.                        |

Keep production artwork local and use the smallest export that remains sharp at its display size. Give a decorative crop an empty alternative text when its neighbouring heading already names the location or award. Font licenses ship with the project for [Nunito](../static/brand/OFL-Nunito.txt) and [Rubik](../static/brand/OFL-Rubik.txt).

The [mail-run artwork](../static/world/mail-run/) uses original Picsart exports. Each post uses its own river scene. Equipment and awards share two four-quadrant sheets. [Reed Post, revised using the Mist Post courier as the character reference](https://gcdn.picsart.com/pipeline-output/47f43696-8cb5-490d-952e-b5f8ff8d8638.webp), [Mist Post](https://gcdn.picsart.com/pipeline-output/2876389a-fd6f-4fda-b1a6-e1a92b39bf98.webp), [Bridge Post](https://gcdn.picsart.com/pipeline-output/076c8170-1f09-47a4-855e-00194aff7f62.webp), [equipment and boat](https://gcdn.picsart.com/pipeline-output/a7797f92-90fb-4c0f-889e-8d23516f2f14.webp), [post stamps and Kingfisher seal](https://gcdn.picsart.com/pipeline-output/dd449ed2-8f9e-4579-a8a0-d3a460f9146b.webp).

Orchard Post and Star Post use the Mist Post courier as their character reference. The new sheet holds both pieces of equipment across the top and the two corresponding stamps across the bottom. [Orchard Post](https://gcdn.picsart.com/pipeline-output/b5d3b4d5-601a-4208-a3a3-8c6357786afa.webp), [Star Post](https://gcdn.picsart.com/pipeline-output/f9db8b63-dfe8-4fc8-8802-056f021ba183.webp), [equipment and stamps](https://gcdn.picsart.com/pipeline-output/c3f3396a-559c-49d5-86a1-e6415206c2c3.webp).

The river chart uses twelve painted tiles. Symbols in the corner match the legend. Collecting the floating mail removes the sack from its pontoon, and recording a sighting raises a pennant on the buoy. [Water, bank and docks](https://gcdn.picsart.com/pipeline-output/6bc33ec2-ac90-44d8-9981-21eab567bc11.webp), [crossings and letter](https://gcdn.picsart.com/pipeline-output/2ba41174-7bc2-43e5-ac59-4b8b78774aff.webp), [pontoon and star buoy states](https://gcdn.picsart.com/pipeline-output/6d9a0f2d-0416-423d-a03a-9832bb2e6f27.webp).
