import React from 'react';
import { BRAND_NAME } from '../data/brand';

// A shared vector mark keeps the crescent and open book crisp at every display size.
export function PortalLogo({ className = "w-10 h-10" }) {
  return (
    <img
      className={`${className} shrink-0 object-contain`}
      src={`${import.meta.env.BASE_URL}brand/siyer-vakti-mark.svg?v=2`}
      alt={`${BRAND_NAME} logosu`}
      width="128"
      height="128"
    />
  );
}
