import React from 'react';

export default function TransactionsLayout({ children }: { children: React.ReactNode }) {
  return (
    <section>
      <h2>Transactions</h2>
      {children}
    </section>
  );
} 