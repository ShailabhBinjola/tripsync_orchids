
'use client';

export default function TripLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // No data fetching here!
  // Just return the shell.
  return (
    <div>
      {children}
    </div>
  );
}
