// frontend/src/nodes/textNode.js
import BaseNode from '../components/baseNode';
import { defineNode } from '../components/nodeSchema';

const switchConfig = defineNode({
  type: 'switch',
  label: 'Switch Type Node',
  inputs: [{ id: 'input' }],
  outputs: [{ id: 'output' }],
  controls: [
    { type: 'switch', name: 'switchTag', label: 'Switch Me', defaultValue: false },
  ],
});

export const SwitchNode = (props) => <BaseNode {...props} config={switchConfig} />;