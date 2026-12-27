# Setting up the iPad

Do this once, on Wi-Fi. The game's address is: **https://1419krusty.github.io/euchre/**

## 1. Install the game
1. Open the address in **Safari**.
2. Tap the **Share** button (square with an arrow), then **Add to Home Screen**, then **Add**.
3. Open the game **from its new icon** while still on Wi-Fi, and wait about 10 seconds. This step matters: the icon keeps its own copy, separate from Safari's.
4. Press Home and turn on **Airplane Mode**. Double-press Home and swipe the game away, then open it from the icon again. If it opens, it no longer needs the internet.
5. Turn Airplane Mode off if you want Wi-Fi on.

## 2. Settings that help
- **Settings > Display & Brightness > Auto-Lock:** choose a longer time.
- **Settings > General > Software Update:** turn automatic updates off.
- Turn the iPad sideways, the way he will hold it.

## 3. Lock it to the game
1. Go to **Settings > General > Accessibility > Guided Access** and turn it on.
2. Tap **Passcode Settings > Set Guided Access Passcode**. Write it down and keep it with the family.
3. Open the game and **triple-click the Home button**.
4. Tap **Options** at the bottom. Turn **off** Sleep/Wake Button, Volume Buttons and Motion. Leave **Touch on**.
5. Tap **Start**.

The Home button should now do nothing but show a short message.

**To unlock:** triple-click Home, enter the passcode, tap **End**.

## 4. Check these before you leave him with it
- He can read the cards from where he normally sits.
- Pressing Home does not leave the game.
- Let the screen go dark, then wake it. The game should still be there.
- Turn the iPad fully off and on. If it is no longer locked, open the game, triple-click Home and tap **Start**. The score is saved.

## If something goes wrong
- **The iPad shows its normal screen:** open the game, triple-click Home, tap **Start**.
- **The game will not open:** connect to Wi-Fi and open it from the icon again.
- **The iPad does not respond to touch:** unlock it as above, start again, and check that Touch is on in Options.

# Changing the game later
Run `tests/run.sh` after any change. Raise `VERSION` in `sw.js` each time you publish, or iPads keep the old copy. The iPad picks up a new version when the game is opened on Wi-Fi, and shows it the next time after that.
