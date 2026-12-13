
import { useEffect, useState } from 'react';
import Auth from './components/Auth';
import MyBookings from './components/MyBookings';
import AdminPanel from './components/AdminPanel';


function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Search state
  const [searchName, setSearchName] = useState('');
  const [searchVenue, setSearchVenue] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  // Authentication state
  const [token, setToken] = useState(
    localStorage.getItem('access')
  );

  // Navigation state
  const [currentPage, setCurrentPage] = useState('events');

  // Booking state
  const [ticketQuantities, setTicketQuantities] = useState({});
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(null);

  // Fetch events from Django
  const fetchEvents = () => {
    fetch('http://127.0.0.1:8000/api/events/')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load events');
        }
        return response.json();
      })
      .then((data) => {
        setEvents(data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const handleSearch = async () => {
    setLoading(true);
    setError('');

    const params = new URLSearchParams();

    if (searchName) params.append('name', searchName);
    if (searchVenue) params.append('venue', searchVenue);
    if (searchCategory) params.append('category', searchCategory);
    if (minPrice) params.append('min_price', minPrice);
    if (maxPrice) params.append('max_price', maxPrice);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/events/search/?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error('Unable to search events.');
      }

      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    setToken(null);
    setCurrentPage('events');
  };

  // Book tickets
  const handleBooking = async (eventId) => {
    const tickets = Number(ticketQuantities[eventId] || 1);

    setBookingMessage('');
    setBookingError('');

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError('Please enter at least 1 ticket.');
      return;
    }

    const selectedEvent = events.find(
      (event) => event.id === eventId
    );

    if (!selectedEvent || tickets > selectedEvent.available_seats) {
      setBookingError('Not enough available seats.');
      return;
    }

    setBookingLoading(eventId);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/events/${eventId}/book/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ tickets }),
        }
      );

      // Read response as text first
      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        console.error('Server returned HTML:', responseText);

        throw new Error(
          `Server returned HTML instead of JSON. HTTP status: ${response.status}. Check Django terminal.`
        );
      }

      if (!response.ok) {
        throw new Error(
          result.detail ||
          result.error ||
          Object.values(result).flat().join(' ') ||
          'Booking failed.'
        );
      }

      setBookingMessage(
        `Successfully booked ${tickets} ticket(s)!`
      );

      // Update available seats
      setEvents((previousEvents) =>
        previousEvents.map((event) =>
          event.id === eventId
            ? {
              ...event,
              available_seats:
                event.available_seats - tickets,
            }
            : event
        )
      );

      // Reset ticket quantity
      setTicketQuantities((previous) => ({
        ...previous,
        [eventId]: 1,
      }));

    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(null);
    }
  };

  // Show login/register page
  if (!token) {
    return <Auth onLogin={setToken} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-slate-800">

        <h1 className="text-2xl font-bold text-violet-400">
          Eventify
        </h1>

        <div className="flex items-center gap-6">

          <button
            onClick={() => {
              setCurrentPage('events');
              setBookingMessage('');
              setBookingError('');
            }}
            className={`${currentPage === 'events'
              ? 'text-violet-400'
              : 'text-slate-300'
              } hover:text-white`}
          >
            Events
          </button>

          <button
            onClick={() => setCurrentPage('bookings')}
            className={`${currentPage === 'bookings'
              ? 'text-violet-400'
              : 'text-slate-300'
              } hover:text-white`}
          >
            My Bookings
          </button>
          <button
  onClick={() => setCurrentPage('admin')}
  className={`${
    currentPage === 'admin'
      ? 'text-violet-400'
      : 'text-slate-300'
  } hover:text-white`}
>
  Admin Panel
</button>

          <button
            onClick={handleLogout}
            className="bg-violet-600 px-5 py-2 rounded-lg hover:bg-violet-700"
          >
            Logout
          </button>

        </div>
      </nav>

      {/* Events Page */}
      {currentPage === 'events' && (
        <>

          {/* Hero Section */}
          <section className="px-8 py-16 max-w-7xl mx-auto">

            <p className="text-violet-400 font-semibold tracking-widest">
              DISCOVER EXPERIENCES
            </p>

            <h2 className="text-5xl font-bold mt-4 leading-tight">
              Find Your Next
              <br />
              <span className="text-violet-400">
                Great Experience.
              </span>
            </h2>

            <p className="text-slate-400 mt-5 max-w-xl">
              Discover exciting concerts, conferences, sports and theatre events.
              Book your tickets and make unforgettable memories.
            </p>

          </section>


          {/* Upcoming Events */}
          <section className="px-8 py-12 max-w-7xl mx-auto">

            <h3 className="text-2xl font-semibold mb-6">
              Upcoming Events
            </h3>

            {/* Event Search */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">

              <h4 className="text-lg font-semibold mb-4">
                Find Your Event
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                <input
                  type="text"
                  placeholder="Search event name"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />

                <input
                  type="text"
                  placeholder="Search venue"
                  value={searchVenue}
                  onChange={(e) => setSearchVenue(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />

                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                >
                  <option value="">All Categories</option>
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                </select>

                <input
                  type="number"
                  placeholder="Minimum price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />

                <input
                  type="number"
                  placeholder="Maximum price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />

                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3"
                />


              </div>

              <div className="flex gap-3 mt-5">

                <button
                  onClick={handleSearch}
                  className="bg-violet-600 hover:bg-violet-700 px-6 py-2 rounded-lg"
                >
                  Search Events
                </button>

                <button
                  onClick={() => {
                    setSearchName('');
                    setSearchVenue('');
                    setSearchCategory('');
                    setMinPrice('');
                    setMaxPrice('');
                    fetchEvents();
                    setStartDate('');
                    setEndDate('');
                  }}
                  className="bg-slate-700 hover:bg-slate-600 px-6 py-2 rounded-lg"
                >
                  Clear Filters
                </button>

              </div>

            </div>

            {loading && (
              <p className="text-slate-400">
                Loading events...
              </p>
            )}

            {error && (
              <p className="text-red-400">
                {error}
              </p>
            )}

            {!loading && !error && events.length === 0 && (
              <p className="text-slate-400">
                No upcoming events available yet.
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-violet-500 transition"
                >

                  <span className="text-violet-400 text-sm font-semibold capitalize">
                    {event.category}
                  </span>

                  <h4 className="text-xl font-bold mt-4">
                    {event.name}
                  </h4>

                  <p className="text-slate-400 mt-3">
                    📍 {event.venue}
                  </p>

                  <p className="text-slate-400 mt-2">
                    📅 {new Date(event.date_time).toLocaleString()}
                  </p>

                  <p className="text-slate-400 mt-2">
                    Available seats: {event.available_seats}
                  </p>

                  <div className="flex justify-between items-center mt-6">

                    <span className="text-xl font-bold">
                      ₹{event.ticket_price}
                    </span>

                    <div className="flex items-center gap-2">

                      <input
                        type="number"
                        min="1"
                        max={event.available_seats}
                        value={ticketQuantities[event.id] || 1}
                        onChange={(e) =>
                          setTicketQuantities({
                            ...ticketQuantities,
                            [event.id]: e.target.value,
                          })
                        }
                        className="w-16 rounded-lg bg-slate-800 border border-slate-700 px-2 py-2"
                      />

                      <button
                        onClick={() => handleBooking(event.id)}
                        disabled={
                          event.available_seats === 0 ||
                          bookingLoading === event.id
                        }
                        className="bg-violet-600 px-5 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-50"
                      >
                        {bookingLoading === event.id
                          ? 'Booking...'
                          : 'Book Now'}
                      </button>

                    </div>
                  </div>

                </div>
              ))}

            </div>

            {bookingMessage && (
              <p className="mt-6 text-green-400">
                {bookingMessage}
              </p>
            )}

            {bookingError && (
              <p className="mt-6 text-red-400">
                {bookingError}
              </p>
            )}

          </section>

        </>
      )}

      {/* My Bookings Page */}
      {currentPage === 'bookings' && (
        <MyBookings token={token} />
      )}

      {currentPage === 'admin' && (
  <AdminPanel
    token={token}
    onEventAdded={fetchEvents}
  />
)}

    </div>
  );
}

export default App;
