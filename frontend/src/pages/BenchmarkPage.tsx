import React from 'react';
import { BenchmarkSuite } from '../components/benchmark/BenchmarkSuite';

export const BenchmarkPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <BenchmarkSuite />
    </div>
  );
};
