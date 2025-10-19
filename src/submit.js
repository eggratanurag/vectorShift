// submit.js
import { useState } from 'react';
import { useStore } from './store';

export const SubmitButton = () => {
    const { nodes, edges } = useStore();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (loading) return;
        setLoading(true);
        try {
            // minimize payload to only needed fields
            const payload = {
                nodes: (nodes || []).map(n => ({ id: n.id })),
                edges: (edges || []).map(e => ({ source: e.source, target: e.target })),
            };
            const res = await fetch('http://localhost:8000/pipelines/parse', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.detail || 'Request failed');
            const { num_nodes, num_edges, is_dag } = data || {};
            alert(`Pipeline summary:\n\nNodes: ${num_nodes}\nEdges: ${num_edges}\nIs DAG: ${is_dag ? 'Yes' : 'No'}`);
        } catch (err) {
            alert(`Failed to submit pipeline: ${err?.message || err}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <button type="button" onClick={handleSubmit} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit'}
            </button>
        </div>
    );
}
