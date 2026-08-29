import React from 'react';
import { DocumentManager } from '../components/docs/DocumentManager';

export const KnowledgeBasePage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <DocumentManager />
    </div>
  );
};
