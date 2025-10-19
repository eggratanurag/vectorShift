// frontend/src/nodes/textNode.js
import BaseNode from '../components/baseNode';
import { defineNode } from '../components/nodeSchema';

const inputConfig = defineNode({
  type: 'input',
  label: 'Input Node',
  outputs: [{ id: 'output' }],
  controls: [
    { type: 'text', name: 'inputName', label: 'Input Name', defaultValue: '' },
    { type: 'select', name: 'inputType', label: 'Input Type', defaultValue: 'Text', options: [{ label: 'Text', value: 'Text' }, { label: 'File', value: 'File' }, { label: 'Image', value: 'Image' }] },
  ],
});

export const InputNode = (props) => <BaseNode {...props} config={inputConfig} />;

