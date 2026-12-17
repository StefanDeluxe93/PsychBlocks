// Listas de valores que se repiten en varios módulos (verificadas con el código fuente de Psych Engine 1.0.4).

/** Funciones de suavizado de FlxEase. */
export const EASES = [
  'linear',
  'quadIn', 'quadOut', 'quadInOut',
  'cubeIn', 'cubeOut', 'cubeInOut',
  'quartIn', 'quartOut', 'quartInOut',
  'quintIn', 'quintOut', 'quintInOut',
  'smoothStepIn', 'smoothStepOut', 'smoothStepInOut',
  'smootherStepIn', 'smootherStepOut', 'smootherStepInOut',
  'sineIn', 'sineOut', 'sineInOut',
  'bounceIn', 'bounceOut', 'bounceInOut',
  'circIn', 'circOut', 'circInOut',
  'expoIn', 'expoOut', 'expoInOut',
  'backIn', 'backOut', 'backInOut',
  'elasticIn', 'elasticOut', 'elasticInOut',
] as const;

/** LuaUtils.cameraFromString */
export const CAMERAS = ['camGame', 'camHUD', 'camOther'] as const;

/** Personajes principales del juego. */
export const CHARACTERS = ['boyfriend', 'dad', 'gf'] as const;

/** LuaUtils.blendModeFromString */
export const BLEND_MODES = [
  'add', 'alpha', 'darken', 'difference', 'erase', 'hardlight', 'invert',
  'layer', 'lighten', 'multiply', 'overlay', 'screen', 'shader', 'subtract',
] as const;

/** LuaUtils.loadFrames */
export const SPRITE_TYPES = ['auto', 'sparrow', 'packer', 'aseprite'] as const;

/** CoolUtil.setTextBorderFromString */
export const BORDER_STYLES = ['outline', 'shadow', 'outline_fast', 'none'] as const;

export const TEXT_ALIGNMENTS = ['left', 'center', 'right'] as const;
export const MOUSE_BUTTONS = ['left', 'middle', 'right'] as const;
