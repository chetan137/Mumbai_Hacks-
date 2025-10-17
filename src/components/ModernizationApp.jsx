import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ModernizationDashboard from './modernization/ModernizationDashboard';

const ModernizationApp = () => {
  const [modernizationResults, setModernizationResults] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);

  // Handle file upload
  const handleFileUpload = (file) => {
    setCurrentFile(file);
    setIsProcessing(true);
    setModernizationResults(null);
  };

  // Handle processing results
  const handleProcessResults = (results) => {
    setModernizationResults(results);
    setIsProcessing(false);
    setProcessingStatus(null);
  };

  // Demo function to load sample data
  const loadSampleData = () => {
    const sampleResults = {
      schema: {
        tables: [
          {
            name: "customers",
            columns: [
              { name: "id", type: "INT", isPrimary: true, isNotNull: true },
              { name: "customer_id", type: "VARCHAR(20)", isUnique: true, isNotNull: true },
              { name: "customer_name", type: "VARCHAR(100)", isNotNull: true },
              { name: "customer_address", type: "TEXT" },
              { name: "created_at", type: "TIMESTAMP", hasDefault: true },
              { name: "updated_at", type: "TIMESTAMP", hasDefault: true }
            ],
            relationships: []
          },
          {
            name: "customer_reports",
            columns: [
              { name: "id", type: "INT", isPrimary: true, isNotNull: true },
              { name: "customer_id", type: "VARCHAR(20)", isNotNull: true },
              { name: "report_date", type: "DATE", isNotNull: true },
              { name: "report_data", type: "JSON" }
            ],
            relationships: [
              { fromColumn: "customer_id", toTable: "customers", toColumn: "customer_id" }
            ]
          }
        ]
      },
      apiDesign: {
        endpoints: [
          {
            path: "/api/customers",
            method: "GET",
            description: "Get all customers with pagination",
            parameters: ["page", "limit", "search"],
            response: "List of customer objects"
          },
          {
            path: "/api/customers/{id}",
            method: "GET",
            description: "Get customer by ID",
            parameters: ["id"],
            response: "Customer object"
          },
          {
            path: "/api/customers",
            method: "POST",
            description: "Create new customer",
            body: "Customer data object",
            response: "Created customer object"
          },
          {
            path: "/api/customers/{id}",
            method: "PUT",
            description: "Update customer",
            parameters: ["id"],
            body: "Updated customer data",
            response: "Updated customer object"
          },
          {
            path: "/api/customers/{id}",
            method: "DELETE",
            description: "Delete customer",
            parameters: ["id"],
            response: "Success confirmation"
          },
          {
            path: "/api/customers/{id}/reports",
            method: "GET",
            description: "Get customer reports",
            parameters: ["id", "date_from", "date_to"],
            response: "List of report objects"
          }
        ],
        models: [
          {
            name: "Customer",
            fields: [
              { name: "id", type: "integer", required: true },
              { name: "customerId", type: "string", required: true },
              { name: "customerName", type: "string", required: true },
              { name: "customerAddress", type: "string", required: false },
              { name: "createdAt", type: "datetime", required: true },
              { name: "updatedAt", type: "datetime", required: true }
            ]
          },
          {
            name: "CustomerReport",
            fields: [
              { name: "id", type: "integer", required: true },
              { name: "customerId", type: "string", required: true },
              { name: "reportDate", type: "date", required: true },
              { name: "reportData", type: "object", required: true }
            ]
          }
        ],
        security: {
          authentication: "JWT",
          authorization: "RBAC",
          rateLimiting: "100 requests per minute",
          inputValidation: "Joi schema validation",
          sqlInjectionPrevention: "Parameterized queries"
        },
        architecture: {
          pattern: "Microservices",
          framework: "Spring Boot",
          database: "MySQL",
          caching: "Redis",
          messaging: "Apache Kafka"
        }
      },
      dashboardData: {
        complexity: "medium",
        confidence: 0.85,
        linesOfCode: 1250,
        dependencies: 5,
        validationScore: 88
      },
      documentation: {
        summary: "This legacy COBOL program processes customer records in batch mode, reading from flat files and generating reports. The modernization approach converts it to a REST API-based microservice architecture with proper database normalization.",
        technicalDetails: "The original system used fixed-length record formats with COBOL data structures. The modernized version uses relational database tables with proper normalization, RESTful APIs for data access, and microservices for scalability.",
        migrationPlan: "Phase 1: Database setup and data migration (2-3 weeks). Phase 2: API development and testing (4-6 weeks). Phase 3: Integration and deployment (2-3 weeks).",
        risks: [
          "Data loss during migration",
          "Performance impact during transition",
          "Learning curve for development team",
          "Integration challenges with existing systems"
        ]
      },
      confidence: 0.85
    };

    setModernizationResults(sampleResults);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">🚀</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                  AI Modernization Assistant
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Transform legacy COBOL systems into modern microservices
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={loadSampleData}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-md"
              >
                Load Sample Data
              </button>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {currentFile && (
                  Array.isArray(currentFile)
                    ? `Current: ${currentFile.length} files (${currentFile.map(f => f.name).join(', ')})`
                    : `Current: ${currentFile.name}`
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto" style={{ height: 'calc(100vh - 80px)' }}>
        <ModernizationDashboard
          modernizationResults={modernizationResults}
          onFileUpload={handleFileUpload}
          onProcessFile={handleProcessResults}
          isProcessing={isProcessing}
          processingStatus={processingStatus}
        />
      </div>
    </div>
  );
};

export default ModernizationApp;
