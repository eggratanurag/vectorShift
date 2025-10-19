// frontend/src/nodes/textNode.js
import BaseNode from '../components/baseNode';
import { defineNode } from '../components/nodeSchema';

const textConfig = defineNode({
  type: 'textarea',
  label: 'Text Area Type Node',
  inputs: [{ id: 'input' }],
  outputs: [{ id: 'output' }],
  controls: [
    { type: 'textarea', name: 'textAreaTag', label: 'Text Area', defaultValue: '{{input}}' },
  ],
});

export const TextAreaNode = (props) => <BaseNode {...props} config={textConfig} />;