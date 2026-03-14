Add the following functional and interactive behaviors to the existing airline flight booking UI design WITHOUT changing the current layout, visual hierarchy, color palette, typography, or component placement. Only enhance the design by adding interaction logic, UI states, and functional elements.

REAL-TIME PRICE RANGE FILTER
Include a horizontal price slider filter.
As the user moves the slider, flight options update instantly without requiring a refresh.
The number of results should update dynamically.
Checkbox filters (airline, class type, layover, luggage allowance) should also update results immediately when clicked.

AUTO-SUGGEST AIRPORT SEARCH
Departure and arrival input boxes should include a live dropdown suggestion list while typing.
Each suggestion must show:
Airport name
City
Airport IATA code (example: DXB, JFK, LHR).
Dropdown results should narrow as the user types.

MAP VIEW INTEGRATION
Add a map panel that visually shows the flight route.
The route should appear as a dotted curved line between departure and arrival airports.
If the flight includes layovers, the path must display multiple segments showing each stop.

MULTI-PASSENGER BOOKING
Passenger forms should dynamically appear based on the passenger count entered in the search page.
Each passenger must have fields for:
Full name
Age
Passport/ID number.

INDIVIDUAL SEAT SELECTION
Seat selection should support multiple passengers.
Each passenger must select their own seat.
Selected seats must visually update on the airplane seat map.
Seat colors:
Available seats – blue
Booked seats – grey
Selected seats – gold.

FOOD SELECTION PER PASSENGER
Each passenger can independently select meal preferences.
Food cards must display image, name, and price.
Selecting food adds price to the total booking summary.

LAYOVER HOTEL SELECTION
If a flight has a layover, display hotel options in the layover city.
Hotels must show:
Hotel name
Facilities
Price per night.
This section must be optional and skippable.

HOTEL FOOD OPTIONS
If a hotel is selected, an optional food menu should appear for that hotel.
Passengers may choose food or skip this step.

REAL-TIME BILLING SUMMARY
A price summary panel must update automatically whenever the user selects:
Flights
Seats
Meals
Hotels
Hotel meals.
Each line item should show cost breakdown.

IMAGE UPDATE PLACEHOLDERS
Include placeholders for images that can later be replaced dynamically.
Images required for:
Airlines
Meals
Hotels.

ADMIN INTERFACE FEATURES

Add functionality to the admin dashboard without changing its layout.

Admin capabilities must include:

• View all flights currently available.
• View occupied and available seats for each flight.
• Add, edit, or delete flight records.
• Add, edit, or delete airport records.
• Add, edit, or delete layover airports for flights.
• Add, edit, or delete hotel listings for layover cities.
• Add, edit, or delete airline meal menus.
• Add, edit, or delete hotel food menus.
• View passenger booking records.
• Modify passenger booking data if necessary.

All admin actions must visually update the displayed data tables within the dashboard interface.

Ensure all these additions appear as interaction states, dropdowns, dynamic components, and expandable panels while preserving the existing design structure.