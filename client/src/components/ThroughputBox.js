import React from 'react';

function ThroughputBox({ value }) {
  return (
    <div className="throughput-box">
      <div className="throughput-label">💰 Throughput</div>
      <div className="throughput-value">{value}</div>
    </div>
  );
}

export default ThroughputBox;
