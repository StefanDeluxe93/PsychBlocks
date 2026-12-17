// Archivos del mod y datos guardados (FlxSave).

import { B, S, V, stmt, val } from './dsl';
import type { PsychModule } from './types';

const g = (n: string) => `grp.files.${n}`;

export const filesModule: PsychModule = {
  id: 'files',
  colour: '#8D6E4C',
  blocks: [
    val('checkFileExists', 'Boolean', [S('filename', 'data/archivo.txt'), B('absolute')], { group: g('files') }),
    val('getTextFromFile', 'String', [S('path', 'data/archivo.txt'), B('ignoreModFolders')], { group: g('files') }),
    stmt('saveFile', [S('path', 'data/archivo.txt'), S('content'), B('absolute')], { group: g('files') }),
    stmt('deleteFile', [S('path', 'data/archivo.txt'), B('ignoreModFolders'), B('absolute')], { group: g('files') }),
    val('directoryFileList', 'List', [S('folder', 'data')], { group: g('files') }),
    stmt('initSaveData', [S('name', 'miGuardado'), S('folder', 'psychenginemods')], { group: g('save') }),
    stmt('flushSaveData', [S('name', 'miGuardado')], { group: g('save') }),
    stmt('eraseSaveData', [S('name', 'miGuardado')], { group: g('save') }),
    val('getDataFromSave', null, [S('name', 'miGuardado'), S('field', 'campo'), V('defaultValue', 0)], { group: g('save') }),
    stmt('setDataFromSave', [S('name', 'miGuardado'), S('field', 'campo'), V('value', 0)], { group: g('save') }),
  ],
  messages: {
    es: {
      'cat.files': 'Archivos y guardado',
      'grp.files.files': 'Archivos',
      'grp.files.save': 'Datos guardados',
      psb_checkFileExists: '¿existe el archivo %1? (ruta absoluta: %2)',
      psb_getTextFromFile: 'texto del archivo %1, ignorar carpetas del mod: %2',
      psb_saveFile: 'guardar en el archivo %1 el texto %2 (ruta absoluta: %3)',
      psb_deleteFile: 'borrar el archivo %1, ignorar carpetas del mod: %2, ruta absoluta: %3',
      psb_directoryFileList: 'lista de archivos de la carpeta %1',
      psb_initSaveData: 'preparar datos guardados %1 en la carpeta %2',
      psb_flushSaveData: 'guardar en disco los datos %1',
      psb_eraseSaveData: 'borrar los datos guardados %1',
      psb_getDataFromSave: 'de los datos %1 leer %2 (si no existe, %3)',
      psb_setDataFromSave: 'en los datos %1 poner %2 = %3',
      'psb_setDataFromSave.tip': 'Los cambios se escriben en disco al usar «guardar en disco los datos».',
    },
    en: {
      'cat.files': 'Files and saves',
      'grp.files.files': 'Files',
      'grp.files.save': 'Saved data',
      psb_checkFileExists: 'does file %1 exist? (absolute path: %2)',
      psb_getTextFromFile: 'text of file %1, ignore mod folders: %2',
      psb_saveFile: 'save to file %1 the text %2 (absolute path: %3)',
      psb_deleteFile: 'delete file %1, ignore mod folders: %2, absolute path: %3',
      psb_directoryFileList: 'list of files in folder %1',
      psb_initSaveData: 'prepare saved data %1 in folder %2',
      psb_flushSaveData: 'write saved data %1 to disk',
      psb_eraseSaveData: 'erase saved data %1',
      psb_getDataFromSave: 'from data %1 read %2 (if missing, %3)',
      psb_setDataFromSave: 'in data %1 set %2 = %3',
      'psb_setDataFromSave.tip': 'Changes are written to disk when you use "write saved data to disk".',
    },
  },
};
