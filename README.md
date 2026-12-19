# MMM-AntarcticIcebergTracker

A [MagicMirror²](https://magicmirror.builders/) module by TouaregWarrior that tracks Antarctica’s largest monitored icebergs using US National Ice Center data. Features rotating iceberg profiles, a polar map, dimensions, surface area, geographical coordinates, drift direction, estimated speed, historical area changes and size comparisons with familiar geographical locations.

## Example

![Screenshot](MMM-AntarcticIcebergTracker.png)

B22A on 18 December 2026, with an illustrative check time. The cyan marker shows the reported position. The South Pole is central, with 0° longitude down and east to the right. Coastline from Natural Earth 1:110m land, public domain.

## Features

Rotating profiles include dimensions converted from nautical miles, reported area, coordinates and a configurable size comparison. The footer counts the entire report. The header counts the selected profiles.

## Requirements

MagicMirror² with Node.js 20+ or the newer version required by your installation. Internet access for updates and a writable module folder for history. No npm dependencies.

## Installation

Extract the ZIP into ~/MagicMirror/modules so MMM-AntarcticIcebergTracker/MMM-AntarcticIcebergTracker.js sits directly beneath modules. For Git installation use the following commands.

```sh
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-AntarcticIcebergTracker.git
```

## Updating
 
### Moving from MMM-IcebergTracker

Install the new folder alongside the old one. Change only the module name in your existing config entry to `MMM-AntarcticIcebergTracker` and restart. Keep the old folder until the new one has saved `.history.json` after a successful check. If the new folder has no history, it reads the old file without changing it.

### Updating an existing installation

Extract over the existing directory and preserve .history.json. For Git installs run

```sh
cd ~/MagicMirror/modules/MMM-AntarcticIcebergTracker
git pull
```

Restart MagicMirror² after installation or updates. Use `pm2 restart MagicMirror` if that is your PM2 process name.

## Configuration

Add the object to the existing modules array in config/config.js.

```js
{ 
  module: "MMM-AntarcticIcebergTracker", 
  position: "top_right" 
},

```

Full example

```js
{
  module: "MMM-AntarcticIcebergTracker",
  position: "top_right",
  config: {
    title: "Antarctic icebergs",
    width: "450px",
    showUpdateTime: true,
    rotationInterval: 15000,
    updateInterval: 21600000,
    maxIcebergs: 10,
    sortBy: "area",
    showMap: true,
    colourAreaChange: true,
    comparisonName: "Isle of Wight",
    comparisonKm2: 380
  }
},
```

## Configuration Options

Option | Default | Description
---|---|---
position | required | Mirror region outside config
title | Antarctic icebergs | Built-in title. Leave the external header unset.
width | 450px | CSS width
showUpdateTime | true | Local time of last successful check this session
rotationInterval | 15000 | Milliseconds per profile, minimum 3000
updateInterval | 21600000 | Milliseconds between checks, minimum 3600000
maxIcebergs | 10 | Positive integer or 0 for all
sortBy | area | Descending area, movement (km) or speed (km/day). Missing estimates come last. Area breaks ties.
showMap | true | Display the polar map
colourAreaChange | true | Green for growth, red for loss and neutral for no change. Set false for neutral values.
comparisonName | Isle of Wight | Label for the comparison area
comparisonKm2 | 380 | Approximate reference area in km², 0 hides comparison

2026 USNIC reports supply initial history on installation and upgrade. For newer reports the module searches the preceding 28 days for the latest archived CSV. If unavailable, it uses local observations and retries at the next check. A zero means no measured change at the displayed precision. Failed checks show a warning. Two different USNIC update dates for the same ID are needed. Repeat checks preserve the earlier date. The module compares the two latest reports it has collected, which may skip intervening publications. Drift is straight-line great-circle displacement with initial compass bearing and average km/day. Grey dashes indicate missing history. The drift arrow shows compass direction and the day count gives the observation interval. The signed km² figure is the change in reported area. Position rounding and revised measurements affect estimates. New fragments appear under their own IDs. Missing IDs drop off the display without assuming they melted.

## Notifications

No public notifications. ICE_REQUEST and ICE_REPORT are internal socket messages.

## Development

Run `npm test` inside the module to check CSV parsing, archive selection, upgrades, caching and drift calculations.

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

[MIT](LICENSE.md) 

## Changelog

[Changelog](CHANGELOG.md)
