import React from 'react';
import { VectorTable } from '../components/explorer/VectorTable';

export const VectorsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <VectorTable />
    </div>
  );
};
