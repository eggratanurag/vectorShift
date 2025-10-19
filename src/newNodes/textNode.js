import BaseNode from '../components/baseNode';
import { defineNode } from '../components/nodeSchema';
import { useMemo } from 'react';
import { useStore } from '../store';



const textConfig = defineNode({
  type: 'textarea',
  label: 'Text Type Node',
  inputs: [{ id: 'input' }],
  outputs: [{ id: 'output' }],
  controls: [
    { type: 'textarea', name: 'textNodeTag', label: 'Text', defaultValue: '' },
  ],
});

const VAR_REGEX = /\{\{\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*\}\}/g;

export const TextNode = (props) => {
  const { getNodeID, nodes } = useStore();
  const { data } = props;
  const text = data?.textNodeTag ?? textConfig.controls[0].defaultValue;
  
  // console.log(props, "-----hello props");

  const variableHandles = (object) => {
    const {textNodeTag, id, nodeType} = object;
   
    
    const found = new Set();
    const handles = [];
    let match;
    if (typeof textNodeTag === 'string') {
      while ((match = VAR_REGEX.exec(text)) !== null) {
        const varName = match[1];
        if (!found.has(varName)) {
          found.add(varName);
          handles.push({ id: varName, position: 'left', style: { top: `${((handles.length + 1) / (1 + 1 + 1)) * 100}%` } });
        }
      }
    }
    return handles;
  };

  const mergedConfig = useMemo(() => {
    return { ...textConfig, inputs: [{ id: 'input' }] };
  }, []);

  return <BaseNode {...props} config={mergedConfig} onValuesChange={variableHandles} />;
};