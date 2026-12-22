import React from 'react';
import { useSearchParams } from 'react-router-dom';
import OperationsHub from './OperationsHub.jsx';

const LEGACY_TABS = new Set(['cultivation', 'livestock', 'aquaculture', 'circular', 'inventory', 'energy-water', 'config']);

export default function ManagementLayout({ initialTab }) {
  const [search] = useSearchParams();
  const legacy = search.get('tab');
  const tab = initialTab ?? (LEGACY_TABS.has(legacy) ? legacy : 'cultivation');
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <OperationsHub key={tab} forcedTab={tab} />
    </div>
  );
}
