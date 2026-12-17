// Shaders de fragmentos (.frag en mods/shaders). Primero se inicializa el shader y luego se aplica a un objeto.

import { B, L, N, S, stmt, val } from './dsl';
import type { PsychModule } from './types';

const g = (n: string) => `grp.shaders.${n}`;
const obj = () => S('obj', 'sprite');
const prop = () => S('prop', 'valor');

export const shadersModule: PsychModule = {
  id: 'shaders',
  colour: '#9B59B6',
  blocks: [
    stmt('initLuaShader', [S('name', 'miShader')], { group: g('setup') }),
    stmt('setSpriteShader', [obj(), S('shader', 'miShader')], { group: g('setup') }),
    stmt('removeSpriteShader', [obj()], { group: g('setup') }),
    stmt('setShaderFloat', [obj(), prop(), N('value')], { group: g('set') }),
    stmt('setShaderInt', [obj(), prop(), N('value')], { group: g('set') }),
    stmt('setShaderBool', [obj(), prop(), B('value')], { group: g('set') }),
    stmt('setShaderFloatArray', [obj(), prop(), L('values')], { group: g('set') }),
    stmt('setShaderIntArray', [obj(), prop(), L('values')], { group: g('set') }),
    stmt('setShaderBoolArray', [obj(), prop(), L('values')], { group: g('set') }),
    stmt('setShaderSampler2D', [obj(), prop(), S('bitmapdataPath')], { group: g('set') }),
    val('getShaderFloat', 'Number', [obj(), prop()], { group: g('get') }),
    val('getShaderInt', 'Number', [obj(), prop()], { group: g('get') }),
    val('getShaderBool', 'Boolean', [obj(), prop()], { group: g('get') }),
    val('getShaderFloatArray', 'List', [obj(), prop()], { group: g('get') }),
    val('getShaderIntArray', 'List', [obj(), prop()], { group: g('get') }),
    val('getShaderBoolArray', 'List', [obj(), prop()], { group: g('get') }),
  ],
  messages: {
    es: {
      'cat.shaders': 'Shaders',
      'grp.shaders.setup': 'Preparar',
      'grp.shaders.set': 'Cambiar valores (uniforms)',
      'grp.shaders.get': 'Leer valores (uniforms)',
      psb_initLuaShader: 'cargar el shader %1',
      psb_setSpriteShader: 'aplicar a %1 el shader %2',
      psb_removeSpriteShader: 'quitar el shader de %1',
      psb_setShaderFloat: 'en el shader de %1 poner el decimal %2 en %3',
      psb_setShaderInt: 'en el shader de %1 poner el entero %2 en %3',
      psb_setShaderBool: 'en el shader de %1 poner el booleano %2 en %3',
      psb_setShaderFloatArray: 'en el shader de %1 poner la lista de decimales %2 en %3',
      psb_setShaderIntArray: 'en el shader de %1 poner la lista de enteros %2 en %3',
      psb_setShaderBoolArray: 'en el shader de %1 poner la lista de booleanos %2 en %3',
      psb_setShaderSampler2D: 'en el shader de %1 poner la textura %2 con la imagen %3',
      psb_getShaderFloat: 'decimal %2 del shader de %1',
      psb_getShaderInt: 'entero %2 del shader de %1',
      psb_getShaderBool: 'booleano %2 del shader de %1',
      psb_getShaderFloatArray: 'lista de decimales %2 del shader de %1',
      psb_getShaderIntArray: 'lista de enteros %2 del shader de %1',
      psb_getShaderBoolArray: 'lista de booleanos %2 del shader de %1',
    },
    en: {
      'cat.shaders': 'Shaders',
      'grp.shaders.setup': 'Set up',
      'grp.shaders.set': 'Change values (uniforms)',
      'grp.shaders.get': 'Read values (uniforms)',
      psb_initLuaShader: 'load shader %1',
      psb_setSpriteShader: 'apply to %1 the shader %2',
      psb_removeSpriteShader: 'remove shader from %1',
      psb_setShaderFloat: 'in the shader of %1 set float %2 to %3',
      psb_setShaderInt: 'in the shader of %1 set int %2 to %3',
      psb_setShaderBool: 'in the shader of %1 set bool %2 to %3',
      psb_setShaderFloatArray: 'in the shader of %1 set float list %2 to %3',
      psb_setShaderIntArray: 'in the shader of %1 set int list %2 to %3',
      psb_setShaderBoolArray: 'in the shader of %1 set bool list %2 to %3',
      psb_setShaderSampler2D: 'in the shader of %1 set texture %2 to image %3',
      psb_getShaderFloat: 'float %2 of the shader of %1',
      psb_getShaderInt: 'int %2 of the shader of %1',
      psb_getShaderBool: 'bool %2 of the shader of %1',
      psb_getShaderFloatArray: 'float list %2 of the shader of %1',
      psb_getShaderIntArray: 'int list %2 of the shader of %1',
      psb_getShaderBoolArray: 'bool list %2 of the shader of %1',
    },
  },
};
