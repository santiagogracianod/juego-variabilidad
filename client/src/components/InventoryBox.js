import React from 'react';

function InventoryBox({ inventory, label }) {
  return (
    <div className="inventory-box">
      <div className="inventory-label">{label}</div>
      <div className="inventory-tokens">
        {Array.from({ length: Math.min(inventory, 20) }).map((_, i) => (
          <div key={i} className="token"></div>
        ))}
      </div>
      <div className="inventory-count">{inventory}</div>
    </div>
  );
}

export default InventoryBox;
