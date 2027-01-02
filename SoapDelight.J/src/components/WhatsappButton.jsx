import React from 'react';

const WhatsAppButton = () => {
  return (
    <div className="fixed right-4 z-40 md:right-6" style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}>
      <a
        href="https://wa.me/85366157169?text=Hello"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp 聯絡我們"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-green-500 shadow-md transition hover:bg-green-600 md:h-12 md:w-12"
      >
        <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp Logo" className="h-6 w-6" />
      </a>
    </div>
  );
};

export default WhatsAppButton;
