// Logros del mod y presencia de Discord.

import { B, N, S, stmt, val } from './dsl';
import type { PsychModule } from './types';

const g = (n: string) => `grp.achievements.${n}`;

export const achievementsModule: PsychModule = {
  id: 'achievements',
  colour: '#B8860B',
  blocks: [
    val('achievementExists', 'Boolean', [S('name', 'mi_logro')], { group: g('achievements') }),
    val('isAchievementUnlocked', 'Boolean', [S('name', 'mi_logro')], { group: g('achievements') }),
    stmt('unlockAchievement', [S('name', 'mi_logro')], { group: g('achievements') }),
    val('getAchievementScore', 'Number', [S('name', 'mi_logro')], { group: g('achievements') }),
    stmt('setAchievementScore', [S('name', 'mi_logro'), N('value'), B('saveIfNotUnlocked', true)], { group: g('achievements') }),
    stmt('addAchievementScore', [S('name', 'mi_logro'), N('value', 1), B('saveIfNotUnlocked', true)], { group: g('achievements') }),
    stmt('changeDiscordPresence', [S('details', 'Jugando'), S('state'), S('smallImageKey'), B('hasStartTimestamp'), N('endTimestamp'), S('largeImageKey', 'icon')], { group: g('discord') }),
    stmt('changeDiscordClientID', [S('newID')], { group: g('discord') }),
  ],
  messages: {
    es: {
      'cat.achievements': 'Logros y Discord',
      'grp.achievements.achievements': 'Logros',
      'grp.achievements.discord': 'Discord',
      psb_achievementExists: '¿existe el logro %1?',
      psb_isAchievementUnlocked: '¿está desbloqueado el logro %1?',
      psb_unlockAchievement: 'desbloquear el logro %1',
      psb_getAchievementScore: 'progreso del logro %1',
      psb_setAchievementScore: 'progreso del logro %1: %2, guardar aunque no esté desbloqueado: %3',
      psb_addAchievementScore: 'sumar %2 al progreso del logro %1, guardar aunque no esté desbloqueado: %3',
      psb_changeDiscordPresence: 'presencia de Discord: detalles %1, estado %2, icono pequeño %3, contar tiempo: %4, fin %5, icono grande %6',
      psb_changeDiscordClientID: 'cambiar el ID de cliente de Discord a %1',
      'psb_changeDiscordClientID.tip': 'Déjalo vacío para volver al ID por defecto.',
    },
    en: {
      'cat.achievements': 'Achievements and Discord',
      'grp.achievements.achievements': 'Achievements',
      'grp.achievements.discord': 'Discord',
      psb_achievementExists: 'does achievement %1 exist?',
      psb_isAchievementUnlocked: 'is achievement %1 unlocked?',
      psb_unlockAchievement: 'unlock achievement %1',
      psb_getAchievementScore: 'progress of achievement %1',
      psb_setAchievementScore: 'progress of achievement %1: %2, save even if not unlocked: %3',
      psb_addAchievementScore: 'add %2 to progress of achievement %1, save even if not unlocked: %3',
      psb_changeDiscordPresence: 'Discord presence: details %1, state %2, small icon %3, count time: %4, end %5, large icon %6',
      psb_changeDiscordClientID: 'change Discord client ID to %1',
      'psb_changeDiscordClientID.tip': 'Leave empty to go back to the default ID.',
    },
  },
};
