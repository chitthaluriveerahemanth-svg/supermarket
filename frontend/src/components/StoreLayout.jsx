import React from 'react';
import StoreNavbar from './StoreNavbar';
import StoreFooter from './StoreFooter';

const StoreLayout = ({ children }) => {
  return (
    <div className="sf-shell">
      <StoreNavbar />
      <main className="sf-main">{children}</main>
      <StoreFooter />
    </div>
  );
};

export default StoreLayout;
