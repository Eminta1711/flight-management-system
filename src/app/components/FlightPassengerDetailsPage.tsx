import React, { useEffect, useState } from "react";

interface Passenger {
  id: number;
  name: string;
  seatNumber: string;
  bookingId: number;
}

interface Props {
  flightId: number;
}

const FlightPassengerDetailsPage: React.FC<Props> = ({ flightId }) => {
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPassengers() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/flights/${flightId}/passengers`);

        if (!response.ok) {
          throw new Error("Failed to fetch passengers");
        }

        const data = await response.json();

        // safety check
        setPassengers(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (flightId) {
      fetchPassengers();
    }
  }, [flightId]);

  if (loading) {
    return <div>Loading passenger details...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className="passenger-details-page" style={{ padding: "20px" }}>
      <h2>Passengers for Flight {flightId}</h2>

      {passengers.length === 0 ? (
        <p>No passengers found for this flight.</p>
      ) : (
        <table border={1} cellPadding={8} style={{ marginTop: "20px", width: "100%" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Seat Number</th>
              <th>Booking ID</th>
            </tr>
          </thead>

          <tbody>
            {passengers.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.seatNumber}</td>
                <td>{p.bookingId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FlightPassengerDetailsPage;