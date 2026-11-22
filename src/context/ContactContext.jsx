import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import contactService from '../services/contactService';

const ContactContext = createContext();

export const ContactProvider = ({ children }) => {
  const [contacts, setContacts] = useState([]);
  const [activities, setActivities] = useState(() => {
    const saved = localStorage.getItem('contactai_activities');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(false);

  const addActivity = useCallback((type, description) => {
    const newActivity = {
      id: Date.now().toString(),
      type,
      description,
      time: 'Just now'
    };
    setActivities(prev => {
      const updated = [newActivity, ...prev].slice(0, 20);
      localStorage.setItem('contactai_activities', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const refreshContacts = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await contactService.getContacts(params);
      // If backend returns paginated result, extract results array
      const list = Array.isArray(data) ? data : data.results || [];
      setContacts(list);
      return data;
    } catch (err) {
      console.error("Failed to load contacts list", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addContact = async (contactData) => {
    try {
      const created = await contactService.createContact(contactData);
      setContacts(prev => [created, ...prev]);
      addActivity('add', `Added contact ${created.name} from ${created.company || 'Unknown'}`);
      return created;
    } catch (err) {
      console.error("Failed to create contact", err);
      throw err;
    }
  };

  const updateContact = async (id, updatedData) => {
    try {
      const updated = await contactService.updateContact(id, updatedData);
      setContacts(prev => prev.map(c => c.id === id ? updated : c));
      addActivity('update', `Updated contact details for ${updated.name}`);
      return updated;
    } catch (err) {
      console.error("Failed to update contact", err);
      throw err;
    }
  };

  const deleteContact = async (id) => {
    try {
      const contactToDelete = contacts.find(c => c.id === id);
      await contactService.deleteContact(id);
      setContacts(prev => prev.filter(c => c.id !== id));
      if (contactToDelete) {
        addActivity('delete', `Deleted contact ${contactToDelete.name}`);
      }
    } catch (err) {
      console.error("Failed to delete contact", err);
      throw err;
    }
  };

  const toggleFavorite = async (id, currentStatus) => {
    try {
      const updated = await contactService.toggleFavorite(id, currentStatus);
      setContacts(prev => prev.map(c => c.id === id ? updated : c));
      addActivity('update', `${updated.is_favorite ? 'Starred' : 'Unstarred'} contact ${updated.name}`);
      return updated;
    } catch (err) {
      console.error("Failed to toggle favorite status", err);
      throw err;
    }
  };

  const deleteSelectedContacts = async (ids) => {
    try {
      // Loop over and delete them
      await Promise.all(ids.map(id => contactService.deleteContact(id)));
      setContacts(prev => prev.filter(c => !ids.includes(c.id)));
      addActivity('delete', `Bulk deleted ${ids.length} contacts`);
    } catch (err) {
      console.error("Failed to bulk delete contacts", err);
      throw err;
    }
  };

  const getInsights = async () => {
    try {
      return await contactService.getInsights();
    } catch (err) {
      console.error("Failed to fetch AI insights", err);
      throw err;
    }
  };

  return (
    <ContactContext.Provider value={{
      contacts,
      activities,
      loading,
      refreshContacts,
      addContact,
      updateContact,
      deleteContact,
      toggleFavorite,
      deleteSelectedContacts,
      getInsights
    }}>
      {children}
    </ContactContext.Provider>
  );
};

export const useContacts = () => {
  const context = useContext(ContactContext);
  if (!context) throw new Error('useContacts must be used within a ContactProvider');
  return context;
};
