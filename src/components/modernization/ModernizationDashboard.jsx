import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DatabaseSchemaVisualization from './DatabaseSchemaVisualization';
import RestAPIVisualization from './RestAPIVisualization';
import JSONDataViewer from './JSONDataViewer';
import MicroservicesArchitecture from './MicroservicesArchitecture';

const ModernizationDashboard = ({
  modernizationResults,
  onFileUpload,
  onProcessFile,
  isProcessing = false,
  processingStatus = null
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [pollingInterval, setPollingInterval] = useState(null);

  // Extract data from results
  const schemaData = modernizationResults?.schema;
  const apiData = modernizationResults?.apiDesign;
  const dashboardData = modernizationResults?.dashboardData;
  const documentation = modernizationResults?.documentation;
  const confidence = modernizationResults?.confidence || 0;

  // Polling for job status
  useEffect(() => {
    if (jobId && !modernizationResults) {
      const interval = setInterval(async () => {
        try {
          const response = await fetch(`http://localhost:3001/status/${jobId}`);
          const status = await response.json();

          if (status.status === 'completed') {
            // Fetch final results
            const resultResponse = await fetch(`http://localhost:3001/result/${jobId}`);
            const result = await resultResponse.json();
            onProcessFile(result.result);
            clearInterval(interval);
            setPollingInterval(null);
          } else if (status.status === 'failed') {
            console.error('Processing failed:', status.error);
            clearInterval(interval);
            setPollingInterval(null);
          }
        } catch (error) {
          console.error('Error polling status:', error);
        }
      }, 2000);

      setPollingInterval(interval);
      return () => clearInterval(interval);
    }
  }, [jobId, modernizationResults, onProcessFile]);

  // Handle file upload (single or multiple files)
  const handleFileUpload = async (files) => {
    const fileArray = Array.isArray(files) ? files : [files];
    setUploadedFile(fileArray.length === 1 ? fileArray[0] : fileArray);

    try {
      const formData = new FormData();

      // If multiple files, use 'files' field, otherwise use 'file' for backward compatibility
      if (fileArray.length > 1) {
        fileArray.forEach(file => {
          formData.append('files', file);
        });
      } else {
        formData.append('file', fileArray[0]);
      }

      const response = await fetch('http://localhost:3001/processFile', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      setJobId(result.jobId);
      onFileUpload(fileArray.length === 1 ? fileArray[0] : fileArray);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'schema', label: 'Database Schema', icon: '🗄️' },
    { id: 'api', label: 'REST APIs', icon: '🔌' },
    { id: 'architecture', label: 'Microservices', icon: '🏗️' },
    { id: 'json', label: 'JSON Data', icon: '📄' },
    { id: 'documentation', label: 'Documentation', icon: '📖' }
  ];

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-100';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const OverviewCard = ({ title, value, description, icon, trend }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600 p-6"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{icon}</span>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            {title}
          </h3>
        </div>
        {trend && (
          <span className={`text-sm px-2 py-1 rounded-full ${
            trend > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
          }`}>
            {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
        {value}
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
    </motion.div>
  );

  const FileUploadZone = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-blue-400 transition-colors"
      onDrop={(e) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
          handleFileUpload(files); // Pass all files
        }
      }}
      onDragOver={(e) => e.preventDefault()}
    >
      <div className="w-16 h-16 mx-auto mb-4 text-gray-400">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">
        Upload COBOL Files
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4">
        Drop your .cpy and .dat files here or click to browse<br />
        <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
          💡 Select both .cpy (copybook) and .dat (data) files for best results
        </span>
      </p>
      <input
        type="file"
        accept=".cpy,.dat,.csv,.json,.txt,.cobol,.cbl"
        multiple
        onChange={(e) => {
          if (e.target.files.length > 0) {
            handleFileUpload(Array.from(e.target.files)); // Pass all selected files
          }
        }}
        className="hidden"
        id="file-upload"
      />
      <div className="space-y-2">
        <label
          htmlFor="file-upload"
          className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors"
        >
          Choose Files
        </label>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Hold Ctrl/Cmd to select multiple files
        </div>
      </div>
      <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
        Supported formats: .cpy, .dat, .csv, .json, .txt, .cobol, .cbl
      </div>
    </motion.div>
  );

  const ProcessingStatus = () => {
    if (!isProcessing && !processingStatus) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-6"
      >
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <div>
            <h4 className="font-medium text-blue-800 dark:text-blue-200">
              Processing File...
            </h4>
            <p className="text-sm text-blue-600 dark:text-blue-300">
              {processingStatus?.logs?.slice(-1)[0] || 'Analyzing and modernizing your legacy code'}
            </p>
            {processingStatus?.progress && (
              <div className="mt-2 w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${processingStatus.progress}%` }}
                ></div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <OverviewCard
          title="Confidence Score"
          value={`${Math.round(confidence * 100)}%`}
          description="Overall modernization confidence"
          icon="🎯"
          trend={confidence > 0.7 ? 15 : -5}
        />
        <OverviewCard
          title="Database Tables"
          value={schemaData?.tables?.length || 0}
          description="Generated database tables"
          icon="🗄️"
        />
        <OverviewCard
          title="API Endpoints"
          value={apiData?.endpoints?.length || 0}
          description="REST API endpoints created"
          icon="🔌"
        />
        <OverviewCard
          title="Complexity"
          value={dashboardData?.complexity || 'Medium'}
          description="Code complexity assessment"
          icon="⚡"
        />
      </div>

      {/* Modernization Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600 p-6"
        >
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">
            Migration Summary
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Lines of Code:</span>
              <span className="font-medium">{dashboardData?.linesOfCode || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Dependencies:</span>
              <span className="font-medium">{dashboardData?.dependencies || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Validation Score:</span>
              <span className="font-medium">{dashboardData?.validationScore || 0}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Confidence:</span>
              <span className={`px-2 py-1 rounded-full text-sm ${getConfidenceColor(confidence)}`}>
                {Math.round(confidence * 100)}%
              </span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600 p-6"
        >
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">
            Technology Stack
          </h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
              <span>Spring Boot Framework</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span>MySQL Database</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
              <span>Microservices Architecture</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-3 h-3 bg-orange-500 rounded-full"></span>
              <span>REST APIs</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Documentation Preview */}
      {documentation && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600 p-6"
        >
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">
            Migration Overview
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {documentation.summary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Key Benefits</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Modern REST API architecture</li>
                <li>• Scalable microservices design</li>
                <li>• Improved maintainability</li>
                <li>• Better performance and reliability</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Implementation</h4>
              <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <li>• Database schema migration</li>
                <li>• API endpoint development</li>
                <li>• Security implementation</li>
                <li>• Testing and validation</li>
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  return (
    <div className="h-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            AI Modernization Dashboard
          </h1>
          {modernizationResults && (
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(confidence)}`}>
                {Math.round(confidence * 100)}% Confidence
              </span>
              <button
                onClick={() => {
                  const data = JSON.stringify(modernizationResults, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'modernization-results.json';
                  a.click();
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Export Results
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Processing Status */}
      <div className="px-6 pt-4">
        <ProcessingStatus />
      </div>

      {/* Content */}
      {!modernizationResults ? (
        <div className="flex items-center justify-center h-full p-6">
          <div className="max-w-2xl w-full">
            <FileUploadZone />
          </div>
        </div>
      ) : (
        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-600 overflow-y-auto">
            <nav className="p-4 space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full overflow-auto p-6"
                >
                  <OverviewTab />
                </motion.div>
              )}

              {activeTab === 'schema' && (
                <motion.div
                  key="schema"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <DatabaseSchemaVisualization
                    schemaData={schemaData}
                    sqlData={modernizationResults?.sql}
                  />
                </motion.div>
              )}

              {activeTab === 'api' && (
                <motion.div
                  key="api"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <RestAPIVisualization apiData={apiData} />
                </motion.div>
              )}

              {activeTab === 'architecture' && (
                <motion.div
                  key="architecture"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <MicroservicesArchitecture
                    architectureData={apiData?.architecture}
                    apiData={apiData}
                  />
                </motion.div>
              )}

              {activeTab === 'json' && (
                <motion.div
                  key="json"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full"
                >
                  <JSONDataViewer
                    data={modernizationResults}
                    title="Modernization Results"
                  />
                </motion.div>
              )}

              {activeTab === 'documentation' && (
                <motion.div
                  key="documentation"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="h-full overflow-auto p-6"
                >
                  <div className="max-w-4xl mx-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-600 p-8">
                      <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                        Migration Documentation
                      </h2>

                      {documentation ? (
                        <div className="prose dark:prose-invert max-w-none">
                          <h3>Summary</h3>
                          <p>{documentation.summary}</p>

                          <h3>Technical Details</h3>
                          <p>{documentation.technicalDetails}</p>

                          <h3>Migration Plan</h3>
                          <p>{documentation.migrationPlan}</p>

                          {documentation.risks && documentation.risks.length > 0 && (
                            <>
                              <h3>Risks & Considerations</h3>
                              <ul>
                                {documentation.risks.map((risk, index) => (
                                  <li key={index}>{risk}</li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <div className="text-gray-400 mb-2">No documentation available</div>
                          <p className="text-sm text-gray-500">
                            Documentation will be generated after processing a file
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModernizationDashboard;