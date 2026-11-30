import React, { createContext, useContext, useState, useCallback } from 'react';
import { applicationService } from '../services/applicationService';
import { documentService } from '../services/documentService';
import { initialApplication, validateApplication } from '../utils/validation';

const ApplicationContext = createContext(null);

export function ApplicationProvider({ children }) {
  const [currentApp, setCurrentApp] = useState(null);
  const [formData, setFormData] = useState({
    ...initialApplication,
    documents: { ...initialApplication.documents }
  });
  const [documentsMeta, setDocumentsMeta] = useState([]);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  // Synchronize local form data with remote application
  const loadApplication = useCallback(async (id) => {
    try {
      const app = await applicationService.getApplication(id);
      setCurrentApp(app);
      setFormData({
        name: app.fullName || '',
        email: app.email || '',
        phone: app.phone || '',
        address: app.address || '',
        service: (app.serviceType || 'standard').toLowerCase(),
        documents: { ...initialApplication.documents }
      });
      if (app.documents) {
        setDocumentsMeta(app.documents);
      }
      return app;
    } catch (err) {
      console.error('Failed to load application:', err);
      throw err;
    }
  }, []);

  // Save current draft to backend
  const saveDraft = useCallback(async () => {
    setSaving(true);
    try {
      const payload = {
        fullName: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        serviceType: (formData.service || 'STANDARD').toUpperCase()
      };

      let result;
      if (currentApp?._id) {
        result = await applicationService.updateApplication(currentApp._id, payload);
      } else {
        result = await applicationService.createApplication(payload);
      }
      setCurrentApp(result);
      setLastSaved(new Date());
      return result;
    } catch (err) {
      console.error('Failed to save draft:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  }, [formData, currentApp]);

  return (
    <ApplicationContext.Provider
      value={{
        currentApp,
        setCurrentApp,
        formData,
        setFormData,
        documentsMeta,
        setDocumentsMeta,
        saving,
        lastSaved,
        loadApplication,
        saveDraft
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (!context) {
    throw new Error('useApplication must be used within an ApplicationProvider');
  }
  return context;
}
