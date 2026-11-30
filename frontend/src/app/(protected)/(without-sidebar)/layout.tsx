"use client";

import { type ReactNode } from 'react';
import '../../globals.css';


export default function WithoutSidebarPageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <h1 className='font-xl bg-red-500'>WithoutSidebarPageLayout</h1>
      {children}
    </>
  );
}
