import { useState } from 'react';
import { Handle, Position } from 'reactflow';
import TextareaWithChips from './TextareaWithChips';
import { useStore } from '../../store';
import { RxCross2 } from "react-icons/rx";


const BaseNode = ({ id, data, config, onValuesChange }) => {
    const { nodes, edges, onConnect, deleteNode } = useStore();
    // text input ref no longer needed (managed inside TextareaWithChips)
    const [activeDeleteNode, setActiveDeleteNode] = useState(false);

	const [values, setValues] = useState(() => {
		const defaults = config.controls.reduce((acc, c) => {
			if (c.name && c.defaultValue !== undefined) {
				acc[c.name] = c.defaultValue
			}
			return acc
		}, {})
		return { ...defaults, ...data }
	})


	const handleChange = (name, value) => {
		setValues(prev => {
			const next = { ...prev, [name]: value };
			if (typeof onValuesChange === 'function') {
				onValuesChange(next);
			}
			return next;
		})
	}

	const convertPositionToEnum = (position) => {
		switch (position) {
			case "left":
				return Position.Left;
			case "right":
				return Position.Right;
			case "top":
				return Position.Top;
			case "bottom":
				return Position.Bottom;
			default:
				return Position.Left;
		}
	}

    const handleOnSelectTextNode = (controlName, selected) => {
        const tokenValue = typeof selected === 'object' ? selected.value : String(selected);
        // Edge connect only (insertion handled by TextareaWithChips via onChange)
        try {
            const targetHandle = (config.inputs && config.inputs[0] && config.inputs[0].id) ? String(config.inputs[0].id) : 'input';
            const sourceHandle = 'output';
            const alreadyConnected = (edges || []).some(e => (
                e.source === tokenValue && e.target === id &&
                (e.sourceHandle ?? 'output') === sourceHandle &&
                (e.targetHandle ?? targetHandle) === targetHandle
            ));
            if (!alreadyConnected && typeof onConnect === 'function') {
                onConnect({ source: tokenValue, sourceHandle, target: id, targetHandle });
            }
        } catch {}
    }

    // token helpers moved into TextareaWithChips

	const handleDeleteNode = () => {
		setActiveDeleteNode(true);
		if(activeDeleteNode) {
			setActiveDeleteNode(false);
			deleteNode(id);
		}
	}

	const inputNodesList = nodes.filter(node => node.data.nodeType === "inputNode")?.map(item => ({label: item.data.nodeName, value: item.data.id}));

    // chips preview moved into TextareaWithChips

	return (
		<div className="w-64 bg-white rounded-xl border border-slate-200 hover:ring-2 hover:ring-indigo-200 transition-all duration-100 shadow-sm p-3">
			<div className="mb-2 flex items-center justify-between bg-indigo-100 border border-indigo-200 rounded-[4px]	p-2">
				<span className="text-sm font-semibold text-slate-800">{config.label}</span>
				<button className="text-sm font-medium text-slate-800 text-center bg-indigo-100 rounded-[4px] justify-center">
					<RxCross2 className={`w-5 h-5 ${activeDeleteNode ? 'text-red-400' : 'text-slate-800'}`} onClick={() => handleDeleteNode()} />
				</button>
			</div>
			<div className="mb-2 flex items-center px-2 pb-1 text-sm font-medium text-slate-800 text-center bg-indigo-100 rounded-[4px] justify-center">{data.nodeName}</div>

			<div className="mt-2 space-y-3">
				{config.controls.map((item) => {
					const v = values[item.name] ?? '';
					if (item.type === "text") {
						return (
							<div key={item.name} className="flex flex-col gap-1">
								<label className="text-[11px] font-medium text-slate-600">{item.label || item.name}</label>
								<input
									type="text"
									value={v}
									placeholder={item.placeholder}
									onChange={e => handleChange(item.name, e.target.value)}
									className="mt-0.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
								/>
							</div>
						)
					} else if (item.type === "textarea") {
						return (
							<div key={item.name} className="flex flex-col gap-1">
								<label className="text-[11px] font-medium text-slate-600">{item.label || item.name}</label>
								<TextareaWithChips
									value={v}
									onChange={(next) => handleChange(item.name, next)}
									items={inputNodesList}
									onSelect={(selected) => handleOnSelectTextNode(item.name, selected)}
									minHeight={48}
									maxHeight={250}
								/>
							</div>
						)
					} else if (item.type === "select") {
						return (
							<div key={item.name} className="flex flex-col gap-1">
								<label className="text-[11px] font-medium text-slate-600">{item.label || item.name}</label>
								<select
									value={v}
									onChange={e => handleChange(item.name, e.target.value)}
									className="mt-0.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
								>
									{(item.options || []).map((option) => (
										<option key={option.value} value={option.value}>{option.label}</option>
									))}
								</select>
							</div>
						)
					} else if (item.type === "number") {
						return (
							<div key={item.name} className="flex flex-col gap-1">
								<label className="text-[11px] font-medium text-slate-600">{item.label || item.name}</label>
								<input
									type="number"
									value={v}
									placeholder={item.placeholder}
									onChange={e => handleChange(item.name, e.target.value)}
									className="mt-0.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
								/>
							</div>
						)
					} else if (item.type === "switch") {
						return (
							<div key={item.name} className="flex items-center gap-2">
								<input
									type="checkbox"
									checked={!!v}
									onChange={e => handleChange(item.name, e.target.checked)}
									className="h-4 w-4 accent-indigo-600"
								/>
								<label className="text-[11px] font-medium text-slate-600 select-none">{item.label || item.name}</label>
							</div>
						)
					}

					return null;
				})}
			</div>

			{(config.inputs || []).map((item) => (
				<Handle
					key={item.id}
					type="target"
					position={convertPositionToEnum(item.position || "left")}
					id={`${item.id}`}
					style={{ width: 10, height: 10, background: '#6366f1', border: '2px solid white', boxShadow: '0 0 0 2px rgba(99,102,241,0.25)', ...(item.style || {}) }}
				/>
			))}
			{(config.outputs || []).map((item) => (
				<Handle
					key={item.id}
					type="source"
					position={convertPositionToEnum(item.position || "right")}
					id={item.id}
					style={{ width: 10, height: 10, background: '#10b981', border: '2px solid white', boxShadow: '0 0 0 2px rgba(16,185,129,0.25)', ...(item.style || {}) }}
				/>
			))}
		</div>
	)


}

export default BaseNode;