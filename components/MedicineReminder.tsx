import React, { useState, useEffect, useCallback } from 'react';
import type { Reminder } from '../types';
import { ClockIcon, PillIcon, TrashIcon } from './icons';

const MedicineReminder: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('');
  const [notificationPermission, setNotificationPermission] = useState(Notification.permission);

  useEffect(() => {
    const storedReminders = localStorage.getItem('medicineReminders');
    if (storedReminders) {
      setReminders(JSON.parse(storedReminders));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('medicineReminders', JSON.stringify(reminders));
  }, [reminders]);

  const checkReminders = useCallback(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    reminders.forEach(reminder => {
      if (reminder.time === currentTime) {
        if (notificationPermission === 'granted') {
          new Notification('Medication Reminder', {
            body: `Time to take your ${reminder.medName} (${reminder.dosage}).`,
            icon: '/favicon.ico'
          });
        }
      }
    });
  }, [reminders, notificationPermission]);
  
  useEffect(() => {
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkReminders]);

  const requestNotificationPermission = () => {
    Notification.requestPermission().then(permission => {
      setNotificationPermission(permission);
    });
  };

  const addReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (medName && time) {
      const newReminder: Reminder = { id: Date.now().toString(), medName, dosage, time };
      setReminders([...reminders, newReminder]);
      setMedName('');
      setDosage('');
      setTime('');
    }
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(r => r.id !== id));
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-700 text-center">Medicine Reminders</h2>
        <p className="text-slate-500 mt-2 text-center mb-6">Set reminders and get notified.</p>
        
        {notificationPermission !== 'granted' && (
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 mb-6 text-center">
            <p className="font-semibold mb-2">Enable Notifications</p>
            <p className="text-sm mb-3">To get reminders, you need to allow notifications.</p>
            <button
              onClick={requestNotificationPermission}
              className="bg-blue-500 text-white text-sm font-bold py-2 px-4 rounded-full hover:bg-blue-600 transition"
            >
              Allow Notifications
            </button>
          </div>
        )}

        <form onSubmit={addReminder} className="space-y-4">
          <input
            type="text"
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            placeholder="Medicine Name (e.g., Ibuprofen)"
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              placeholder="Dosage (e.g., 200mg)"
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400"
            />
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-6 rounded-full shadow-md hover:opacity-90"
          >
            Add Reminder
          </button>
        </form>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold text-slate-700 mb-4">Your Reminders</h3>
        {reminders.length > 0 ? (
          <div className="space-y-3">
            {reminders.map((reminder: Reminder) => (
              <div key={reminder.id} className="bg-white p-4 rounded-lg shadow-md border border-slate-200 flex items-center justify-between animate-slide-in-up">
                <div className="flex items-center">
                  <PillIcon className="w-6 h-6 text-sky-500 mr-4" />
                  <div>
                    <p className="font-bold text-slate-800">{reminder.medName}</p>
                    <p className="text-sm text-slate-500">{reminder.dosage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-2 text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
                     <ClockIcon className="w-4 h-4" />
                     <span className="font-mono font-semibold">{reminder.time}</span>
                   </div>
                   <button onClick={() => deleteReminder(reminder.id)} className="text-slate-400 hover:text-red-500">
                     <TrashIcon className="w-5 h-5" />
                   </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow-md border border-slate-200 text-center text-slate-500">
            <p>You have no active reminders.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineReminder;
