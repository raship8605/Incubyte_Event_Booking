
import { useCallback, useEffect, useState } from 'react';

const API_URL = 'http://127.0.0.1:8000/api/events/';

const initialFormData = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  date_time: '',
  ticket_price: '',
  available_seats: '',
};

function AdminPanel({ token, onEventAdded }) {

  const [formData, setFormData] = useState(initialFormData);
  const [events, setEvents] = useState([]);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [loading, setLoading] = useState(false);
  const [fetchingEvents, setFetchingEvents] = useState(true);
  const [editingEventId, setEditingEventId] = useState(null);

  // Read API response safely
  const readResponse = async (response) => {
    const text = await response.text();

    if (!text) {
      return {};
    }

    try {
      return JSON.parse(text);
    } catch {
      return { detail: text };
    }
  };

  // Extract readable API errors
  const getErrorMessage = (data) => {
    if (data.detail) {
      return data.detail;
    }

    return Object.values(data)
      .flat()
      .join(' ') || 'Something went wrong.';
  };

  // Fetch existing events
  const fetchAdminEvents = useCallback(async () => {

    setFetchingEvents(true);

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(getErrorMessage(data));
      }

      // Supports both normal and paginated API responses
      const eventList = Array.isArray(data)
        ? data
        : data.results || [];

      setEvents(eventList);
      setError('');

    } catch (err) {
      setError('Unable to load events: ' + err.message);
      setEvents([]);

    } finally {
      setFetchingEvents(false);
    }

  }, [token]);

  // Automatically fetch events when Admin Panel opens
  useEffect(() => {
    if (token) {
      fetchAdminEvents();
    }
  }, [token, fetchAdminEvents]);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingEventId(null);
  };

  // Add or Update Event
  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage('');
    setError('');
    setLoading(true);

    const isEditing = editingEventId !== null;

    try {
      const response = await fetch(
        isEditing
          ? `${API_URL}${editingEventId}/`
          : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            ...formData,
            ticket_price: Number(formData.ticket_price),
            available_seats: Number(formData.available_seats),
          }),
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setMessage(
        isEditing
          ? 'Event updated successfully!'
          : 'Event created successfully!'
      );

      resetForm();

      await fetchAdminEvents();
      onEventAdded?.();

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  // Edit Event
  const handleEdit = (event) => {

    const eventDate = new Date(event.date_time);

    const localDateTime = new Date(
      eventDate.getTime() -
      eventDate.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    setFormData({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date_time: localDateTime,
      ticket_price: event.ticket_price,
      available_seats: event.available_seats,
    });

    setEditingEventId(event.id);

    setMessage('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Delete Event
  const handleDelete = async (eventId) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    );

    if (!confirmed) {
      return;
    }

    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}${eventId}/`,
        {
          method: 'DELETE',

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setMessage('Event deleted successfully!');

      if (editingEventId === eventId) {
        resetForm();
      }

      await fetchAdminEvents();
      onEventAdded?.();

    } catch (err) {
      setError(err.message);
    }
  };

  // Add Additional Seats
  const handleAddSeats = async (eventId) => {

    const seats = window.prompt(
      'Enter the number of additional seats:'
    );

    if (seats === null) {
      return;
    }

    const seatCount = Number(seats);

    if (!Number.isInteger(seatCount) || seatCount <= 0) {
      setError('Please enter a valid positive number of seats.');
      return;
    }

    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}${eventId}/add-seats/`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            seats: seatCount,
          }),
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setMessage('Additional seats added successfully!');

      await fetchAdminEvents();
      onEventAdded?.();

    } catch (err) {
      setError(err.message);
    }
  };

  return (

    <section className="px-6 py-12 max-w-6xl mx-auto">

      {/* Dashboard Heading */}

      <p className="text-violet-400 font-semibold tracking-widest">
        EVENTIFY MANAGEMENT
      </p>

      <h2 className="text-3xl font-bold mt-3 mb-8">
        Admin Dashboard
      </h2>

      {/* Add / Edit Event Form */}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h3 className="text-xl font-semibold mb-6">
          {editingEventId ? 'Edit Event' : 'Add New Event'}
        </h3>

        <form onSubmit={handleSubmit}>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <input
              name="event_code"
              placeholder="Event Code"
              value={formData.event_code}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

            <input
              name="name"
              placeholder="Event Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

            <input
              name="venue"
              placeholder="Venue"
              value={formData.venue}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>

            <input
              type="datetime-local"
              name="date_time"
              value={formData.date_time}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

            <input
              type="number"
              name="ticket_price"
              placeholder="Ticket Price"
              min="0"
              step="0.01"
              value={formData.ticket_price}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

            <input
              type="number"
              name="available_seats"
              placeholder="Available Seats"
              min="0"
              value={formData.available_seats}
              onChange={handleChange}
              required
              className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
            />

          </div>

          <div className="flex flex-wrap gap-3 mt-6">

            <button
              type="submit"
              disabled={loading}
              className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-6 py-3 rounded-lg"
            >
              {loading
                ? 'Please wait...'
                : editingEventId
                  ? 'Update Event'
                  : 'Create Event'}
            </button>

            {editingEventId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-700 hover:bg-slate-600 px-6 py-3 rounded-lg"
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>

      </div>

      {/* Messages */}

      {message && (
        <p className="bg-green-900/30 text-green-400 border border-green-800 rounded-lg p-4 mt-6">
          {message}
        </p>
      )}

      {error && (
        <p className="bg-red-900/30 text-red-400 border border-red-800 rounded-lg p-4 mt-6">
          {error}
        </p>
      )}

      {/* Manage Existing Events */}

      <div className="mt-12">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

          <h3 className="text-2xl font-bold">
            Manage Existing Events
          </h3>

          <button
            type="button"
            onClick={fetchAdminEvents}
            disabled={fetchingEvents}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-lg"
          >
            {fetchingEvents ? 'Loading...' : 'Refresh Events'}
          </button>

        </div>

        {fetchingEvents ? (

          <p className="text-slate-400">
            Loading events...
          </p>

        ) : events.length === 0 ? (

          <p className="text-slate-400 bg-slate-900 border border-slate-800 rounded-xl p-6">
            No events available.
          </p>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {events.map((event) => (

              <div
                key={event.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >

                <p className="text-violet-400 text-sm uppercase tracking-wider">
                  {event.category}
                </p>

                <h4 className="text-xl font-bold mt-2">
                  {event.name}
                </h4>

                <div className="text-slate-400 text-sm mt-4 space-y-2">

                  <p>
                    Event Code: {event.event_code}
                  </p>

                  <p>
                    Venue: {event.venue}
                  </p>

                  <p>
                    Date: {new Date(event.date_time).toLocaleString()}
                  </p>

                  <p>
                    Ticket Price: ₹{event.ticket_price}
                  </p>

                  <p>
                    Available Seats: {event.available_seats}
                  </p>

                </div>

                {/* Admin Actions */}

                <div className="flex flex-wrap gap-3 mt-6">

                  <button
                    type="button"
                    onClick={() => handleEdit(event)}
                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddSeats(event.id)}
                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg text-sm"
                  >
                    Add Seats
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(event.id)}
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm"
                  >
                    Delete
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </section>
  );
}

export default AdminPanel;
