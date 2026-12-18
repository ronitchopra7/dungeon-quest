# Abyssal Ascent

A 2D action RPG set in Oakhaven, a city built on the edge of the Abyss. When your friend Tomas disappears after reporting for the night shift, you follow the trail beneath the city and discover what keeps its lamps burning.

## The game

- Create your character and pick an origin with its own combat ability and signature weapon.
- Fight through distinct districts, learn new abilities, and spend Sparks at the Forge on upgrades.
- Choose how to help the people you meet. Your decisions change missions, boss encounters, and the city's ending.
- Resume from automatic saves as you move through the campaign.

## Default controls

| Action | Key |
| --- | --- |
| Move | WASD or arrow keys |
| Attack | Left click or J |
| Dash and Whirl | Space and K |
| Interact | F |
| Potion | R |
| Trait ability and learned art | Z and X |
| Arsenal and pause | Tab and Esc |

You can remap the controls from **Controls & Keybinds** on the title screen.

## Vercel deployment

Import this repository with the root directory set to the repository root. Choose **Other** as the framework preset and leave the build command blank. Vercel serves `index.html` and the game's assets directly. [Vercel static build settings](https://vercel.com/docs/builds#skipping-the-build-step)

## Desktop development

The [Unity desktop project](unity/README.md) packages the campaign for Windows and macOS and includes SteamPipe build instructions.

Run the gameplay and save tests with `node --test tests/*.mjs`.
