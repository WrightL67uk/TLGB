'use client';

// The partner who sent this visit, held in the page's memory only. Nothing is stored on the visitor's device,
// so it is gone when they close or reload the page. The cookie, if accepted, covers coming back later.
export const visit: { partner?: string } = {};
