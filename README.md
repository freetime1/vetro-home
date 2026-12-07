# Vetro Home

A Home screen for Samsung TVs running [Vetro](https://github.com/andrearicci93/vetro). Press the Home key and you get a
large clock, the weather, a few values from Home Assistant, then your apps and inputs over a wallpaper that changes
with the time of day.

The look is borrowed, with thanks, from [Glasshouse](https://github.com/rorygallagher2024/glasshouse), the Home for
rooted LG webOS TVs. Vetro Home is its own code, written for Samsung's Tizen and for Vetro: none of Glasshouse is copied
into it, but its layout, its sizes and its typefaces were the model.

![The Home in the afternoon](docs/screenshots/home.png)

![Inputs, in the evening](docs/screenshots/inputs.png)

The screenshots come from the local preview (`dev/`), with made-up apps, devices and values and a drawn wallpaper.

## What it shows

At the top, the clock and the date, the weather, and up to four values from Home Assistant, each with an icon and a
label: power from the solar panels, a battery, an outdoor temperature, whether the internet is on its backup line.

Under them come the rows. The apps are the app row of Samsung's Home, in your order, as Vetro's launcher reads it;
an All apps tile opens every installed app, a gear tile the quick settings and a TV tile live TV (it can be turned off
in the settings). Hold OK on a tile to move it along the row or take it off Home (the All apps tile always stays;
Settings and Samsung's own Home can come back from All apps).

All apps starts from the list Vetro's launcher keeps and checks it against what is on the TV now: an app installed
since then is there without setting the launcher up again, and one that was uninstalled is gone. Samsung's own store
is listed too, as Samsung Apps, next to TV-Store, so apps can be installed from either. Hold OK on an app to add it to
Home or to uninstall it, when the TV lets that package go (a second OK confirms). The inputs are Live TV and the HDMI ports, with the
name each device gives itself over HDMI-CEC and an icon for its kind (streaming box, games console, sound bar, disc
player, computer); empty ports can be left out. A third row of Home Assistant cards is off unless you want it: lights,
switches, covers, climate, fans, scenes and scripts, where OK switches a card and holding OK adjusts it with left/right
or CH −/+.

![Home Assistant cards, at night](docs/screenshots/cards.png)

![All apps](docs/screenshots/all-apps.png)

The wallpaper has four time slots for morning, afternoon, evening and night. Choose a Glasshouse set, pick photos from
Unsplash, upload your own pictures, or turn the wallpaper off. A darkening setting and a soft shade keep the text
readable. After a few minutes without the remote, only the clock stays.

The Home follows the TV's language: English, Italian, Spanish, French, Portuguese or German (English for any other).

## Settings

Everything is set from Vetro's dashboard, in the **Home** tab under Vetro Shards. Changes are saved as you make them
and the TV shows them within a minute. The quick things also have a panel on the TV itself (the gear tile): wallpaper,
drift, fade, darkening, weather source and units, names under icons, the inputs and cards rows, and the minutes before
the Home dims. The Home Assistant address and token, the place and the entities stay on Vetro's page.

![Quick settings on the TV](docs/screenshots/quick-settings.png)

![The settings page](docs/screenshots/settings.png)

The weather comes from [Open-Meteo](https://open-meteo.com/) for a place you search by name (no account or key), or
from a weather entity in Home Assistant. Home Assistant is optional: without it the Home shows the clock, the weather,
apps and inputs. With it, you pick values and cards from a searchable list that shows each entity's current state.

### Unsplash wallpaper

1. Install and activate Vetro Home, then open **Vetro Shards → Home → Wallpaper** and select **Unsplash**.
2. Register an application with Unsplash and enter its **Access Key** under **Unsplash**, then select **Save key**.
   [Unsplash applications](https://unsplash.com/oauth/applications)
3. Use **Randomize wallpapers** to fill the time slots in one step. To pick a photo for a single slot, choose
   **Find photo**. Search or browse the gallery, select a photo to preview it, then choose **Use photo**.

Your selections stay in place until you change them. An uploaded picture takes priority for its time slot. Empty slots
use a cached Landscape picture when available.

## Install

You need a Samsung TV with Vetro. Vetro Home was tested with Vetro 0.7.3 on Tizen 9.0.

1. Install the Shard. In Vetro's dashboard, Vetro Shards → Load plugin catalog → Vetro Home, then switch it on.
   Or install `vetro-home-<version>.vplugin` from the [releases](https://github.com/itsjustdeepred/vetro-home/releases)
   (Developer mode in Vetro Shards).
2. Install the TV app. Vetro Home is in the [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) catalog, under
   Home screens & ambient: install it from Apps2Samsung on your computer or phone, or from
   [TV-Store](https://github.com/Apps2Samsung/TV-Store) on the TV itself. Or download `VetroHome.wgt` from the releases and
   install it with any tool that signs and installs a `.wgt`. It is a page of a few lines that waits for the Shard and
   opens the Home; it never needs to be installed again when the Home changes.
3. Make it the Home. In Vetro's dashboard, open Launcher, turn on Custom launcher and choose Vetro Home as its app. The Home key now opens it.
4. Set it up. Open the Home tab under Vetro Shards: choose the place for the weather, connect Home Assistant if
   you use it, and pick a wallpaper.

If the Home key shows a house and the line "Vetro Home is not answering yet", the Shard is switched off.

## What it does on the TV

The Shard serves the Home on port 8131 of the TV's own addresses, because Tizen does not let an app reach another
package's process on 127.0.0.1 but does let it reach the TV's LAN address. Requests from any other machine are refused.

It runs two kinds of commands as root, through Vetro: `app_launcher -s <appId>` to open the app you choose (closing
it first with `app_launcher -k` when Vetro's launcher says so), and `app_launcher -s org.tizen.tv-viewer` to show the
picture after you choose an input. When you uninstall an app from All apps, it asks Vetro to remove that package
(`/components/action`), with the same rule as Vetro's own page: a user package the TV marks removable, never Vetro
itself or this Home's app.

It contacts Vetro on 127.0.0.1, Open-Meteo for internet weather, your Home Assistant if connected, and
raw.githubusercontent.com to download the Glasshouse sets and checksums. With Unsplash configured, the Shard
contacts the Unsplash API when you save a key, find a photo, or set a photo as wallpaper. The dashboard and TV
load Unsplash images directly from Unsplash's image CDN. The Home Assistant token and Unsplash Access Key are
stored in the Shard's settings on the TV.

## Build and preview

```
scripts/build.sh                  # dist/vetro-home-<version>.vplugin and dist/VetroHome.wgt (unsigned)
scripts/deploy.sh <tv-ip>         # install or update the Shard through Vetro's API (pairing off)
python3 dev/make-demo.py          # once: the made-up apps, icons and wallpapers of the preview
node dev/run.js                   # the preview: Home on http://127.0.0.1:18131/, settings on
                                  # http://127.0.0.1:18100/plugins/vetro-home/api/ui
node dev/keys.mjs out.png Down Right   # drive the Home with remote keys and take a screenshot
```

`scripts/build.sh` uses Vetro's own packer (it clones the Vetro repository into `~/.cache/vetro-src` the first time).
The Shard is plain ES5 for the Node versions Vetro runs on (4.4 to 20).

## Credits

- [Glasshouse](https://github.com/rorygallagher2024/glasshouse) by Rory Gallagher, the model for the layout and the look.
- [glasshouse-wallpapers](https://github.com/rorygallagher2024/glasshouse-wallpapers), pictures by
  [@Nutcasey](https://github.com/Nutcasey), downloaded to the TV when chosen and not included here.
- [Open-Meteo](https://open-meteo.com/) for the weather (CC BY 4.0); the Home credits it in a corner.
- [Outfit](https://github.com/Outfitio/Outfit-Fonts) and [Manrope](https://github.com/davelab6/manrope), SIL Open
  Font License 1.1 (`assets/fonts`).
- [Vetro](https://github.com/andrearicci93/vetro), which makes all of this possible.

Vetro Home was written with the help of an AI coding assistant (Claude). The author reviewed the code and tested it
on their own Samsung TV (Tizen 9.0, Vetro 0.7.3).

## License

MIT, see [LICENSE](LICENSE).
