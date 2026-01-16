import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ContractList } from './components/ContractList';
import { ContractUpload } from './components/ContractUpload';
import { ContractDetail } from './components/ContractDetail';
import { RuleSetList } from './components/RuleSetList';
import { RuleSetDetail } from './components/RuleSetDetail';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/contracts" replace />} />
          <Route path="/contracts" element={<ContractList />} />
          <Route path="/contracts/new" element={<ContractUpload />} />
          <Route path="/contracts/:id" element={<ContractDetail />} />
          
          {/* Rules Routes */}
          <Route path="/rules" element={<RuleSetList />} />
          <Route path="/rules/:versionId" element={<RuleSetDetail />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/contracts" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;