# **App Name**: TripSync

## Core Features:

- User Authentication: Implement Firebase Authentication for user sign-up and login, supporting email/password and phone number authentication.
- Trip Room Creation: Allow users to create trip rooms with details like destination, start/end dates, and invite other users via email or phone number.
- Activity Proposal via Google Places: Enable users to propose activities by searching for places via the Google Places API, selecting a place, day, and time segment for the itinerary.
- Real-Time Voting and Itinerary: Implement real-time voting on proposed activities using WebSockets and display an approved itinerary.
- Sentiment Analysis on Comments: Analyze the sentiment of user comments using the Google Cloud Natural Language API and display a sentiment score with an emoji.
- Destination News and Events Feed: Display a news feed for the destination by pulling headlines from Google Custom Search API. This can act as a tool that will retrieve details on destinations that might need extra planning ahead of travel.
- Basic Expense Splitting: Allow users to add shared expenses and split them equally among trip members, showing net balances and recording payments.

## Style Guidelines:

- Primary color: Pacific Blue (#2A9D8F). A modern, teal-ish blue representing trust, clear skies, and calm water.
- Secondary color: Warm Sand (#E9C46A). A friendly and approachable golden-yellow for secondary buttons.
- Accent color: Fresh Green (#4CAF50). A clear color for 'Yes' votes and 'Approved' actions.
- Headline font: 'Poppins', sans-serif, with a geometric and contemporary feel.
- Body font: 'PT Sans', sans-serif, combining a modern look with a little warmth or personality.
- Use outline-style icons to represent activities, expenses, and other actions.
- Emphasize clear information hierarchy with a card-based layout for activities and expenses.
- Use subtle transitions and animations to indicate state changes.