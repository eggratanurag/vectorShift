// input.config.js
import { defineNode } from '../components/nodeSchema';
import BaseNode from '../components/baseNode';

export const inputConfig = defineNode({
  type: 'select',
  label: 'Select Type Node',
  outputs: [{ id: 'value' }],
  controls: [
    { type: 'select', name: 'selectTag1', label: 'Select an Item ', defaultValue: 'item1', options: [{ label: 'Item 1', value: 'item1' }, { label: 'Item 2', value: 'item2' }] },
    { type: 'select', name: 'selectTag2', label: 'Select another Item', defaultValue: 'item1', options: [{ label: 'Item 1', value: 'item1' }, { label: 'Item 2', value: 'item2' }] },
  ],
});


export const SelectNode = (props) => <BaseNode {...props} config={inputConfig} />
