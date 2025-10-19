// nodeSchema.js (simplified)
// Minimal, config-driven schema for defining nodes

/**
 * @typedef {'left'|'right'|'top'|'bottom'} HandlePosition
 */

/**
 * @typedef {'source'|'target'} HandleType
 */

/**
 * @typedef {'text'|'textarea'|'select'|'number'|'switch'} ControlType
 */

/**
 * @typedef {Object} HandleConfig
 * @property {string} id - Unique id for the handle within the node
 * @property {HandleType} [type] - Defaults to 'target' for inputs and 'source' for outputs
 * @property {HandlePosition} [position] - Defaults to 'left' for inputs and 'right' for outputs
 */

/**
 * @typedef {Object} SelectOption
 * @property {string} label
 * @property {string|number} value
 */

/**
 * @typedef {Object} ControlConfig
 * @property {ControlType} type
 * @property {string} name - Key used in node data
 * @property {string} [label]
 * @property {string} [placeholder]
 * @property {*} [defaultValue]
 * @property {Array<SelectOption>} [options] - For 'select' controls
 */

/**
 * @typedef {Object} NodeConfig
 * @property {string} type - Unique node type
 * @property {string} label - Display name in the header
 * @property {Array<HandleConfig>} [inputs]
 * @property {Array<HandleConfig>} [outputs]
 * @property {Array<ControlConfig>} [controls]
 */

export const HandlePositions = Object.freeze({
  left: 'left',
  right: 'right',
  top: 'top',
  bottom: 'bottom',
});

export const HandleTypes = Object.freeze({
  source: 'source',
  target: 'target',
});

export const ControlTypes = Object.freeze({
  text: 'text',
  textarea: 'textarea',
  select: 'select',
  number: 'number',
  switch: 'switch',
});

const ALLOWED_POSITIONS = new Set(Object.values(HandlePositions));
const ALLOWED_HANDLE_TYPES = new Set(Object.values(HandleTypes));
const ALLOWED_CONTROL_TYPES = new Set(Object.values(ControlTypes));

function normalizeHandle(handle, defaults) {
  if (!handle || typeof handle !== 'object') {
    throw new Error('Invalid handle config: expected object');
  }
  const id = String(handle.id ?? '');
  if (!id) throw new Error('Handle config requires an id');
  const type = handle.type ?? defaults.type;
  const position = handle.position ?? defaults.position;
  if (!ALLOWED_HANDLE_TYPES.has(type)) {
    throw new Error(`Handle type must be one of ${Array.from(ALLOWED_HANDLE_TYPES).join(', ')}`);
  }
  if (!ALLOWED_POSITIONS.has(position)) {
    throw new Error(`Handle position must be one of ${Array.from(ALLOWED_POSITIONS).join(', ')}`);
  }
  return { id, type, position };
}

function normalizeControl(control) {
  if (!control || typeof control !== 'object') {
    throw new Error('Invalid control config: expected object');
  }
  const type = control.type;
  const name = control.name;
  if (!ALLOWED_CONTROL_TYPES.has(type)) {
    throw new Error(`Control type must be one of ${Array.from(ALLOWED_CONTROL_TYPES).join(', ')}`);
  }
  if (!name) {
    throw new Error('Control config requires a name');
  }
  const normalized = {
    type,
    name,
    label: control.label ?? undefined,
    placeholder: control.placeholder ?? undefined,
    defaultValue: control.defaultValue,
  };
  if (type === ControlTypes.select) {
    const options = Array.isArray(control.options) ? control.options : [];
    normalized.options = options.map((opt) => ({
      label: String(opt.label ?? opt.value ?? ''),
      value: opt.value,
    }));
  }
  return normalized;
}

/**
 * Normalize a node config. Throws on invalid configs.
 * @param {NodeConfig} config
 * @returns {NodeConfig}
 */
export function defineNode(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('defineNode requires a config object');
  }
  const type = String(config.type ?? '').trim();
  const label = String(config.label ?? '').trim();
  if (!type) throw new Error('Node config requires a unique "type"');
  if (!label) throw new Error('Node config requires a display "label"');

  const inputs = Array.isArray(config.inputs) ? config.inputs : [];
  const outputs = Array.isArray(config.outputs) ? config.outputs : [];
  const controls = Array.isArray(config.controls) ? config.controls : [];

  return {
    type,
    label,
    inputs: inputs.map((h) => normalizeHandle(h, { type: HandleTypes.target, position: HandlePositions.left })),
    outputs: outputs.map((h) => normalizeHandle(h, { type: HandleTypes.source, position: HandlePositions.right })),
    controls: controls.map(normalizeControl),
  };
}

/**
 * Build initial data object from control defaults, merged with provided data.
 * Provided data takes precedence over defaults.
 * @param {NodeConfig} nodeConfig
 * @param {Object} [initial]
 * @returns {Object}
 */
export function buildInitialData(nodeConfig, initial = {}) {
  const defaults = (nodeConfig.controls || []).reduce((acc, ctrl) => {
    if (ctrl.name && ctrl.defaultValue !== undefined) {
      acc[ctrl.name] = ctrl.defaultValue;
    }
    return acc;
  }, {});
  return { ...defaults, ...initial };
}


