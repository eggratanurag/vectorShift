// toolbar.js

import { DraggableNode } from './draggableNode';

export const PipelineToolbar = () => {

    return (
        <div style={{ padding: '10px' }}>
            <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                
                <DraggableNode type='outputNode' label='Output' />
                <DraggableNode type='inputNode' label='Input' />
                <DraggableNode type='text' label='Text (Auto Expand)' />

                
                <DraggableNode type='select' label='Select' />
                <DraggableNode type='textArea' label='Text Area' />
                <DraggableNode type='switch' label='Switch' />
            </div>
        </div>
    );
};
