"use client";

import { type ReactNode } from 'react';
import '../../globals.css';


export default function WithoutSidebarPageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
    </>
  );
}
