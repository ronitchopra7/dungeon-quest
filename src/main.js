import { GameEngine } from './game.js?v=classic33';
import { UIController } from './ui.js?v=classic33';

const canvas = document.getElementById('gameCanvas');
let ui;

const game = new GameEngine(canvas, {
  onRoomChanged: (ch, room, showCard) => ui.onRoomChanged(ch, room, showCard),
  onStartDialogue: (lines, onDone) => ui.startDialogue(lines, onDone),
  onAdvanceDialogue: () => ui.advanceDialogue(),
  onOpenShop: (merchant) => ui.openShop(merchant),
  onToggleArsenal: () => ui.toggleArsenal(),
  onEscape: () => ui.onEscape(),
  onHudUpdate: (p, boss, interactable) => ui.updateHud(p, boss, interactable),
  onDecision: (story) => ui.openDecision(story),
  onUpgrade: (player) => ui.openUpgrade(player),
  onGameOver: (p) => ui.showGameOver(p),
  onVictory: (p) => ui.showVictory(p),
});

ui = new UIController(game);
ui.showTitle();
