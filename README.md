# Te buscamos

**[Open it](https://diegovinascodev.github.io/te-buscamos/)** · Español e inglés

A page that makes the flyer of a missing person, ready to share on social networks or to print. It asks short questions, one at a time, and works for any country. The photo is edited in the browser and **never leaves the device**.

Built with Angular and TypeScript. There is no server, no accounts and no database.

<img src="docs/flyer-en.jpg" width="420" alt="Example flyer of a made-up person, with a drawing of her clothes and a satellite map of the area">

*The person in the example is made up.*

## What it does

- **One question at a time.** Most of them can be skipped. The finished flyer appears at the end, and any answer can be changed from there.
- **Photo or drawing.** The photo can be moved, zoomed, straightened, lit and blurred in places. The drawing shows the clothes of that day and fills in with every answer.
- **The point appears on its own.** Choosing the town marks it on a satellite map, and choosing a park, a station or a neighborhood moves the point there.
- **Every country.** Its towns, its police number, feet or meters, and the flyer in Spanish or English.
- **Three sizes and the text to go with them.** Post, story and letter-size poster.
- **A closing flyer** for when the person is found. It does not say where or how they are.

## How it protects people

- The photo is redrawn on a `canvas`, which drops the GPS position and everything else the camera saved.
- The security policy of the page (CSP) only allows its own site, the satellite map and the search of places. There are no cookies and nothing goes to `localStorage`: closing the tab erases everything.
- The flyer never states something the family did not say. What is missing stays gray in the drawing and out of the text.
- Flyers of children are not made here. The page sends the family to the authorities.
- A police number is suggested only when two sources agree, or an official one confirms it. Otherwise the family has to write it. Outside Colombia the page always asks them to check it.

Two outside services are used. [EOX](https://maps.eox.at) serves the map, so it can tell which area is being looked at. [Photon](https://photon.komoot.io) looks up places, so it gets the name of the place being typed. Neither gets the photo or any other answer.

The page does not verify reports.

## Run it

```bash
npm install
npm start
```

It opens at http://localhost:4200. Run the tests with `npm test`. Every push to `main` is tested, built and published by GitHub Actions.

## How it is organized

| Folder | What is in it |
| --- | --- |
| `src/app/core` | The person, the questions, the texts in each language, the rules, countries and places |
| `src/app/photo` | Photo editor. The geometry is apart from the `canvas`, so it can be tested |
| `src/app/flyer` | Layout of the flyer, satellite map, image and sharing |
| `src/app/shared` | Pieces of the questions: options, colors, places, map and drawing |
| `src/app/pages` | Screens |
| `public/towns` | One small file of towns per country, loaded only when it is needed |

To add a language, write a file like `text-en.ts`, its grammar in `words.ts` and its names in the lists. The compiler points out what is missing.

## Maps and data

- Satellite: [EOxCloudless](https://cloudless.eox.at) by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2025), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). **Non-commercial use only.** The piece of map on each flyer keeps that license and carries the credit.
- Names on the map and places: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Towns: [GeoNames](https://www.geonames.org), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), places with more than 5,000 people or that are a seat of government. For Colombia, the 1,122 municipalities of DANE's [DIVIPOLA](https://www.datos.gov.co/d/gdxc-w37w).
- Police numbers: [Wikipedia](https://en.wikipedia.org/wiki/List_of_emergency_telephone_numbers) checked against [Wikidata](https://www.wikidata.org/wiki/Property:P2852), December 2026.
