// Compatibility exports; the old sequence-of-stations implementation was removed.
export {remasterScenes as puzzleScenes,remasterSolutions as puzzleSolutions,resetAction as resetPuzzle,actionTick as puzzleTick,actionSolids as puzzleSolids,actionPrompt as puzzlePrompt} from './jiajia-pixel-remaster.js?v=mobile-camera-1';
export function drawPuzzle(){} // All world art is drawn by the detailed renderer.
