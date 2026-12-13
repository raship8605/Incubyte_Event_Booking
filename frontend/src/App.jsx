
import { useEffect, useState } from 'react';

function App() {
  // Store events received from Django
  const [events, setEvents] = useState([]);

  // Track API loading and errors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch events when the page loads
  useEffect(() => {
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
      .catch((error) => {
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-violet-400">
          Eventify
        </h1>

        <div className="flex items-center gap-6">
          <a href="#" className="text-slate-300 hover:text-white">
            Events
          </a>

          <a href="#" className="text-slate-300 hover:text-white">
            My Bookings
          </a>

          <button className="bg-violet-600 px-5 py-2 rounded-lg hover:bg-violet-700">
            Login
          </button>
        </div>
      </nav>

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

        {/* Search */}
        <div className="mt-8 flex max-w-2xl gap-3">
          <input
            type="text"
            placeholder="Search events, venues..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-5 py-3 outline-none focus:border-violet-500"
          />

          <button className="bg-violet-600 px-7 rounded-lg hover:bg-violet-700">
            Search
          </button>
        </div>
      </section>

      {/* Categories */}
      <section className="px-8 max-w-7xl mx-auto">
        <h3 className="text-2xl font-semibold mb-5">
          Explore Categories
        </h3>

        <div className="flex flex-wrap gap-3">
          {[
            'All Events',
            'Concert',
            'Conference',
            'Sports',
            'Theatre',
          ].map((category) => (
            <button
              key={category}
              className="border border-slate-700 rounded-full px-6 py-2 hover:bg-violet-600 hover:border-violet-600 transition"
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="px-8 py-12 max-w-7xl mx-auto">

        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-semibold">
            Upcoming Events
          </h3>

          <span className="text-violet-400">
            Explore all events →
          </span>
        </div>

        {/* Loading Message */}
        {loading && (
          <p className="text-slate-400">
            Loading events...
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="text-red-400">
            {error}
          </p>
        )}

        {/* Empty Events Message */}
        {!loading && !error && events.length === 0 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
            <h4 className="text-xl font-semibold">
              No Upcoming Events
            </h4>

            <p className="text-slate-400 mt-3">
              There are no upcoming events available right now.
              Please check back later.
            </p>
          </div>
        )}

        {/* Events from Django API */}
        {!loading && !error && events.length > 0 && (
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

                  <button
                    disabled={event.available_seats === 0}
                    className="bg-violet-600 px-5 py-2 rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default App;