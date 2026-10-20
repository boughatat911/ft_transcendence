import Image from "next/image";

import { redirect } from "next/navigation";

export default function Home() {
  redirect("/help"); // "/dashboard" 
  // redirect("/sales"); // "/dashboard" 
  // redirect("/settings"); 
  return (
    <div>
    </div>
  );
}