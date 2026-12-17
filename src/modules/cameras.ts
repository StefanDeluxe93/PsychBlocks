// Cámaras: efectos, enfoque y desplazamiento.

import { B, C, D, N, stmt, val } from './dsl';
import { CAMERAS, CHARACTERS } from './shared';
import type { PsychModule } from './types';

const g = (n: string) => `grp.cameras.${n}`;

export const camerasModule: PsychModule = {
  id: 'cameras',
  colour: '#6D5DD3',
  blocks: [
    stmt('cameraShake', [D('camera', CAMERAS, 'camGame'), N('intensity', 0.05), N('duration', 0.5)], { group: g('effects') }),
    stmt('cameraFlash', [D('camera', CAMERAS, 'camGame'), C('color'), N('duration', 1), B('forced')], { group: g('effects') }),
    stmt('cameraFade', [D('camera', CAMERAS, 'camGame'), C('color', '000000'), N('duration', 1), B('forced'), B('fadeOut')], { group: g('effects') }),
    stmt('cameraSetTarget', [D('target', CHARACTERS, 'boyfriend')], { group: g('focus') }),
    stmt('setCameraFollowPoint', [N('x'), N('y')], { group: g('focus') }),
    stmt('addCameraFollowPoint', [N('x'), N('y')], { group: g('focus') }),
    val('getCameraFollowX', 'Number', [], { group: g('focus') }),
    val('getCameraFollowY', 'Number', [], { group: g('focus') }),
    stmt('setCameraScroll', [N('x'), N('y')], { group: g('scroll') }),
    stmt('addCameraScroll', [N('x'), N('y')], { group: g('scroll') }),
    val('getCameraScrollX', 'Number', [], { group: g('scroll') }),
    val('getCameraScrollY', 'Number', [], { group: g('scroll') }),
  ],
  messages: {
    es: {
      'cat.cameras': 'Cámaras',
      'grp.cameras.effects': 'Efectos',
      'grp.cameras.focus': 'Enfoque',
      'grp.cameras.scroll': 'Desplazamiento',
      psb_cameraShake: 'sacudir la cámara %1 con intensidad %2 durante %3 s',
      psb_cameraFlash: 'destello en la cámara %1 de color %2 durante %3 s, forzar: %4',
      psb_cameraFade: 'fundido en la cámara %1 a color %2 durante %3 s, forzar: %4, desvanecer hacia fuera: %5',
      psb_cameraSetTarget: 'enfocar la cámara en %1',
      psb_setCameraFollowPoint: 'punto de seguimiento de la cámara en x %1 y %2',
      psb_addCameraFollowPoint: 'mover el punto de seguimiento x %1 y %2',
      psb_getCameraFollowX: 'x del punto de seguimiento',
      psb_getCameraFollowY: 'y del punto de seguimiento',
      psb_setCameraScroll: 'desplazamiento de la cámara a x %1 y %2',
      psb_addCameraScroll: 'desplazar la cámara x %1 y %2',
      psb_getCameraScrollX: 'x del desplazamiento de la cámara',
      psb_getCameraScrollY: 'y del desplazamiento de la cámara',
    },
    en: {
      'cat.cameras': 'Cameras',
      'grp.cameras.effects': 'Effects',
      'grp.cameras.focus': 'Focus',
      'grp.cameras.scroll': 'Scroll',
      psb_cameraShake: 'shake camera %1 with intensity %2 for %3 s',
      psb_cameraFlash: 'flash camera %1 with color %2 for %3 s, forced: %4',
      psb_cameraFade: 'fade camera %1 to color %2 for %3 s, forced: %4, fade out: %5',
      psb_cameraSetTarget: 'focus camera on %1',
      psb_setCameraFollowPoint: 'camera follow point at x %1 y %2',
      psb_addCameraFollowPoint: 'move follow point by x %1 y %2',
      psb_getCameraFollowX: 'follow point x',
      psb_getCameraFollowY: 'follow point y',
      psb_setCameraScroll: 'camera scroll to x %1 y %2',
      psb_addCameraScroll: 'scroll camera by x %1 y %2',
      psb_getCameraScrollX: 'camera scroll x',
      psb_getCameraScrollY: 'camera scroll y',
    },
  },
};
