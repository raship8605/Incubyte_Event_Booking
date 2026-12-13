
import { useEffect, useState } from 'react';

function MyBookings({ token }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Fetch logged-in user's bookings
  const fetchBookings = () => {
    fetch('http://127.0.0.1:8000/api/bookings/me/', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Unable to load bookings.');
        }
        return response.json();
      })
      .then((data) => {
        setBookings(data);
      })
      .catch((error) => {
        setMessage(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Cancel booking
  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/bookings/${bookingId}/cancel/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || 'Unable to cancel booking.'
        );
      }

      setMessage('Booking cancelled successfully!');
      fetchBookings();

    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return <p className="text-slate-400">Loading bookings...</p>;
  }

  return (
    <section className="px-8 py-12 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">
        My Bookings
      </h2>

      {message && (
        <p className="text-violet-400 mb-5">{message}</p>
      )}

      {bookings.length === 0 ? (
        <p className="text-slate-400">
          You haven't booked any events yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
            >
              <h3 className="text-xl font-bold">
                {booking.event_name}
              </h3>

              <p className="text-slate-400 mt-3">
                Tickets: {booking.tickets}
              </p>

              <p className="text-slate-400 mt-2">
                Total Price: ₹{booking.total_price}
              </p>

              <p className="text-slate-400 mt-2">
                Booking Date: {new Date(booking.booking_date).toLocaleString()}
              </p>

              <p className="mt-3">
                Status:{' '}
                <span className={
                  booking.status === 'confirmed'
                    ? 'text-green-400'
                    : 'text-red-400'
                }>
                  {booking.status}
                </span>
              </p>

              {booking.status === 'confirmed' && (
                <button
                  onClick={() => handleCancel(booking.id)}
                  className="mt-5 bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyBookings;
