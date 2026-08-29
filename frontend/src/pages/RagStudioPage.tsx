import React from 'react';
import { RagChatStudio } from '../components/chat/RagChatStudio';

export const RagStudioPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <RagChatStudio />
    </div>
  );
};
