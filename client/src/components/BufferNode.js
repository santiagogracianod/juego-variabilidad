import React from 'react';

function BufferNode({ buffer, label }) {
  const isLow = buffer.level < buffer.target;

  return (
    <div className={`buffer-node ${isLow ? 'low' : ''}`}>
      <div className="buffer-label">{label}</div>
      <div className="buffer-level">
        {buffer.level}/{buffer.capacity}
      </div>
      <div className="buffer-tokens">
        {Array.from({ length: buffer.capacity }).map((_, i) => (
          <div key={i} className={`buffer-token ${i >= buffer.level ? 'empty' : ''}`}></div>
        ))}
      </div>
    </div>
  );
}

export default BufferNode;
