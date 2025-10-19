// frontend/src/nodes/textNode.js
import BaseNode from '../components/baseNode';
import { defineNode } from '../components/nodeSchema';

const outputConfig = defineNode({
  type: 'output',
  label: 'Output Node',
  inputs: [{ id: 'input' }],
  outputs: [{ id: 'output' }],
  controls: [
    { type: 'text', name: 'outputName', label: 'Output Name', defaultValue: 'output_1' },
    { type: 'select', name: 'outputType', label: 'Output Type', defaultValue: 'Text', options: [{ label: 'Text', value: 'Text' }, { label: 'File', value: 'File' }] },
  ],
});

export const OutputNode = (props) => <BaseNode {...props} config={outputConfig} />;

